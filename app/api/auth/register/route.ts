// app/api/auth/register/route.ts
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import * as bcrypt from "bcrypt";
import { Role } from "@prisma/client";

export async function POST(req: Request) {
  try {
    const { name, email, password, role } = await req.json();

    // 1. Validation
    if (!name || !email || !password || !role) {
      return NextResponse.json(
        { error: "All fields (name, email, password, role) are required" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long" },
        { status: 400 }
      );
    }

    // 2. Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email is already registered" },
        { status: 400 }
      );
    }

    // Validate role
    let mappedRole: Role;
    if (role === "SELLER") {
      mappedRole = Role.SELLER;
    } else if (role === "BUYER") {
      mappedRole = Role.BUYER;
    } else {
      return NextResponse.json(
        { error: "Invalid role selected" },
        { status: 400 }
      );
    }

    // 3. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Create User
    const user = await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: mappedRole,
        balance: 100.0 // Give demo users some default starting wallet cash
      }
    });

    return NextResponse.json(
      { 
        message: "User registered successfully", 
        user: { id: user.id, name: user.name, email: user.email, role: user.role } 
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
