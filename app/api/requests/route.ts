// app/api/requests/route.ts
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const requests = await db.request.findMany({
      include: {
        user: {
          select: {
            name: true,
          },
        },
        bids: {
          include: {
            seller: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(requests);
  } catch (error) {
    console.error("GET Requests Error:", error);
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
    const { title, description, category, budget } = await req.json();

    if (!title || !description || !category || !budget) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const request = await db.request.create({
      data: {
        title,
        description,
        category,
        budget: parseFloat(budget),
        userId,
      },
    });

    return NextResponse.json(request, { status: 201 });
  } catch (error) {
    console.error("POST Request Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
