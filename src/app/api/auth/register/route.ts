import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { prisma, resolveDatabaseUrl } from "@/lib/prisma";
import {
  CANDIDATE_COOKIE,
  signCandidateToken,
  verifyRegisterOtpToken,
} from "@/lib/auth";
import { generateCandidateCode } from "@/lib/server-utils";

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
    const otp = String(body.otp || "").trim();
    const otpToken = String(body.otpToken || "").trim();

    if (!fullName || !email || !mobile || !password || !state || !city) {
      return NextResponse.json(
        { error: "All required registration fields must be filled." },
        { status: 400 }
      );
    }

    if (!otp || !otpToken) {
      return NextResponse.json(
        { error: "Email OTP verification is required before registering." },
        { status: 400 }
      );
    }

    const decodedOtp = await verifyRegisterOtpToken(otpToken);
    if (!decodedOtp || decodedOtp.email !== email) {
      return NextResponse.json(
        { error: "OTP session expired or invalid. Please request a new OTP." },
        { status: 400 }
      );
    }

    const expectedHash = crypto
      .createHash("sha256")
      .update(`${email}:${otp}`)
      .digest("hex");

    if (expectedHash !== decodedOtp.otpHash) {
      return NextResponse.json(
        { error: "Invalid 6-digit Email OTP. Please check and try again." },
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

    const passwordHash = await bcrypt.hash(password, 10);
    const candidateCode = await generateCandidateCode();

    const candidate = await prisma.candidate.create({
      data: {
        candidateCode,
        fullName,
        email,
        mobile: normalizedMobile,
        passwordHash,
        state,
        city,
      },
      select: {
        id: true,
        candidateCode: true,
        fullName: true,
        email: true,
        mobile: true,
        state: true,
        city: true,
      },
    });

    const token = await signCandidateToken({
      sub: candidate.id,
      candidateCode: candidate.candidateCode,
      email: candidate.email,
      role: "CANDIDATE",
    });

    const res = NextResponse.json(
      {
        message: "Registration successful.",
        candidate,
      },
      { status: 201 }
    );

    res.cookies.set(CANDIDATE_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (error) {
    console.error("Candidate register error:", error);
    if (!resolveDatabaseUrl()) {
      return NextResponse.json(
        {
          error:
            "Server database is not configured (DATABASE_URL missing in Vercel Environment Variables).",
        },
        { status: 500 }
      );
    }
    return NextResponse.json(
      { error: "Unable to complete registration. Please check database connection and try again." },
      { status: 500 }
    );
  }
}
