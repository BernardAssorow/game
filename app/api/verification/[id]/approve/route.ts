// app/api/verification/[id]/approve/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { db } from "@/lib/db";
import { VerificationStatus, Role } from "@prisma/client";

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

    // Execute in transaction: approve verification and update user role + verification flag
    const result = await db.$transaction(async (tx) => {
      const updatedRequest = await tx.verificationRequest.update({
        where: { id: params.id },
        data: { status: VerificationStatus.APPROVED },
      });

      const user = await tx.user.findUnique({
        where: { id: verificationRequest.userId },
      });

      const updatedUser = await tx.user.update({
        where: { id: verificationRequest.userId },
        data: {
          isVerified: true,
          // Elevate role to SELLER if currently BUYER
          role: user?.role === Role.BUYER ? Role.SELLER : undefined,
        },
      });

      return { updatedRequest, updatedUser };
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Approve Verification Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
