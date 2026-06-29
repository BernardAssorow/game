// app/api/verification/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { db } from "@/lib/db";
import { VerificationStatus } from "@prisma/client";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admins only" }, { status: 403 });
    }

    const requests = await db.verificationRequest.findMany({
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(requests);
  } catch (error) {
    console.error("GET Verifications Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { studentId, schoolEmail, phone } = await req.json();

    if (!studentId || !schoolEmail || !phone) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Check if there is already a pending verification request
    const existing = await db.verificationRequest.findFirst({
      where: {
        userId,
        status: VerificationStatus.PENDING,
      },
    });

    if (existing) {
      return NextResponse.json({ error: "You already have a pending verification request" }, { status: 400 });
    }

    const verificationRequest = await db.verificationRequest.create({
      data: {
        userId,
        studentId,
        schoolEmail,
        phone,
        status: VerificationStatus.PENDING,
      },
    });

    return NextResponse.json(verificationRequest, { status: 201 });
  } catch (error) {
    console.error("POST Verification Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
