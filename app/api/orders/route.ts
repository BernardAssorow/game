// app/api/orders/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { db } from "@/lib/db";
import { OrderStatus } from "@prisma/client";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Fetch orders where user is buyer or seller
    const orders = await db.order.findMany({
      where: {
        OR: [
          { buyerId: userId },
          { sellerId: userId },
        ],
      },
      include: {
        buyer: { select: { name: true, email: true } },
        seller: { select: { name: true, email: true } },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error("GET Orders Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const buyerId = session.user.id;
    const { listingId, listingType, listingTitle, price, sellerId } = await req.json();

    if (!listingId || !listingType || !listingTitle || !price || !sellerId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (buyerId === sellerId) {
      return NextResponse.json({ error: "You cannot purchase your own listing" }, { status: 400 });
    }

    const orderAmount = parseFloat(price);
    const fee = orderAmount * 0.10; // 10% platform fee
    const totalAmount = orderAmount + fee;

    // Fetch buyer's current balance
    const buyer = await db.user.findUnique({
      where: { id: buyerId }
    });

    if (!buyer || buyer.balance < totalAmount) {
      return NextResponse.json({ error: "Insufficient wallet balance. Deposit funds in your wallet modal first." }, { status: 400 });
    }

    // Use transaction to deduct money and create order
    const result = await db.$transaction(async (tx) => {
      // 1. Deduct balance from buyer
      await tx.user.update({
        where: { id: buyerId },
        data: {
          balance: { decrement: totalAmount }
        }
      });

      // 2. Create the order
      const order = await tx.order.create({
        data: {
          listingId,
          listingType,
          listingTitle,
          price: orderAmount,
          amount: totalAmount,
          buyerId,
          sellerId,
          status: OrderStatus.PENDING
        }
      });

      // 3. Mark listing as unavailable if it's a product (optional feature but good logic)
      if (listingType === "PRODUCT") {
        await tx.product.update({
          where: { id: listingId },
          data: { isAvailable: false }
        });
      }

      // 4. Initialize a chat room for delivery discussion
      try {
        await tx.chatRoom.create({
          data: {
            buyerId,
            sellerId,
            listingId,
            listingType
          }
        });
      } catch (e) {
        // Chat room might already exist, ignore unique constraint error
      }

      return order;
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("POST Order Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
