import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userList = await db.select().from(users).where(eq(users.id, id));
    if (userList.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    return NextResponse.json({ user: userList[0] });
  } catch (error) {
    console.error("Error fetching user:", error);
    return NextResponse.json(
      { error: "Failed to fetch user profile" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, preferredLanguage, experienceLevel, learningGoals, avatarUrl, role } = body;

    const updateData: Partial<typeof users.$inferInsert> = {};
    if (name !== undefined) updateData.name = name;
    if (preferredLanguage !== undefined) updateData.preferredLanguage = preferredLanguage;
    if (experienceLevel !== undefined) updateData.experienceLevel = experienceLevel;
    if (learningGoals !== undefined) updateData.learningGoals = learningGoals;
    if (avatarUrl !== undefined) updateData.avatarUrl = avatarUrl;
    if (role !== undefined) updateData.role = role;

    await db.update(users).set(updateData).where(eq(users.id, id));

    const updatedUser = await db.select().from(users).where(eq(users.id, id));
    return NextResponse.json({ user: updatedUser[0], message: "Profile updated successfully!" });
  } catch (error) {
    console.error("Error updating user:", error);
    return NextResponse.json(
      { error: "Failed to update user profile" },
      { status: 500 }
    );
  }
}
