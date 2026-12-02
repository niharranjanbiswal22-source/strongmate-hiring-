import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ candidateId: string }> }
) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { candidateId } = await context.params;
    const body = await req.json();

    const data: Record<string, unknown> = {};
    if (typeof body.fullName === "string" && body.fullName.trim()) {
      data.fullName = body.fullName.trim();
    }
    if (typeof body.email === "string" && body.email.trim()) {
      data.email = body.email.trim().toLowerCase();
    }
    if (typeof body.mobile === "string" && body.mobile.trim()) {
      data.mobile = body.mobile.trim();
    }
    if (typeof body.state === "string" && body.state.trim()) {
      data.state = body.state.trim();
    }
    if (typeof body.city === "string" && body.city.trim()) {
      data.city = body.city.trim();
    }
    if (typeof body.isBlocked === "boolean") {
      data.isBlocked = body.isBlocked;
    }

    const updated = await prisma.candidate.update({
      where: { id: candidateId },
      data,
      select: {
        id: true,
        candidateCode: true,
        fullName: true,
        email: true,
        mobile: true,
        state: true,
        city: true,
        isBlocked: true,
      },
    });

    return NextResponse.json({ message: "Candidate record updated.", candidate: updated });
  } catch (error) {
    console.error("PATCH /api/admin/candidates/[candidateId] error:", error);
    return NextResponse.json(
      { error: "Failed to update candidate record." },
      { status: 500 }
    );
  }
}
