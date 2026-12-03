import { prisma } from "./prisma";

export async function finalizeExamAttempt(attemptId: string) {
  const attempt = await prisma.examAttempt.findUnique({
    where: { id: attemptId },
    include: {
      examConfig: { include: { questions: true } },
      answers: true,
      application: true,
    },
  });
  if (!attempt) return null;
  if (attempt.status === "SUBMITTED") return attempt;

  let mcqScore = 0;
  for (const q of attempt.examConfig.questions) {
    const ans = attempt.answers.find((a) => a.questionId === q.id);
    if (ans && ans.selectedOption === q.correctOption) {
      mcqScore += q.marks;
    }
  }

  const totalPossible = attempt.examConfig.totalMarks || 20;
  const percentage = Number(((mcqScore / totalPossible) * 100).toFixed(1));

  const updated = await prisma.examAttempt.update({
    where: { id: attempt.id },
    data: {
      status: "SUBMITTED",
      submittedAt: new Date(),
      mcqScore,
    },
  });

  const keepFinalStatus = ["Selected", "Rejected"].includes(
    attempt.application.status
  );

  await prisma.application.update({
    where: { id: attempt.applicationId },
    data: {
      examScore: mcqScore,
      percentage,
      ...(keepFinalStatus ? {} : { status: "Exam Completed" }),
    },
  });

  return updated;
}
