import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { APPLICATION_STATUSES } from "@/lib/utils";

export async function PATCH(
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
      include: { examAttempt: true, assignmentSubmission: true },
    });

    if (!application) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }

    // Action 1: Reset Exam Attempt
    if (body.resetExam === true && application.examAttempt) {
      await prisma.examAttempt.delete({
        where: { id: application.examAttempt.id },
      });
      await prisma.application.update({
        where: { id: applicationId },
        data: {
          status: "Exam Pending",
          examScore: null,
          totalScore: null,
          percentage: null,
          resultsPublished: false,
        },
      });
      return NextResponse.json({
        message: "Examination attempt reset. Candidate can re-attempt the exam.",
      });
    }

    // Action 2: Grant assignment resubmission after deadline
    if (
      typeof body.allowAssignmentResubmit === "boolean" &&
      application.assignmentSubmission
    ) {
      await prisma.assignmentSubmission.update({
        where: { id: application.assignmentSubmission.id },
        data: { allowResubmitAfterDeadline: body.allowAssignmentResubmit },
      });
      return NextResponse.json({
        message: body.allowAssignmentResubmit
          ? "Assignment resubmission permission granted."
          : "Assignment resubmission permission revoked.",
      });
    }

    // Action 3: Update Status & HR Remarks
    const updateData: Record<string, unknown> = {};
    if (typeof body.status === "string") {
      if (
        !APPLICATION_STATUSES.includes(
          body.status as (typeof APPLICATION_STATUSES)[number]
        )
      ) {
        return NextResponse.json(
          { error: "Invalid application status value." },
          { status: 400 }
        );
      }
      updateData.status = body.status;
    }

    if (typeof body.hrRemarks === "string") {
      updateData.hrRemarks = body.hrRemarks.trim() || null;
    }

    const updated = await prisma.application.update({
      where: { id: applicationId },
      data: updateData,
    });

    return NextResponse.json({
      message: "Application updated.",
      application: updated,
    });
  } catch (error) {
    console.error("PATCH /api/admin/applications/[applicationId] error:", error);
    return NextResponse.json(
      { error: "Failed to update application." },
      { status: 500 }
    );
  }
}
