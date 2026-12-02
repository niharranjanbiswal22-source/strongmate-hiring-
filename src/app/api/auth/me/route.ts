import { NextResponse } from "next/server";
import { getCandidateSession } from "@/lib/auth";

export async function GET() {
  const candidate = await getCandidateSession();
  if (!candidate) {
    return NextResponse.json({ candidate: null }, { status: 401 });
  }
  return NextResponse.json({ candidate });
}
