// app/api/orders/[id]/confirm/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { db } from "@/lib/db";
import { OrderStatus } from "@prisma/client";

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Fetch order
    const order = await db.order.findUnique({
      where: { id: params.id },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Verify user is the buyer
    if (order.buyerId !== userId) {
      return NextResponse.json({ error: "Forbidden: Only the buyer can confirm collection" }, { status: 403 });
    }

    if (order.status === OrderStatus.COMPLETED) {
      return NextResponse.json({ error: "Order already completed" }, { status: 400 });
    }

    if (order.status === OrderStatus.REFUNDED) {
      return NextResponse.json({ error: "Order has been refunded" }, { status: 400 });
    }

    // Release payout amount (listing price) to seller
    const updatedResult = await db.$transaction(async (tx) => {
      // 1. Update seller's balance
      await tx.user.update({
        where: { id: order.sellerId },
        data: {
          balance: { increment: order.price }
        }
      });

      // 2. Update order status
      const updatedOrder = await tx.order.update({
        where: { id: params.id },
        data: {
          status: OrderStatus.COMPLETED
        }
      });

      return updatedOrder;
    });

    return NextResponse.json(updatedResult);
  } catch (error) {
    console.error("Confirm Order Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
