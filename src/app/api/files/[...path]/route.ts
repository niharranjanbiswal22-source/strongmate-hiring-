import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, getCandidateSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: segments } = await context.params;
    if (!segments || segments.length < 2) {
      return NextResponse.json({ error: "Invalid file path." }, { status: 400 });
    }

    const relPath = segments.join("/");
    if (relPath.includes("..")) {
      return NextResponse.json({ error: "Invalid path." }, { status: 400 });
    }

    const admin = await getAdminSession();
    const candidate = admin ? null : await getCandidateSession();

    if (!admin && !candidate) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!admin && candidate) {
      const ownedApp = await prisma.application.findFirst({
        where: {
          candidateId: candidate.id,
          OR: [{ resumePath: relPath }, { photoPath: relPath }],
        },
        select: { id: true },
      });
      if (!ownedApp) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    // Format: db/<storedFileId>/<filename>
    if (segments[0] !== "db" || !segments[1]) {
      return NextResponse.json({ error: "File not found." }, { status: 404 });
    }

    const stored = await prisma.storedFile.findUnique({
      where: { id: segments[1] },
    });

    if (!stored) {
      return NextResponse.json({ error: "File not found." }, { status: 404 });
    }

    const download = req.nextUrl.searchParams.get("download") === "1";
    const safeFileName = stored.fileName.replace(/["\r\n]/g, "_");

    return new NextResponse(new Uint8Array(stored.content), {
      status: 200,
      headers: {
        "Content-Type": stored.mimeType || "application/octet-stream",
        "Content-Disposition": `${
          download ? "attachment" : "inline"
        }; filename="${safeFileName}"`,
        "Content-Length": String(stored.size),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (error) {
    console.error("GET /api/files error:", error);
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }
}
