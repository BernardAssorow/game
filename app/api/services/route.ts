// app/api/services/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";

    const whereClause: any = {
      isAvailable: true,
    };

    if (search) {
      whereClause.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    if (category && category !== "All") {
      whereClause.category = category;
    }

    const services = await db.service.findMany({
      where: whereClause,
      include: {
        provider: {
          select: {
            name: true,
            isVerified: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(services);
  } catch (error) {
    console.error("GET Services Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { role, id: userId } = session.user;

    // Service providers can listing services too
    if (role !== "SELLER" && role !== "PROVIDER" && role !== "ADMIN") {
      return NextResponse.json({ error: "Only sellers and service providers can list services" }, { status: 403 });
    }

    const { title, description, price, category } = await req.json();

    if (!title || !description || !price || !category) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const service = await db.service.create({
      data: {
        title,
        description,
        price: parseFloat(price),
        category,
        providerId: userId,
      },
    });

    return NextResponse.json(service, { status: 201 });
  } catch (error) {
    console.error("POST Service Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
