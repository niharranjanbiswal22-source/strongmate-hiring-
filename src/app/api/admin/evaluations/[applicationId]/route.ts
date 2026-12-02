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
            assignmentConfig: true,
          },
        },
        examAttempt: {
          include: { answers: true },
        },
        assignmentSubmission: true,
      },
    });

    if (!application) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }

    const rubric = safeJsonParse<
      Array<{ title: string; maxMarks: number; description: string }>
    >(application.position.assignmentConfig?.rubricJson, []);

    const rubricScores = safeJsonParse<
      Array<{ title: string; score: number; maxMarks: number }> | null
    >(application.assignmentSubmission?.rubricScoresJson, null);

    return NextResponse.json({
      application: {
        ...application,
        position: {
          ...application.position,
          assignmentConfig: application.position.assignmentConfig
            ? {
                ...application.position.assignmentConfig,
                rubric,
              }
            : null,
          examConfig: application.position.examConfig
            ? {
                ...application.position.examConfig,
                questions: application.position.examConfig.questions.map((q) => ({
                  ...q,
                  options: safeJsonParse<string[] | null>(q.optionsJson, null),
                })),
              }
            : null,
        },
        assignmentSubmission: application.assignmentSubmission
          ? {
              ...application.assignmentSubmission,
              rubricScores,
            }
          : null,
      },
    });
  } catch (error) {
    console.error("GET /api/admin/evaluations/[applicationId] error:", error);
    return NextResponse.json(
      { error: "Failed to load evaluation data." },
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
      include: {
        examAttempt: { include: { answers: true } },
        assignmentSubmission: true,
      },
    });

    if (!application) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }

    // 1. Update Exam subjective question marks if provided
    let examTotal = application.examScore ?? 0;
    if (application.examAttempt && body.examEvaluation) {
      const answerMarks: Array<{
        questionId: string;
        marksAwarded: number;
        examinerComment?: string;
      }> = body.examEvaluation.answerMarks || [];

      for (const item of answerMarks) {
        await prisma.examAnswer.upsert({
          where: {
            attemptId_questionId: {
              attemptId: application.examAttempt.id,
              questionId: item.questionId,
            },
          },
          update: {
            marksAwarded: Number(item.marksAwarded) || 0,
            examinerComment: item.examinerComment || null,
          },
          create: {
            attemptId: application.examAttempt.id,
            questionId: item.questionId,
            marksAwarded: Number(item.marksAwarded) || 0,
            examinerComment: item.examinerComment || null,
          },
        });
      }

      const shortScore = Math.min(
        6,
        Math.max(0, Number(body.examEvaluation.shortScore ?? 0))
      );
      const practicalScore = Math.min(
        4,
        Math.max(0, Number(body.examEvaluation.practicalScore ?? 0))
      );
      const mcqScore = application.examAttempt.mcqScore ?? 0;
      examTotal = Math.min(20, mcqScore + shortScore + practicalScore);

      await prisma.examAttempt.update({
        where: { id: application.examAttempt.id },
        data: {
          shortScore,
          practicalScore,
          totalScore: examTotal,
          examinerNotes: body.examEvaluation.examinerNotes || null,
        },
      });
    } else if (typeof body.examScoreOverride === "number") {
      examTotal = Math.min(20, Math.max(0, body.examScoreOverride));
    }

    // 2. Update Assignment Rubric Marks if provided
    let assignmentTotal = application.assignmentScore ?? 0;
    if (application.assignmentSubmission && body.assignmentEvaluation) {
      const rubricScores: Array<{
        title: string;
        score: number;
        maxMarks: number;
      }> = body.assignmentEvaluation.rubricScores || [];

      assignmentTotal = rubricScores.reduce(
        (sum, r) => sum + Math.min(r.maxMarks, Math.max(0, Number(r.score) || 0)),
        0
      );
      assignmentTotal = Math.min(20, assignmentTotal);

      await prisma.assignmentSubmission.update({
        where: { id: application.assignmentSubmission.id },
        data: {
          rubricScoresJson: JSON.stringify(rubricScores),
          totalScore: assignmentTotal,
          examinerRemarks: body.assignmentEvaluation.examinerRemarks || null,
          evaluatedAt: new Date(),
        },
      });
    } else if (typeof body.assignmentScoreOverride === "number") {
      assignmentTotal = Math.min(20, Math.max(0, body.assignmentScoreOverride));
    }

    const totalScore = Number((examTotal + assignmentTotal).toFixed(2));
    const percentage = Number(((totalScore / 40) * 100).toFixed(1));
    const resultsPublished = Boolean(body.resultsPublished);

    const updatedApp = await prisma.application.update({
      where: { id: applicationId },
      data: {
        examScore: examTotal,
        assignmentScore: assignmentTotal,
        totalScore,
        percentage,
        examinerRemarks:
          typeof body.examinerRemarks === "string"
            ? body.examinerRemarks.trim() || null
            : application.examinerRemarks,
        resultsPublished,
        resultsPublishedAt: resultsPublished ? new Date() : null,
        ...(typeof body.status === "string" ? { status: body.status } : {}),
        ...(typeof body.hrRemarks === "string"
          ? { hrRemarks: body.hrRemarks.trim() || null }
          : {}),
      },
    });

    return NextResponse.json({
      message: resultsPublished
        ? "Evaluation saved and results published to candidate."
        : "Evaluation saved as draft (not yet published to candidate).",
      application: updatedApp,
    });
  } catch (error) {
    console.error("POST /api/admin/evaluations/[applicationId] error:", error);
    return NextResponse.json(
      { error: "Failed to save evaluation." },
      { status: 500 }
    );
  }
}
