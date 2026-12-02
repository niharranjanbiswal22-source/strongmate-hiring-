import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCandidateSession } from "@/lib/auth";
import { safeJsonParse } from "@/lib/utils";
import { saveUploadedFile } from "@/lib/server-utils";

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
            assignmentConfig: true,
          },
        },
        assignmentSubmission: true,
      },
    });

    if (!application || application.candidateId !== candidate.id) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }

    const config = application.position.assignmentConfig;
    if (!config || !config.isPublished) {
      return NextResponse.json(
        { error: "Practical assignment is not published yet for this position." },
        { status: 404 }
      );
    }

    const now = new Date();
    const deadlinePassed = now > config.deadline;
    const sub = application.assignmentSubmission;
    const canUpload =
      !deadlinePassed || Boolean(sub?.allowResubmitAfterDeadline);

    const showMarks = application.resultsPublished;

    return NextResponse.json({
      application: {
        id: application.id,
        applicationNumber: application.applicationNumber,
        positionTitle: application.position.title,
        resultsPublished: application.resultsPublished,
      },
      assignment: {
        id: config.id,
        title: config.title,
        instructions: config.instructions,
        rubric: safeJsonParse<
          Array<{ title: string; maxMarks: number; description: string }>
        >(config.rubricJson, []),
        acceptedFormats: config.acceptedFormats,
        maxFileSizeMb: config.maxFileSizeMb,
        maxMarks: config.maxMarks,
        deadline: config.deadline,
      },
      deadlinePassed,
      canUpload,
      submission: sub
        ? {
            id: sub.id,
            filePath: sub.filePath,
            fileName: sub.fileName,
            fileSize: sub.fileSize,
            candidateNotes: sub.candidateNotes,
            submittedAt: sub.submittedAt,
            updatedAt: sub.updatedAt,
            allowResubmitAfterDeadline: sub.allowResubmitAfterDeadline,
            totalScore: showMarks ? sub.totalScore : null,
            examinerRemarks: showMarks ? sub.examinerRemarks : null,
            rubricScores: showMarks
              ? safeJsonParse(sub.rubricScoresJson, null)
              : null,
          }
        : null,
    });
  } catch (error) {
    console.error("GET /api/assignment/[applicationId] error:", error);
    return NextResponse.json(
      { error: "Failed to load assignment." },
      { status: 500 }
    );
  }
}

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
    const application = await prisma.application.findUnique({
      where: { id: applicationId },
      include: {
        position: { include: { assignmentConfig: true } },
        assignmentSubmission: true,
      },
    });

    if (!application || application.candidateId !== candidate.id) {
      return NextResponse.json({ error: "Application not found." }, { status: 404 });
    }

    const config = application.position.assignmentConfig;
    if (!config || !config.isPublished) {
      return NextResponse.json(
        { error: "Assignment is not published for this position." },
        { status: 400 }
      );
    }

    const deadlinePassed = new Date() > config.deadline;
    const allowedOverride = Boolean(
      application.assignmentSubmission?.allowResubmitAfterDeadline
    );

    if (deadlinePassed && !allowedOverride) {
      return NextResponse.json(
        {
          error:
            "Assignment submission deadline has passed. Contact Admin if you need permission to upload.",
        },
        { status: 403 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const candidateNotes = String(formData.get("candidateNotes") || "").trim() || null;

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: "Please select an assignment file to upload." },
        { status: 400 }
      );
    }

    const allowedExtensions = config.acceptedFormats
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    const saved = await saveUploadedFile(
      file,
      "assignments",
      allowedExtensions,
      config.maxFileSizeMb
    );

    const submission = await prisma.assignmentSubmission.upsert({
      where: { applicationId: application.id },
      update: {
        filePath: saved.relativePath,
        fileName: saved.fileName,
        fileSize: saved.fileSize,
        mimeType: saved.mimeType,
        candidateNotes,
        allowResubmitAfterDeadline: false,
      },
      create: {
        applicationId: application.id,
        assignmentConfigId: config.id,
        filePath: saved.relativePath,
        fileName: saved.fileName,
        fileSize: saved.fileSize,
        mimeType: saved.mimeType,
        candidateNotes,
      },
    });

    const advanceBlocked = [
      "Shortlisted",
      "Interview Scheduled",
      "Selected",
      "Rejected",
    ].includes(application.status);

    if (!advanceBlocked) {
      await prisma.application.update({
        where: { id: application.id },
        data: { status: "Assignment Submitted" },
      });
    }

    return NextResponse.json({
      message: "Practical assignment uploaded successfully.",
      submission: {
        id: submission.id,
        fileName: submission.fileName,
        fileSize: submission.fileSize,
        submittedAt: submission.submittedAt,
        updatedAt: submission.updatedAt,
      },
    });
  } catch (error) {
    console.error("POST /api/assignment/[applicationId] error:", error);
    const msg =
      error instanceof Error ? error.message : "Failed to upload assignment.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
