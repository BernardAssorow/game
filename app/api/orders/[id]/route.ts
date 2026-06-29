// app/api/orders/[id]/route.ts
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

    const { id: userId, role } = session.user;
    const { status } = await req.json();

    if (!status) {
      return NextResponse.json({ error: "Status is required" }, { status: 400 });
    }

    const order = await db.order.findUnique({
      where: { id: params.id },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Only the seller or admin can update status here
    if (order.sellerId !== userId && role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: You are not the seller of this order" }, { status: 403 });
    }

    // Map status string to Prisma Enum
    let updatedStatus: OrderStatus;
    if (status === "DELIVERED") {
      updatedStatus = OrderStatus.DELIVERED;
    } else if (status === "PENDING") {
      updatedStatus = OrderStatus.PENDING;
    } else if (status === "REFUNDED") {
      updatedStatus = OrderStatus.REFUNDED;
    } else {
      return NextResponse.json({ error: "Invalid status value" }, { status: 400 });
    }

    const updatedOrder = await db.order.update({
      where: { id: params.id },
      data: { status: updatedStatus },
    });

    return NextResponse.json(updatedOrder);
  } catch (error) {
    console.error("PUT Order Status Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
