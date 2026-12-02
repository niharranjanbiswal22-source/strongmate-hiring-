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
      assignmentsSubmitted,
      shortlistedCount,
      selectedCount,
      rejectedCount,
      positions,
      statusGroups,
      recentApplications,
    ] = await Promise.all([
      prisma.candidate.count(),
      prisma.application.count(),
      prisma.application.count({
        where: { submittedAt: { gte: startOfToday } },
      }),
      prisma.examAttempt.count({ where: { status: "SUBMITTED" } }),
      prisma.assignmentSubmission.count(),
      prisma.application.count({ where: { status: "Shortlisted" } }),
      prisma.application.count({ where: { status: "Selected" } }),
      prisma.application.count({ where: { status: "Rejected" } }),
      prisma.jobPosition.findMany({
        orderBy: { sortOrder: "asc" },
        include: {
          _count: { select: { applications: true } },
        },
      }),
      prisma.application.groupBy({
        by: ["status"],
        _count: { status: true },
      }),
      prisma.application.findMany({
        take: 8,
        orderBy: { submittedAt: "desc" },
        include: {
          candidate: { select: { candidateCode: true, fullName: true } },
          position: { select: { title: true } },
          examAttempt: { select: { status: true } },
          assignmentSubmission: { select: { id: true } },
        },
      }),
    ]);

    const examsPending = Math.max(0, totalApplications - examsCompleted);
    const assignmentsPending = Math.max(
      0,
      totalApplications - assignmentsSubmitted
    );

    return NextResponse.json({
      admin,
      stats: {
        totalCandidates,
        totalApplications,
        applicationsToday,
        examsCompleted,
        examsPending,
        assignmentsSubmitted,
        assignmentsPending,
        shortlistedCount,
        selectedCount,
        rejectedCount,
      },
      byPosition: positions.map((p) => ({
        id: p.id,
        title: p.title,
        count: p._count.applications,
      })),
      byStatus: statusGroups.map((g) => ({
        status: g.status,
        count: g._count.status,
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
