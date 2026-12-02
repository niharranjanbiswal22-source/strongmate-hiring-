import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCandidateSession } from "@/lib/auth";
import { finalizeExamAttempt } from "@/lib/exam-service";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ applicationId: string }> }
) {
  try {
    const candidate = await getCandidateSession();
    if (!candidate) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { applicationId } = await context.params;
    const body = await req.json();
    const questionId = String(body.questionId || "").trim();

    if (!questionId) {
      return NextResponse.json({ error: "Missing questionId" }, { status: 400 });
    }

    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: { examAttempt: true },
    });

    if (!application || application.candidateId !== candidate.id) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }

    const attempt = application.examAttempt;
    if (!attempt) {
      return NextResponse.json(
        { error: "Exam attempt has not been started." },
        { status: 400 }
      );
    }

    if (attempt.status === "SUBMITTED") {
      return NextResponse.json(
        { error: "Exam has already been submitted and cannot be modified." },
        { status: 403 }
      );
    }

    if (new Date() > attempt.expiresAt) {
      await finalizeExamAttempt(attempt.id);
      return NextResponse.json(
        { error: "Examination timer expired. Your answers have been auto-submitted.", expired: true },
        { status: 403 }
      );
    }

    const selectedOption =
      typeof body.selectedOption === "number" ? body.selectedOption : null;
    const textAnswer =
      typeof body.textAnswer === "string" ? body.textAnswer : null;
    const markedForReview = Boolean(body.markedForReview);

    await prisma.examAnswer.upsert({
      where: {
        attemptId_questionId: {
          attemptId: attempt.id,
          questionId,
        },
      },
      update: {
        ...(body.selectedOption !== undefined ? { selectedOption } : {}),
        ...(body.textAnswer !== undefined ? { textAnswer } : {}),
        ...(body.markedForReview !== undefined ? { markedForReview } : {}),
      },
      create: {
        attemptId: attempt.id,
        questionId,
        selectedOption,
        textAnswer,
        markedForReview,
      },
    });

    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error("POST /api/exam/[applicationId]/save error:", error);
    return NextResponse.json(
      { error: "Failed to save answer." },
      { status: 500 }
    );
  }
}
