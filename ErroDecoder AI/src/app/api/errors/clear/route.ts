import { NextResponse } from "next/server";
import { db } from "@/db";
import { errors } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId } = body;
    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    await db.delete(errors).where(eq(errors.userId, userId));
    return NextResponse.json({ message: "All error history cleared for this account." });
  } catch (error) {
    console.error("Error clearing history:", error);
    return NextResponse.json({ error: "Failed to clear error history" }, { status: 500 });
  }
}
