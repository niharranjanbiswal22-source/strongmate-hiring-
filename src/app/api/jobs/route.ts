import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { safeJsonParse } from "@/lib/utils";

export async function GET() {
  try {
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
        assignmentConfig: {
          select: {
            maxMarks: true,
            deadline: true,
            isPublished: true,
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
    return NextResponse.json({ error: "Failed to load open positions." }, { status: 500 });
  }
}
