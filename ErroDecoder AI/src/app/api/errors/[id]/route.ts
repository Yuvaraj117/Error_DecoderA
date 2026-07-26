import { NextResponse } from "next/server";
import { db } from "@/db";
import { errors } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const recordList = await db.select().from(errors).where(eq(errors.id, id));
    if (recordList.length === 0) {
      return NextResponse.json({ error: "Error record not found" }, { status: 404 });
    }
    return NextResponse.json({ errorRecord: recordList[0] });
  } catch (error) {
    console.error("Error fetching error record:", error);
    return NextResponse.json({ error: "Failed to fetch error record" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status, isBookmarked, userNotes } = body;

    const updateData: Partial<typeof errors.$inferInsert> = {};
    if (status !== undefined) updateData.status = status;
    if (isBookmarked !== undefined) updateData.isBookmarked = isBookmarked;
    if (userNotes !== undefined) updateData.userNotes = userNotes;

    await db.update(errors).set(updateData).where(eq(errors.id, id));

    const updatedList = await db.select().from(errors).where(eq(errors.id, id));
    return NextResponse.json({ errorRecord: updatedList[0], message: "Updated successfully!" });
  } catch (error) {
    console.error("Error updating error record:", error);
    return NextResponse.json({ error: "Failed to update error record" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await db.delete(errors).where(eq(errors.id, id));
    return NextResponse.json({ message: "Error record deleted from history" });
  } catch (error) {
    console.error("Error deleting error record:", error);
    return NextResponse.json({ error: "Failed to delete error record" }, { status: 500 });
  }
}
