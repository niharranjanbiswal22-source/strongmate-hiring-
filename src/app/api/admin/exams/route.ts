import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { safeJsonParse } from "@/lib/utils";

export async function GET() {
  const admin = await getAdminSession();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const exams = await prisma.examConfig.findMany({
    include: {
      position: { select: { id: true, title: true, sortOrder: true } },
      questions: { orderBy: { sortOrder: "asc" } },
    },
    orderBy: { position: { sortOrder: "asc" } },
  });

  return NextResponse.json({
    exams: exams.map((e) => ({
      ...e,
      questions: e.questions.map((q) => ({
        ...q,
        options: safeJsonParse<string[] | null>(q.optionsJson, null),
      })),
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
      return NextResponse.json({ error: "Missing exam ID." }, { status: 400 });
    }

    const updated = await prisma.examConfig.update({
      where: { id },
      data: {
        title: String(body.title || "").trim(),
        instructions: String(body.instructions || "").trim(),
        durationMinutes: Math.max(5, Number(body.durationMinutes || 30)),
        randomizeQuestions: Boolean(body.randomizeQuestions),
        isActive: Boolean(body.isActive),
      },
    });

    return NextResponse.json({ message: "Exam configuration updated.", exam: updated });
  } catch (error) {
    console.error("PATCH /api/admin/exams error:", error);
    return NextResponse.json(
      { error: "Failed to update exam configuration." },
      { status: 500 }
    );
  }
}
