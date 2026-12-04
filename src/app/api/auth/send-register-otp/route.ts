import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { prisma, resolveDatabaseUrl } from "@/lib/prisma";
import { signRegisterOtpToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const fullName = String(body.fullName || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const mobile = String(body.mobile || "").replace(/\s+/g, "").trim();
    const password = String(body.password || "");
    const confirmPassword = String(body.confirmPassword || "");
    const state = String(body.state || "").trim();
    const city = String(body.city || "").trim();

    if (!fullName || !email || !mobile || !password || !state || !city) {
      return NextResponse.json(
        { error: "Please fill all required registration fields first." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!/^(\+91)?[6-9]\d{9}$/.test(mobile)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }

    const normalizedMobile = mobile.replace(/^\+91/, "");

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: "Password and Confirm Password do not match." },
        { status: 400 }
      );
    }

    const existing = await prisma.candidate.findFirst({
      where: {
        OR: [{ email }, { mobile: normalizedMobile }],
      },
    });

    if (existing) {
      return NextResponse.json(
        {
          error:
            existing.email === email
              ? "An account with this email address already exists."
              : "An account with this mobile number already exists.",
        },
        { status: 409 }
      );
    }

    const otp = crypto.randomInt(100000, 999999).toString();
    const otpHash = crypto
      .createHash("sha256")
      .update(`${email}:${otp}`)
      .digest("hex");

    const otpToken = await signRegisterOtpToken({
      purpose: "REGISTER_OTP",
      email,
      otpHash,
    });

    return NextResponse.json({
      message: "OTP generated for email verification.",
      otpToken,
      otp,
      expiresInMinutes: 10,
      emailJs: {
        serviceId: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || "",
        templateId: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "",
        publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || "",
      },
    });
  } catch (error) {
    console.error("Send register OTP error:", error);
    const errMsg = error instanceof Error ? error.message : String(error);
    if (!resolveDatabaseUrl()) {
      return NextResponse.json(
        {
          error:
            "Server database is not configured (DATABASE_URL missing in Vercel Environment Variables -> Production).",
        },
        { status: 500 }
      );
    }
    if (errMsg.includes("does not exist") || errMsg.includes("P2021")) {
      return NextResponse.json(
        {
          error:
            "Database tables are not initialized yet. Please redeploy on Vercel after setting DATABASE_URL.",
        },
        { status: 500 }
      );
    }
    return NextResponse.json(
      {
        error:
          "Database connection error while generating OTP. Please verify DATABASE_URL and redeploy.",
      },
      { status: 500 }
    );
  }
}
