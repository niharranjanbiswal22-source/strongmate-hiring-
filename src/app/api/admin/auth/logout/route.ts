import { NextResponse } from "next/server";
import { ADMIN_COOKIE, getAdminSession } from "@/lib/auth";

export async function POST() {
  const res = NextResponse.json({ message: "Admin signed out." });
  res.cookies.set(ADMIN_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}

export async function GET() {
  const admin = await getAdminSession();
  return NextResponse.json({ admin });
}
