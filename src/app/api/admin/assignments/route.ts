import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { safeJsonParse } from "@/lib/utils";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const assignments = await prisma.assignmentConfig.findMany({
    include: {
      position: { select: { id: true, title: true, sortOrder: true } },
    },
    orderBy: { position: { sortOrder: "asc" } },
  });

  return NextResponse.json({
    assignments: assignments.map((a) => ({
      ...a,
      rubric: safeJsonParse(a.rubricJson, []),
    })),
  });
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
      return NextResponse.json(
        { error: "Missing assignment config ID." },
        { status: 400 }
      );
    }

    const updated = await prisma.assignmentConfig.update({
      where: { id },
      data: {
        title: String(body.title || "").trim(),
        instructions: String(body.instructions || "").trim(),
        rubricJson: Array.isArray(body.rubric)
          ? JSON.stringify(body.rubric)
          : undefined,
        acceptedFormats: String(body.acceptedFormats || "PDF,DOC,DOCX,ZIP,JPG,PNG")
          .toUpperCase()
          .trim(),
        maxFileSizeMb: Math.max(1, Number(body.maxFileSizeMb || 15)),
        deadline: new Date(body.deadline),
        isPublished: Boolean(body.isPublished),
      },
    });

    return NextResponse.json({
      message: "Assignment settings updated.",
      assignment: updated,
    });
  } catch (error) {
    console.error("PATCH /api/admin/assignments error:", error);
    return NextResponse.json(
      { error: "Failed to update assignment settings." },
      { status: 500 }
    );
  }
}
