// app/api/chat/resolve/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const buyerId = searchParams.get("buyerId");
    const sellerId = searchParams.get("sellerId");
    const listingId = searchParams.get("listingId");
    const listingType = searchParams.get("listingType") || "PRODUCT";

    if (!buyerId || !sellerId || !listingId) {
      return NextResponse.json({ error: "Missing query parameters" }, { status: 400 });
    }

    // Find or create chatroom
    let room = await db.chatRoom.findUnique({
      where: {
        buyerId_sellerId_listingId: {
          buyerId,
          sellerId,
          listingId
        }
      }
    });

    if (!room) {
      room = await db.chatRoom.create({
        data: {
          buyerId,
          sellerId,
          listingId,
          listingType
        }
      });
    }

    return NextResponse.json(room);
  } catch (error) {
    console.error("Resolve Chat Room Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
