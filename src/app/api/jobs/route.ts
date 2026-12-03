import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";
import { ensureDatabaseSeeded } from "@/lib/auto-seed";

export async function GET() {
  try {
    await ensureDatabaseSeeded();
    const jobs = await prisma.jobPosition.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      include: {
        examConfig: {
          select: {
            durationMinutes: true,
            totalMarks: true,
          },
        },
      },
    });

    return NextResponse.json({
      jobs: jobs.map((j) => ({
        ...j,
        responsibilities: safeJsonParse<string[]>(j.responsibilities, []),
        requirements: safeJsonParse<string[]>(j.requirements, []),
      })),
    });
  } catch (error) {
    console.error("GET /api/jobs error:", error);
    return NextResponse.json(
      { error: "Failed to load open positions." },
      { status: 500 }
    );
  }
}
