import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCandidateSession } from "@/lib/auth";
import { safeJsonParse } from "@/lib/utils";
import { finalizeExamAttempt } from "@/lib/exam-service";

export async function GET(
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
        examAttempt: {
          include: {
            answers: true,
          },
        },
      },
    });

    if (!application || application.candidateId !== candidate.id) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }

    const examConfig = application.position.examConfig;
    if (!examConfig || !examConfig.isActive) {
      return NextResponse.json(
        { error: "Examination is not currently active for this position." },
        { status: 404 }
      );
    }

    let attempt = application.examAttempt;

    // Auto-submit if expired
    if (
      attempt &&
      attempt.status === "IN_PROGRESS" &&
      new Date() > attempt.expiresAt
    ) {
      await finalizeExamAttempt(attempt.id);
      attempt = await prisma.examAttempt.findUnique({
        where: { id: attempt.id },
        include: { answers: true },
      });
    }

    if (!attempt) {
      return NextResponse.json({
        state: "NOT_STARTED",
        application: {
          id: application.id,
          applicationNumber: application.applicationNumber,
          positionTitle: application.position.title,
          resultsPublished: application.resultsPublished,
        },
        exam: {
          id: examConfig.id,
          title: examConfig.title,
          instructions: examConfig.instructions,
          durationMinutes: examConfig.durationMinutes,
          totalMarks: examConfig.totalMarks,
          questionCount: examConfig.questions.length,
        },
      });
    }

    const orderedIds = safeJsonParse<string[]>(attempt.questionOrderJson, []);
    const questionMap = new Map(examConfig.questions.map((q) => [q.id, q]));
    const orderedQuestions = orderedIds
      .map((id) => questionMap.get(id))
      .filter((q): q is NonNullable<typeof q> => Boolean(q));

    const answersMap: Record<
      string,
      { selectedOption: number | null; textAnswer: string | null; markedForReview: boolean }
    > = {};
    for (const a of attempt.answers) {
      answersMap[a.questionId] = {
        selectedOption: a.selectedOption,
        textAnswer: a.textAnswer,
        markedForReview: a.markedForReview,
      };
    }

    const showAnswers = application.resultsPublished;

    return NextResponse.json({
      state: attempt.status,
      serverNow: new Date().toISOString(),
      attempt: {
        id: attempt.id,
        status: attempt.status,
        startedAt: attempt.startedAt,
        expiresAt: attempt.expiresAt,
        submittedAt: attempt.submittedAt,
        mcqScore: showAnswers ? attempt.mcqScore : null,
        shortScore: showAnswers ? attempt.shortScore : null,
        practicalScore: showAnswers ? attempt.practicalScore : null,
        totalScore: showAnswers ? attempt.totalScore : null,
      },
      application: {
        id: application.id,
        applicationNumber: application.applicationNumber,
        positionTitle: application.position.title,
        resultsPublished: application.resultsPublished,
      },
      exam: {
        id: examConfig.id,
        title: examConfig.title,
        instructions: examConfig.instructions,
        durationMinutes: examConfig.durationMinutes,
        totalMarks: examConfig.totalMarks,
      },
      questions: orderedQuestions.map((q) => ({
        id: q.id,
        part: q.part,
        questionText: q.questionText,
        options: safeJsonParse<string[] | null>(q.optionsJson, null),
        marks: q.marks,
        correctOption: showAnswers ? q.correctOption : undefined,
      })),
      answers: answersMap,
    });
  } catch (error) {
    console.error("GET /api/exam/[applicationId] error:", error);
    return NextResponse.json(
      { error: "Unable to load examination." },
      { status: 500 }
    );
  }
}
