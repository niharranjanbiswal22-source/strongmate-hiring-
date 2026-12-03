import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { CANDIDATE_COOKIE, signCandidateToken } from "@/lib/auth";
import { ensureDatabaseSeeded } from "@/lib/auto-seed";

export async function POST(req: NextRequest) {
  try {
    await ensureDatabaseSeeded();
    const body = await req.json();
    const identifier = String(body.identifier || "").trim();
    const password = String(body.password || "");

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Please enter your email or mobile number and password." },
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
        { error: "Invalid email/mobile or password." },
        { status: 401 }
      );
    }

    if (candidate.isBlocked) {
      return NextResponse.json(
        {
          error:
            "Your candidate account has been suspended by administration. Please contact HR.",
        },
        { status: 403 }
      );
    }

    const valid = await bcrypt.compare(password, candidate.passwordHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid email/mobile or password." },
        { status: 401 }
      );
    }

    const token = await signCandidateToken({
      sub: candidate.id,
      candidateCode: candidate.candidateCode,
      email: candidate.email,
      role: "CANDIDATE",
    });

    const res = NextResponse.json({
      message: "Login successful.",
      candidate: {
        id: candidate.id,
        candidateCode: candidate.candidateCode,
        fullName: candidate.fullName,
        email: candidate.email,
        mobile: candidate.mobile,
        state: candidate.state,
        city: candidate.city,
      },
    });

    res.cookies.set(CANDIDATE_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (error) {
    console.error("Candidate login error:", error);
    return NextResponse.json(
      { error: "Unable to sign in right now." },
      { status: 500 }
    );
  }
}
