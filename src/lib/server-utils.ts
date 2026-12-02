import path from "path";
import fs from "fs/promises";
import crypto from "crypto";
import { prisma } from "./prisma";

export async function generateCandidateCode(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `SMC-CAND-${year}-`;
  const last = await prisma.candidate.findFirst({
    where: { candidateCode: { startsWith: prefix } },
    orderBy: { candidateCode: "desc" },
    select: { candidateCode: true },
  });

  let nextNum = 1;
  if (last?.candidateCode) {
    const tail = parseInt(last.candidateCode.replace(prefix, ""), 10);
    if (!Number.isNaN(tail)) nextNum = tail + 1;
  }

  return `${prefix}${String(nextNum).padStart(4, "0")}`;
}

export async function generateApplicationNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `SMC-APP-${year}-`;
  const last = await prisma.application.findFirst({
    where: { applicationNumber: { startsWith: prefix } },
    orderBy: { applicationNumber: "desc" },
    select: { applicationNumber: true },
  });

  let nextNum = 1;
  if (last?.applicationNumber) {
    const tail = parseInt(last.applicationNumber.replace(prefix, ""), 10);
    if (!Number.isNaN(tail)) nextNum = tail + 1;
  }

  return `${prefix}${String(nextNum).padStart(4, "0")}`;
}

export const UPLOADS_ROOT = path.resolve(process.cwd(), "uploads");

export async function saveUploadedFile(
  file: File,
  folder: "resumes" | "photos" | "assignments",
  allowedExtensions: string[],
  maxSizeMb: number
): Promise<{
  relativePath: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
}> {
  const maxBytes = maxSizeMb * 1024 * 1024;
  if (file.size <= 0) {
    throw new Error("Uploaded file is empty.");
  }
  if (file.size > maxBytes) {
    throw new Error(`File exceeds maximum allowed size of ${maxSizeMb} MB.`);
  }

  const originalName = path.basename(file.name || "document");
  const ext = path.extname(originalName).replace(".", "").toLowerCase();
  const normalizedAllowed = allowedExtensions.map((e) => e.trim().toLowerCase());

  if (!ext || !normalizedAllowed.includes(ext)) {
    throw new Error(
      `Invalid file format (.${ext || "unknown"}). Allowed formats: ${normalizedAllowed
        .map((e) => e.toUpperCase())
        .join(", ")}`
    );
  }

  const blocked = ["exe", "bat", "cmd", "sh", "php", "js", "msi", "dll", "ps1"];
  if (blocked.includes(ext)) {
    throw new Error("Executable or script files are not permitted.");
  }

  const targetDir = path.join(UPLOADS_ROOT, folder);
  await fs.mkdir(targetDir, { recursive: true });

  const safeBase = originalName
    .replace(/\.[^/.]+$/, "")
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 40);
  const storedName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}-${safeBase}.${ext}`;
  const fullPath = path.join(targetDir, storedName);

  const buffer = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(fullPath, buffer);

  return {
    relativePath: `${folder}/${storedName}`,
    fileName: originalName,
    fileSize: file.size,
    mimeType: file.type || "application/octet-stream",
  };
}
