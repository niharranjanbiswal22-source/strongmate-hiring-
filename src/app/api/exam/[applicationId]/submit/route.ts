import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCandidateSession } from "@/lib/auth";
import { finalizeExamAttempt } from "@/lib/exam-service";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ applicationId: string }> }
) {
  try {
    const candidate = await getCandidateSession();
    if (!candidate) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { applicationId } = await context.params;
    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { examAttempt: true },
    });

    if (!application || application.candidateId !== candidate.id) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }

    if (!application.examAttempt) {
      return NextResponse.json(
        { error: "Exam attempt not found." },
        { status: 400 }
      );
    }

    if (application.examAttempt.status === "SUBMITTED") {
      return NextResponse.json({
        message: "Examination already submitted.",
        submittedAt: application.examAttempt.submittedAt,
      });
    }

    const finalized = await finalizeExamAttempt(application.examAttempt.id);

    return NextResponse.json({
      message: "Examination submitted successfully.",
      submittedAt: finalized?.submittedAt,
    });
  } catch (error) {
    console.error("POST /api/exam/[applicationId]/submit error:", error);
    return NextResponse.json(
      { error: "Failed to submit examination." },
      { status: 500 }
    );
  }
}
