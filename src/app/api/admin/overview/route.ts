import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET() {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [
      totalCandidates,
      totalApplications,
      applicationsToday,
      examsCompleted,
      selectedCount,
      rejectedCount,
      positions,
      recentApplications,
    ] = await Promise.all([
      prisma.candidate.count(),
      prisma.application.count(),
      prisma.application.count({
        where: { submittedAt: { gte: startOfToday } },
      }),
      prisma.examAttempt.count({ where: { status: "SUBMITTED" } }),
      prisma.application.count({ where: { status: "Selected" } }),
      prisma.application.count({ where: { status: "Rejected" } }),
      prisma.jobPosition.findMany({
        orderBy: { sortOrder: "asc" },
        include: {
          _count: { select: { applications: true } },
        },
      }),
      prisma.application.findMany({
        take: 10,
        orderBy: { submittedAt: "desc" },
        include: {
          candidate: { select: { candidateCode: true, fullName: true } },
          position: { select: { title: true } },
          examAttempt: { select: { status: true, mcqScore: true } },
        },
      }),
    ]);

    const examsPending = Math.max(0, totalApplications - examsCompleted);

    return NextResponse.json({
      admin,
      stats: {
        totalCandidates,
        totalApplications,
        applicationsToday,
        examsCompleted,
        examsPending,
        selectedCount,
        rejectedCount,
      },
      byPosition: positions.map((p) => ({
        id: p.id,
        title: p.title,
        count: p._count.applications,
      })),
      recentApplications,
    });
  } catch (error) {
    console.error("GET /api/admin/overview error:", error);
    return NextResponse.json(
      { error: "Failed to load overview metrics." },
      { status: 500 }
    );
  }
}
