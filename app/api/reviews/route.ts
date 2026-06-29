// app/api/reviews/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { db } from "@/lib/db";
import { OrderStatus } from "@prisma/client";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const revieweeId = searchParams.get("revieweeId") || "";
    const reviewerId = searchParams.get("reviewerId") || "";

    const where: any = {};
    if (revieweeId) where.revieweeId = revieweeId;
    if (reviewerId) where.reviewerId = reviewerId;

    const reviews = await db.review.findMany({
      where,
      include: {
        reviewer: { select: { name: true } },
        reviewee: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(reviews);
  } catch (error) {
    console.error("GET Reviews Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const reviewerId = session.user.id;
    const { rating, comments, orderId } = await req.json();

    if (!rating || !orderId) {
      return NextResponse.json({ error: "Missing required fields (rating, orderId)" }, { status: 400 });
    }

    // Fetch order
    const order = await db.order.findUnique({
      where: { id: orderId },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Check permissions
    if (order.buyerId !== reviewerId) {
      return NextResponse.json({ error: "Forbidden: Only the buyer can write a review" }, { status: 403 });
    }

    if (order.status !== OrderStatus.COMPLETED) {
      return NextResponse.json({ error: "You can only review completed orders" }, { status: 400 });
    }

    // Check if review already exists
    const existingReview = await db.review.findFirst({
      where: { orderId },
    });

    if (existingReview) {
      return NextResponse.json({ error: "You have already reviewed this order" }, { status: 400 });
    }

    // Create Review
    const review = await db.review.create({
      data: {
        rating: parseInt(rating),
        comments: comments || "",
        orderId,
        reviewerId,
        revieweeId: order.sellerId,
      },
    });

    return NextResponse.json(review, { status: 201 });
  } catch (error) {
    console.error("POST Review Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
