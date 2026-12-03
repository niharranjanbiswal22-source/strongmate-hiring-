import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const examConfigId = String(body.examConfigId || "");
    const questionText = String(body.questionText || "").trim();
    const options = Array.isArray(body.options) ? body.options : [];
    const correctOption = Number(body.correctOption ?? 0);
    const marks = Number(body.marks || 1);

    if (!examConfigId || !questionText || options.length < 4) {
      return NextResponse.json(
        { error: "Exam ID, question text, and 4 options are required." },
        { status: 400 }
      );
    }

    const count = await prisma.examQuestion.count({ where: { examConfigId } });

    const q = await prisma.examQuestion.create({
      data: {
        examConfigId,
        questionText,
        optionsJson: JSON.stringify(options),
        correctOption,
        marks,
        sortOrder: count + 1,
        isActive: true,
      },
    });

    return NextResponse.json(
      { message: "MCQ question added.", question: q },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/admin/exams/questions error:", error);
    return NextResponse.json(
      { error: "Failed to add question." },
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
      return NextResponse.json({ error: "Missing question ID." }, { status: 400 });
    }

    const updated = await prisma.examQuestion.update({
      where: { id },
      data: {
        questionText: String(body.questionText || "").trim(),
        optionsJson: Array.isArray(body.options)
          ? JSON.stringify(body.options)
          : undefined,
        correctOption:
          typeof body.correctOption === "number" ? body.correctOption : undefined,
        marks: Number(body.marks || 1),
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : true,
      },
    });

    return NextResponse.json({ message: "Question updated.", question: updated });
  } catch (error) {
    console.error("PATCH /api/admin/exams/questions error:", error);
    return NextResponse.json(
      { error: "Failed to update question." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing question id." }, { status: 400 });
    }

    await prisma.examQuestion.delete({ where: { id } });
    return NextResponse.json({ message: "Question deleted." });
  } catch (error) {
    console.error("DELETE /api/admin/exams/questions error:", error);
    return NextResponse.json(
      { error: "Failed to delete question." },
      { status: 500 }
    );
  }
}
