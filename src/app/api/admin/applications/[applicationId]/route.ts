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
      include: { examAttempt: true },
    });

    if (!application) {
      return NextResponse.json(
        { error: "Application not found." },
        { status: 404 }
      );
    }

    // Reset Exam Attempt
    if (body.resetExam === true && application.examAttempt) {
      await prisma.examAttempt.delete({
        where: { id: application.examAttempt.id },
      });
      await prisma.application.update({
        where: { id: applicationId },
        data: {
          status: "Exam Pending",
          examScore: null,
          percentage: null,
          resultsPublished: false,
          resultsPublishedAt: null,
        },
      });
      return NextResponse.json({
        message: "Examination attempt reset. Candidate can re-attempt the exam.",
      });
    }

    // 1-click Admin Approval (Selected or Rejected) + publish result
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
      if (body.status === "Selected" || body.status === "Rejected") {
        updateData.resultsPublished = true;
        updateData.resultsPublishedAt = new Date();
        if (application.examAttempt && application.examScore === null) {
          const score = application.examAttempt.mcqScore ?? 0;
          updateData.examScore = score;
          updateData.percentage = Number(((score / 20) * 100).toFixed(1));
        }
      }
    }

    if (typeof body.resultsPublished === "boolean") {
      updateData.resultsPublished = body.resultsPublished;
      updateData.resultsPublishedAt = body.resultsPublished ? new Date() : null;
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
