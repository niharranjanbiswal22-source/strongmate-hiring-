import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

export const CANDIDATE_COOKIE = "smc_candidate_session";
export const ADMIN_COOKIE = "smc_admin_session";

function getSecretKey(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    "strongmate-chemicals-recruitment-portal-2026-secure-secret-key";
  return new TextEncoder().encode(secret);
}

export interface CandidateJwtPayload {
  sub: string;
  candidateCode: string;
  email: string;
  role: "CANDIDATE";
}

export interface AdminJwtPayload {
  sub: string;
  email: string;
  name: string;
  role: "SUPER_ADMIN" | "HR_ADMIN";
}

export interface RegisterOtpJwtPayload {
  purpose: "REGISTER_OTP";
  email: string;
  otpHash: string;
}

export async function signRegisterOtpToken(payload: RegisterOtpJwtPayload) {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("10m")
    .sign(getSecretKey());
}

export async function verifyRegisterOtpToken(
  token: string
): Promise<RegisterOtpJwtPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      payload.purpose !== "REGISTER_OTP" ||
      typeof payload.email !== "string" ||
      typeof payload.otpHash !== "string"
    ) {
      return null;
    }
    return payload as unknown as RegisterOtpJwtPayload;
  } catch {
    return null;
  }
}

export async function signCandidateToken(payload: CandidateJwtPayload) {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

export async function signAdminToken(payload: AdminJwtPayload) {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1d")
    .sign(getSecretKey());
}

export async function verifyCandidateToken(
  token: string
): Promise<CandidateJwtPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (payload.role !== "CANDIDATE" || typeof payload.sub !== "string") {
      return null;
    }
    return payload as unknown as CandidateJwtPayload;
  } catch {
    return null;
  }
}

export async function verifyAdminToken(
  token: string
): Promise<AdminJwtPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      (payload.role !== "SUPER_ADMIN" && payload.role !== "HR_ADMIN") ||
      typeof payload.sub !== "string"
    ) {
      return null;
    }
    return payload as unknown as AdminJwtPayload;
  } catch {
    return null;
  }
}

export async function getCandidateSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(CANDIDATE_COOKIE)?.value;
  if (!token) return null;

  const decoded = await verifyCandidateToken(token);
  if (!decoded) return null;

  const candidate = await prisma.candidate.findUnique({
    where: { id: decoded.sub },
    select: {
      id: true,
      candidateCode: true,
      fullName: true,
      email: true,
      mobile: true,
      state: true,
      city: true,
      isBlocked: true,
      createdAt: true,
    },
  });

  if (!candidate || candidate.isBlocked) {
    return null;
  }

  return candidate;
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  if (!token) return null;

  const decoded = await verifyAdminToken(token);
  if (!decoded) return null;

  const admin = await prisma.adminUser.findUnique({
    where: { id: decoded.sub },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
    },
  });

  return admin;
}
