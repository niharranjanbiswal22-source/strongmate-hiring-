import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const positionId = (searchParams.get("positionId") || "").trim();
    const location = (searchParams.get("location") || "").trim().toLowerCase();
    const status = (searchParams.get("status") || "").trim();

    const candidates = await prisma.candidate.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        applications: {
          orderBy: { submittedAt: "desc" },
          include: {
            position: {
              select: { id: true, title: true, slug: true },
            },
            examAttempt: {
              select: {
                id: true,
                status: true,
                mcqScore: true,
                shortScore: true,
                practicalScore: true,
                totalScore: true,
                submittedAt: true,
                resetCount: true,
              },
            },
            assignmentSubmission: {
              select: {
                id: true,
                filePath: true,
                fileName: true,
                submittedAt: true,
                allowResubmitAfterDeadline: true,
                totalScore: true,
              },
            },
          },
        },
      },
    });

    const filtered = candidates.filter((cand) => {
      const matchesSearch =
        !search ||
        cand.fullName.toLowerCase().includes(search) ||
        cand.candidateCode.toLowerCase().includes(search) ||
        cand.mobile.toLowerCase().includes(search) ||
        cand.email.toLowerCase().includes(search) ||
        cand.applications.some((a) =>
          a.applicationNumber.toLowerCase().includes(search)
        );

      const matchesLocation =
        !location ||
        cand.city.toLowerCase().includes(location) ||
        cand.state.toLowerCase().includes(location) ||
        cand.applications.some(
          (a) =>
            a.city.toLowerCase().includes(location) ||
            a.state.toLowerCase().includes(location)
        );

      const matchesPosition =
        !positionId ||
        cand.applications.some((a) => a.positionId === positionId);

      const matchesStatus =
        !status || cand.applications.some((a) => a.status === status);

      return (
        matchesSearch && matchesLocation && matchesPosition && matchesStatus
      );
    });

    return NextResponse.json({ candidates: filtered });
  } catch (error) {
    console.error("GET /api/admin/candidates error:", error);
    return NextResponse.json(
      { error: "Failed to load candidates." },
      { status: 500 }
    );
  }
}
