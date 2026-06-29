// app/api/requests/[id]/bid/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { db } from "@/lib/db";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sellerId = session.user.id;
    const { role } = session.user;

    if (role !== "SELLER" && role !== "PROVIDER" && role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Only sellers and service providers can submit bids" }, { status: 403 });
    }

    const { amount, message } = await req.json();

    if (!amount || !message) {
      return NextResponse.json({ error: "Missing required fields (amount, message)" }, { status: 400 });
    }

    const request = await db.request.findUnique({
      where: { id: params.id },
    });

    if (!request) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    if (request.userId === sellerId) {
      return NextResponse.json({ error: "You cannot bid on your own request" }, { status: 400 });
    }

    // Create Bid and Chatroom transactionally
    const result = await db.$transaction(async (tx) => {
      // 1. Create the Bid
      const bid = await tx.bid.create({
        data: {
          requestId: params.id,
          amount: parseFloat(amount),
          sellerId,
          message,
        },
      });

      // 2. Create the ChatRoom
      try {
        await tx.chatRoom.create({
          data: {
            buyerId: request.userId,
            sellerId,
            listingId: params.id,
            listingType: "REQUEST",
          },
        });
      } catch (err) {
        // Chat room might already exist, ignore error
      }

      return bid;
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("POST Bid Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
