import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { safeJsonParse } from "@/lib/utils";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const jobs = await prisma.jobPosition.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      _count: { select: { applications: true } },
    },
  });

  return NextResponse.json({
    jobs: jobs.map((j) => ({
      ...j,
      responsibilities: safeJsonParse<string[]>(j.responsibilities, []),
      requirements: safeJsonParse<string[]>(j.requirements, []),
    })),
  });
}

export async function POST(req: NextRequest) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const title = String(body.title || "").trim();
    const department = String(body.department || "General").trim();
    const locations = String(body.locations || "").trim();
    const experience = String(body.experience || "").trim();
    const qualification = String(body.qualification || "").trim();
    const preference = String(body.preference || "").trim() || null;
    const summary = String(body.summary || "").trim();
    const responsibilities: string[] = Array.isArray(body.responsibilities)
      ? body.responsibilities
      : String(body.responsibilities || "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
    const requirements: string[] = Array.isArray(body.requirements)
      ? body.requirements
      : String(body.requirements || "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
    const deadline = new Date(body.deadline || "2027-03-31");

    if (!title || !locations || !experience || !qualification || !summary) {
      return NextResponse.json(
        { error: "Please fill all required job fields." },
        { status: 400 }
      );
    }

    const baseSlug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const count = await prisma.jobPosition.count();

    const job = await prisma.jobPosition.create({
      data: {
        slug,
        title,
        department,
        locations,
        experience,
        qualification,
        preference,
        summary,
        responsibilities: JSON.stringify(responsibilities),
        requirements: JSON.stringify(requirements),
        deadline,
        isActive: true,
        sortOrder: count + 1,
        examConfig: {
          create: {
            title: `${title} – Online Assessment`,
            instructions:
              "Complete all questions within the configured duration. Total: 20 marks.",
            durationMinutes: 30,
            totalMarks: 20,
          },
        },
        assignmentConfig: {
          create: {
            title: `${title} – Practical Assignment`,
            instructions:
              "Prepare and upload your practical assignment for this role.",
            rubricJson: JSON.stringify([
              { title: "Understanding", maxMarks: 5, description: "Role & domain clarity" },
              { title: "Execution", maxMarks: 5, description: "Practical plan quality" },
              { title: "Structure", maxMarks: 5, description: "Professional presentation" },
              { title: "Completeness", maxMarks: 5, description: "Depth & actionable detail" },
            ]),
            deadline,
          },
        },
      },
    });

    return NextResponse.json({ message: "Position created.", job }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/jobs error:", error);
    return NextResponse.json(
      { error: "Failed to create position." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const id = String(body.id || "");
    if (!id) {
      return NextResponse.json({ error: "Missing job ID." }, { status: 400 });
    }

    const responsibilities: string[] = Array.isArray(body.responsibilities)
      ? body.responsibilities
      : String(body.responsibilities || "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
    const requirements: string[] = Array.isArray(body.requirements)
      ? body.requirements
      : String(body.requirements || "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);

    const updated = await prisma.jobPosition.update({
      where: { id },
      data: {
        title: body.title,
        department: body.department,
        locations: body.locations,
        experience: body.experience,
        qualification: body.qualification,
        preference: body.preference || null,
        summary: body.summary,
        responsibilities: JSON.stringify(responsibilities),
        requirements: JSON.stringify(requirements),
        deadline: new Date(body.deadline),
        isActive: Boolean(body.isActive),
      },
    });

    return NextResponse.json({ message: "Position updated.", job: updated });
  } catch (error) {
    console.error("PATCH /api/admin/jobs error:", error);
    return NextResponse.json(
      { error: "Failed to update position." },
      { status: 500 }
    );
  }
}
