import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { safeJsonParse } from "@/lib/utils";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ applicationId: string }> }
) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { applicationId } = await context.params;
    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        candidate: {
          select: {
            id: true,
            candidateCode: true,
            fullName: true,
            email: true,
            mobile: true,
            state: true,
            city: true,
          },
        },
        position: {
          include: {
            examConfig: {
              include: {
                questions: { orderBy: { sortOrder: "asc" } },
              },
            },
          },
        },
        examAttempt: {
          include: { answers: true },
        },
      },
    });

    if (!application) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      application: {
        ...application,
        position: {
          ...application.position,
          examConfig: application.position.examConfig
            ? {
                ...application.position.examConfig,
                questions: application.position.examConfig.questions.map((q) => ({
                  ...q,
                  options: safeJsonParse<string[]>(q.optionsJson, []),
                })),
              }
            : null,
        },
      },
    });
  } catch (error) {
    console.error("GET /api/admin/evaluations/[applicationId] error:", error);
    return NextResponse.json(
      { error: "Failed to load candidate exam details." },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ applicationId: string }> }
) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { applicationId } = await context.params;
    const body = await req.json();

    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { examAttempt: true },
    });

    if (!application) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }

    const examScore = application.examAttempt
      ? application.examAttempt.mcqScore
      : application.examScore ?? 0;
    const percentage = Number(((examScore / 20) * 100).toFixed(1));
    const decisionStatus =
      body.status === "Selected" || body.status === "Rejected"
        ? body.status
        : application.status;
    const resultsPublished = Boolean(body.resultsPublished);

    const updatedApp = await prisma.application.update({
      where: { id: applicationId },
      data: {
        examScore,
        percentage,
        status: decisionStatus,
        hrRemarks:
          typeof body.hrRemarks === "string"
            ? body.hrRemarks.trim() || null
            : application.hrRemarks,
        resultsPublished,
        resultsPublishedAt: resultsPublished ? new Date() : null,
      },
    });

    return NextResponse.json({
      message: resultsPublished
        ? `Result approved & published: ${decisionStatus} (${examScore}/20).`
        : "Saved as draft.",
      application: updatedApp,
    });
  } catch (error) {
    console.error("POST /api/admin/evaluations/[applicationId] error:", error);
    return NextResponse.json(
      { error: "Failed to save approval decision." },
      { status: 500 }
    );
  }
}
