import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const identifier = String(body.identifier || "").trim();
    const code = String(body.code || "").trim();
    const newPassword = String(body.newPassword || "");
    const confirmPassword = String(body.confirmPassword || "");

    if (!identifier || !code || !newPassword) {
      return NextResponse.json(
        { error: "All fields are required to reset your password." },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters." },
        { status: 400 }
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { error: "New password and confirmation do not match." },
        { status: 400 }
      );
    }

    const normalizedEmail = identifier.toLowerCase();
    const normalizedMobile = identifier.replace(/\s+/g, "").replace(/^\+91/, "");

    const candidate = await prisma.candidate.findFirst({
      where: {
        OR: [{ email: normalizedEmail }, { mobile: normalizedMobile }],
      },
    });

    if (
      !candidate ||
      !candidate.resetToken ||
      candidate.resetToken !== code ||
      !candidate.resetTokenExpiry ||
      candidate.resetTokenExpiry < new Date()
    ) {
      return NextResponse.json(
        { error: "Invalid or expired reset verification code." },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await prisma.candidate.update({
      where: { id: candidate.id },
      data: {
        passwordHash,
        resetToken: null,
        resetTokenExpiry: null,
      },
    });

    return NextResponse.json({
      message: "Password updated successfully. You can now sign in.",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json(
      { error: "Failed to reset password." },
      { status: 500 }
    );
  }
}
