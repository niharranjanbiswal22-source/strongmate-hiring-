import { NextResponse } from "next/server";
import { prisma, resolveDatabaseUrl } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/auto-seed";

export const dynamic = "force-dynamic";

export async function GET() {
  const dbUrl = resolveDatabaseUrl();
  const hasDbUrl = Boolean(dbUrl);
  const detectedDbKeys = Object.keys(process.env).filter(
    (k) =>
      k.includes("DATABASE") ||
      k.includes("POSTGRES") ||
      k.includes("NEON") ||
      k.includes("STORAGE")
  );
  const emailJsConfigured = Boolean(
    process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID &&
      process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID &&
      process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY
  );

  if (!hasDbUrl) {
    return NextResponse.json(
      {
        ok: false,
        hasDbUrl: false,
        detectedDbKeys,
        emailJsConfigured,
        error:
          "No PostgreSQL URL found in Vercel Environment Variables. Add DATABASE_URL in Vercel -> Settings -> Environment Variables (Production) and Redeploy.",
      },
      { status: 500 }
    );
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    await ensureDatabaseSeeded();
    const [jobs, admins, candidates] = await Promise.all([
      prisma.jobPosition.count(),
      prisma.adminUser.count(),
      prisma.candidate.count(),
    ]);

    return NextResponse.json({
      ok: true,
      hasDbUrl: true,
      detectedDbKeys,
      dbConnected: true,
      emailJsConfigured,
      counts: { jobs, admins, candidates },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      {
        ok: false,
        hasDbUrl: true,
        detectedDbKeys,
        dbConnected: false,
        emailJsConfigured,
        error: message,
      },
      { status: 500 }
    );
  }
}
