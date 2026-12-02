import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { getAdminSession, getCandidateSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { UPLOADS_ROOT } from "@/lib/server-utils";

export async function GET(
  _req: NextRequest,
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
      // Verify file belongs to this candidate's own applications or assignments
      const ownedApp = await prisma.application.findFirst({
        where: {
          candidateId: candidate.id,
          OR: [
            { resumePath: relPath },
            { photoPath: relPath },
            { assignmentSubmission: { filePath: relPath } },
          ],
        },
      });
      if (!ownedApp) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    const fullPath = path.resolve(UPLOADS_ROOT, relPath);
    if (!fullPath.startsWith(UPLOADS_ROOT)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const fileBuffer = await fs.readFile(fullPath);
    const fileName = path.basename(fullPath);
    const ext = path.extname(fileName).toLowerCase();

    const contentTypeMap: Record<string, string> = {
      ".pdf": "application/pdf",
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".doc": "application/msword",
      ".docx":
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ".zip": "application/zip",
    };

    const contentType = contentTypeMap[ext] || "application/octet-stream";

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `inline; filename="${fileName}"`,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "File not found." }, { status: 404 });
  }
}
