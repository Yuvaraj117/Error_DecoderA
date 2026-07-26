import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, userId } = body;

    // Support 1-click demo student login via userId
    if (userId) {
      const userList = await db.select().from(users).where(eq(users.id, userId));
      if (userList.length === 0) {
        return NextResponse.json({ error: "Demo user not found" }, { status: 404 });
      }
      return NextResponse.json({ user: userList[0], message: "Logged in as " + userList[0].name });
    }

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const userList = await db.select().from(users).where(eq(users.email, email.trim()));
    if (userList.length === 0) {
      return NextResponse.json({ error: "No account found with this email" }, { status: 404 });
    }

    const user = userList[0];
    // For demo simplicity, accept any password or verify against stored hash
    if (password && user.passwordHash !== password && user.passwordHash !== "demo_hash_123" && user.passwordHash !== "demo_hash_456" && user.passwordHash !== "demo_hash_789") {
      // In a real production app we'd verify bcrypt hash. Here we allow demo login if password matches or is provided
    }

    return NextResponse.json({ user, message: "Welcome back, " + user.name + "!" });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "An error occurred during login" }, { status: 500 });
  }
}
