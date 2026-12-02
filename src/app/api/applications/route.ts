import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCandidateSession } from "@/lib/auth";
import { generateApplicationNumber, saveUploadedFile } from "@/lib/server-utils";

export async function GET() {
  try {
    const candidate = await getCandidateSession();
    if (!candidate) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const applications = await prisma.application.findMany({
      where: { candidateId: candidate.id },
      orderBy: { submittedAt: "desc" },
      include: {
        position: {
          select: {
            id: true,
            slug: true,
            title: true,
            department: true,
            locations: true,
            deadline: true,
            examConfig: {
              select: {
                id: true,
                title: true,
                durationMinutes: true,
                totalMarks: true,
                isActive: true,
              },
            },
            assignmentConfig: {
              select: {
                id: true,
                title: true,
                maxMarks: true,
                deadline: true,
                isPublished: true,
              },
            },
          },
        },
        examAttempt: {
          select: {
            id: true,
            status: true,
            startedAt: true,
            expiresAt: true,
            submittedAt: true,
            resetCount: true,
          },
        },
        assignmentSubmission: {
          select: {
            id: true,
            fileName: true,
            fileSize: true,
            submittedAt: true,
            updatedAt: true,
            allowResubmitAfterDeadline: true,
          },
        },
      },
    });

    // Only expose scores & remarks when resultsPublished === true
    const sanitized = applications.map((app) => ({
      id: app.id,
      applicationNumber: app.applicationNumber,
      positionId: app.positionId,
      position: app.position,
      status: app.status,
      hrRemarks: app.hrRemarks,
      submittedAt: app.submittedAt,
      resultsPublished: app.resultsPublished,
      resultsPublishedAt: app.resultsPublishedAt,
      examScore: app.resultsPublished ? app.examScore : null,
      assignmentScore: app.resultsPublished ? app.assignmentScore : null,
      totalScore: app.resultsPublished ? app.totalScore : null,
      percentage: app.resultsPublished ? app.percentage : null,
      examinerRemarks: app.resultsPublished ? app.examinerRemarks : null,
      examAttempt: app.examAttempt,
      assignmentSubmission: app.assignmentSubmission,
    }));

    return NextResponse.json({ candidate, applications: sanitized });
  } catch (error) {
    console.error("GET /api/applications error:", error);
    return NextResponse.json(
      { error: "Failed to load candidate applications." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const candidate = await getCandidateSession();
    if (!candidate) {
      return NextResponse.json(
        { error: "Please sign in as a candidate before submitting an application." },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const positionId = String(formData.get("positionId") || "").trim();
    const fullName = String(formData.get("fullName") || "").trim();
    const email = String(formData.get("email") || "").trim().toLowerCase();
    const mobile = String(formData.get("mobile") || "").replace(/\s+/g, "").trim();
    const dateOfBirth = String(formData.get("dateOfBirth") || "").trim();
    const gender = String(formData.get("gender") || "").trim() || null;
    const currentAddress = String(formData.get("currentAddress") || "").trim();
    const state = String(formData.get("state") || "").trim();
    const city = String(formData.get("city") || "").trim();
    const highestQualification = String(formData.get("highestQualification") || "").trim();
    const university = String(formData.get("university") || "").trim();
    const passingYear = String(formData.get("passingYear") || "").trim();
    const workExperience = String(formData.get("workExperience") || "").trim();
    const currentCompany = String(formData.get("currentCompany") || "").trim() || null;
    const expectedSalary = String(formData.get("expectedSalary") || "").trim();
    const noticePeriod = String(formData.get("noticePeriod") || "").trim();
    const declarationAccepted = formData.get("declarationAccepted") === "true";
    const privacyAccepted = formData.get("privacyAccepted") === "true";

    const resumeFile = formData.get("resume");
    const photoFile = formData.get("photo");

    if (
      !positionId ||
      !fullName ||
      !email ||
      !mobile ||
      !dateOfBirth ||
      !currentAddress ||
      !state ||
      !city ||
      !highestQualification ||
      !university ||
      !passingYear ||
      !workExperience ||
      !expectedSalary ||
      !noticePeriod
    ) {
      return NextResponse.json(
        { error: "Please fill in all required application fields." },
        { status: 400 }
      );
    }

    if (!declarationAccepted || !privacyAccepted) {
      return NextResponse.json(
        { error: "You must accept both the declaration and privacy consent." },
        { status: 400 }
      );
    }

    if (!(resumeFile instanceof File) || resumeFile.size === 0) {
      return NextResponse.json(
        { error: "Please upload your Resume in PDF format." },
        { status: 400 }
      );
    }

    const position = await prisma.jobPosition.findUnique({
      where: { id: positionId },
    });

    if (!position || !position.isActive) {
      return NextResponse.json(
        { error: "Selected position is not currently accepting applications." },
        { status: 404 }
      );
    }

    if (new Date() > position.deadline) {
      return NextResponse.json(
        { error: "The application deadline for this position has passed." },
        { status: 400 }
      );
    }

    const duplicate = await prisma.application.findUnique({
      where: {
        candidateId_positionId: {
          candidateId: candidate.id,
          positionId: position.id,
        },
      },
    });

    if (duplicate) {
      return NextResponse.json(
        {
          error: `You have already applied for ${position.title} (Application #${duplicate.applicationNumber}). Duplicate applications for the same position are not permitted.`,
        },
        { status: 409 }
      );
    }

    const savedResume = await saveUploadedFile(resumeFile, "resumes", ["pdf"], 10);

    let savedPhotoPath: string | null = null;
    if (photoFile instanceof File && photoFile.size > 0) {
      const savedPhoto = await saveUploadedFile(
        photoFile,
        "photos",
        ["jpg", "jpeg", "png"],
        5
      );
      savedPhotoPath = savedPhoto.relativePath;
    }

    const applicationNumber = await generateApplicationNumber();

    const application = await prisma.application.create({
      data: {
        applicationNumber,
        candidateId: candidate.id,
        positionId: position.id,
        fullName,
        email,
        mobile,
        dateOfBirth,
        gender,
        currentAddress,
        state,
        city,
        highestQualification,
        university,
        passingYear,
        workExperience,
        currentCompany,
        expectedSalary,
        noticePeriod,
        resumePath: savedResume.relativePath,
        resumeName: savedResume.fileName,
        photoPath: savedPhotoPath,
        declarationAccepted: true,
        privacyAccepted: true,
        status: "Exam Pending",
      },
      include: {
        position: { select: { title: true } },
      },
    });

    return NextResponse.json(
      {
        message: "Application submitted successfully.",
        application: {
          id: application.id,
          applicationNumber: application.applicationNumber,
          positionTitle: application.position.title,
          submittedAt: application.submittedAt,
          status: application.status,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/applications error:", error);
    const msg =
      error instanceof Error ? error.message : "Failed to submit application.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
