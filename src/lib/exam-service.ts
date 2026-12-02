import { prisma } from "./prisma";

export async function finalizeExamAttempt(attemptId: string) {
  const attempt = await prisma.examAttempt.findUnique({
    where: { id: attemptId },
    include: {
      examConfig: { include: { questions: true } },
      answers: true,
      application: {
        include: {
          assignmentSubmission: true,
        },
      },
    },
  });
  if (!attempt) return null;
  if (attempt.status === "SUBMITTED") return attempt;

  let mcqScore = 0;
  for (const q of attempt.examConfig.questions) {
    if (q.part === "PART_A_MCQ" && q.correctOption !== null) {
      const ans = attempt.answers.find((a) => a.questionId === q.id);
      if (ans && ans.selectedOption === q.correctOption) {
        mcqScore += q.marks;
        await prisma.examAnswer.update({
          where: { id: ans.id },
          data: { marksAwarded: q.marks },
        });
      } else if (ans) {
        await prisma.examAnswer.update({
          where: { id: ans.id },
          data: { marksAwarded: 0 },
        });
      }
    }
  }

  const hasSubjective = attempt.examConfig.questions.some(
    (q) => q.part !== "PART_A_MCQ"
  );

  const updated = await prisma.examAttempt.update({
    where: { id: attempt.id },
    data: {
      status: "SUBMITTED",
      submittedAt: new Date(),
      mcqScore,
      ...(hasSubjective ? {} : { shortScore: 0, practicalScore: 0, totalScore: mcqScore }),
    },
  });

  const advanceBlocked = [
    "Shortlisted",
    "Interview Scheduled",
    "Selected",
    "Rejected",
  ].includes(attempt.application.status);

  if (!advanceBlocked) {
    const nextStatus = attempt.application.assignmentSubmission
      ? "Exam Completed"
      : "Assignment Pending";
    await prisma.application.update({
      where: { id: attempt.applicationId },
      data: {
        status: nextStatus,
        ...(hasSubjective ? {} : { examScore: mcqScore }),
      },
    });
  } else if (!hasSubjective) {
    await prisma.application.update({
      where: { id: attempt.applicationId },
      data: { examScore: mcqScore },
    });
  }

  return updated;
}
