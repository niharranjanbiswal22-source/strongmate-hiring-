import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCandidateSession } from "@/lib/auth";

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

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
      include: {
        position: {
          include: {
            examConfig: {
              include: {
                questions: {
                  where: { isActive: true },
                  orderBy: { sortOrder: "asc" },
                },
              },
            },
          },
        },
        examAttempt: true,
      },
    });

    if (!application || application.candidateId !== candidate.id) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }

    if (application.examAttempt) {
      return NextResponse.json(
        {
          error:
            application.examAttempt.status === "SUBMITTED"
              ? "You have already completed this examination. Only an administrator can reset an attempt."
              : "Examination has already started.",
        },
        { status: 409 }
      );
    }

    const examConfig = application.position.examConfig;
    if (!examConfig || !examConfig.isActive) {
      return NextResponse.json(
        { error: "Examination is not active for this position." },
        { status: 400 }
      );
    }

    // Group by part so Part A -> Part B -> Part C stays structured, and randomize within each part if enabled
    const partA = examConfig.questions.filter((q) => q.part === "PART_A_MCQ");
    const partB = examConfig.questions.filter((q) => q.part === "PART_B_SHORT");
    const partC = examConfig.questions.filter((q) => q.part === "PART_C_PRACTICAL");

    const orderedQuestions = examConfig.randomizeQuestions
      ? [...shuffleArray(partA), ...shuffleArray(partB), ...shuffleArray(partC)]
      : [...partA, ...partB, ...partC];

    const startedAt = new Date();
    const expiresAt = new Date(
      startedAt.getTime() + examConfig.durationMinutes * 60 * 1000
    );

    const attempt = await prisma.examAttempt.create({
      data: {
        applicationId: application.id,
        examConfigId: examConfig.id,
        status: "IN_PROGRESS",
        questionOrderJson: JSON.stringify(orderedQuestions.map((q) => q.id)),
        startedAt,
        expiresAt,
      },
    });

    return NextResponse.json({ message: "Examination started.", attemptId: attempt.id });
  } catch (error) {
    console.error("POST /api/exam/[applicationId]/start error:", error);
    return NextResponse.json(
      { error: "Failed to start examination." },
      { status: 500 }
    );
  }
}
