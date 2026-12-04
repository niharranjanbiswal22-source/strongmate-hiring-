import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const identifier = String(body.identifier || "").trim();

    if (!identifier) {
      return NextResponse.json(
        { error: "Please enter your registered email address or mobile number." },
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

    if (!candidate) {
      return NextResponse.json(
        { error: "No candidate account found matching that email or mobile number." },
        { status: 404 }
      );
    }

    const resetToken = crypto.randomInt(100000, 999999).toString();
    const expiry = new Date(Date.now() + 30 * 60 * 1000);

    await prisma.candidate.update({
      where: { id: candidate.id },
      data: {
        resetToken,
        resetTokenExpiry: expiry,
      },
    });

    return NextResponse.json({
      message:
        "A 6-digit password reset verification code has been generated for your account.",
      candidateCode: candidate.candidateCode,
      fullName: candidate.fullName,
      email: candidate.email,
      verificationCode: resetToken,
      expiresAt: expiry.toISOString(),
      emailJs: {
        serviceId: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || "",
        templateId: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "",
        publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || "",
      },
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { error: "Unable to initiate password reset." },
      { status: 500 }
    );
  }
}
