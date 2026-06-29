// app/api/admin/stats/route.ts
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

    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden: Admins only" }, { status: 403 });
    }

    // 1. Total users
    const totalUsers = await db.user.count();

    // 2. Verified sellers
    const verifiedSellers = await db.user.count({
      where: { isVerified: true },
    });

    // 3. Total orders
    const totalOrders = await db.order.count();

    // 4. Escrow locked amount (PENDING or DELIVERED orders)
    const escrowOrders = await db.order.findMany({
      where: {
        status: {
          in: [OrderStatus.PENDING, OrderStatus.DELIVERED],
        },
      },
      select: {
        amount: true,
      },
    });

    const escrowLocked = escrowOrders.reduce((sum, o) => sum + o.amount, 0);

    // 5. Platform revenue (10% platform fee of COMPLETED orders)
    const completedOrders = await db.order.findMany({
      where: {
        status: OrderStatus.COMPLETED,
      },
      select: {
        amount: true,
        price: true,
      },
    });

    const revenue = completedOrders.reduce((sum, o) => sum + (o.amount - o.price), 0);

    return NextResponse.json({
      totalUsers,
      verifiedSellers,
      totalOrders,
      escrowLocked,
      revenue,
    });
  } catch (error) {
    console.error("GET Admin Stats Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
