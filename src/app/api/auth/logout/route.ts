import { NextResponse } from "next/server";
import { CANDIDATE_COOKIE, getCandidateSession } from "@/lib/auth";

export async function POST() {
  const res = NextResponse.json({ message: "Logged out successfully." });
  res.cookies.set(CANDIDATE_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}

export async function GET() {
  const candidate = await getCandidateSession();
  return NextResponse.json({ candidate });
}
