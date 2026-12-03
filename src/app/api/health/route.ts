import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/auto-seed";

export const dynamic = "force-dynamic";

export async function GET() {
  const hasDbUrl = Boolean(process.env.DATABASE_URL);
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
        emailJsConfigured,
        error: "DATABASE_URL environment variable is missing.",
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
        dbConnected: false,
        emailJsConfigured,
        error: message,
      },
      { status: 500 }
    );
  }
}
