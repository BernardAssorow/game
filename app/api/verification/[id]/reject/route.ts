// app/api/verification/[id]/reject/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { db } from "@/lib/db";
import { VerificationStatus } from "@prisma/client";

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admins only" }, { status: 403 });
    }

    const verificationRequest = await db.verificationRequest.findUnique({
      where: { id: params.id },
    });

    if (!verificationRequest) {
      return NextResponse.json({ error: "Verification request not found" }, { status: 404 });
    }

    if (verificationRequest.status !== VerificationStatus.PENDING) {
      return NextResponse.json({ error: "Request has already been processed" }, { status: 400 });
    }

    const updatedRequest = await db.verificationRequest.update({
      where: { id: params.id },
      data: { status: VerificationStatus.REJECTED },
    });

    return NextResponse.json(updatedRequest);
  } catch (error) {
    console.error("Reject Verification Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
