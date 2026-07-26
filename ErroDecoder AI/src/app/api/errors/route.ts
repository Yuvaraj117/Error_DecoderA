import { NextResponse } from "next/server";
import { db } from "@/db";
import { errors } from "@/db/schema";
import { eq, and, desc, like, or } from "drizzle-orm";
import { decodeErrorWithAI } from "@/lib/aiDecoder";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const language = searchParams.get("language");
    const category = searchParams.get("category");
    const status = searchParams.get("status");
    const bookmarked = searchParams.get("bookmarked");
    const search = searchParams.get("search");

    if (!userId) {
      return NextResponse.json({ error: "userId parameter is required" }, { status: 400 });
    }

    const conditions = [eq(errors.userId, userId)];

    if (language && language !== "All") {
      conditions.push(eq(errors.language, language));
    }
    if (category && category !== "All") {
      conditions.push(eq(errors.errorCategory, category));
    }
    if (status && status !== "All") {
      conditions.push(eq(errors.status, status));
    }
    if (bookmarked === "true") {
      conditions.push(eq(errors.isBookmarked, true));
    }

    let queryList = await db
      .select()
      .from(errors)
      .where(and(...conditions))
      .orderBy(desc(errors.createdAt));

    // Client-side / JavaScript filter for search term across title, error message, and whatWentWrong
    if (search && search.trim()) {
      const q = search.toLowerCase().trim();
      queryList = queryList.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.errorMessage.toLowerCase().includes(q) ||
          e.whatWentWrong.toLowerCase().includes(q) ||
          e.codeSnippet.toLowerCase().includes(q) ||
          (e.userNotes && e.userNotes.toLowerCase().includes(q))
      );
    }

    return NextResponse.json({ errors: queryList });
  } catch (error) {
    console.error("Error fetching error history:", error);
    return NextResponse.json({ error: "Failed to fetch error history" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, language, codeSnippet, errorMessage, userNotes } = body;

    if (!userId || !language || !errorMessage) {
      return NextResponse.json(
        { error: "userId, language, and errorMessage are required" },
        { status: 400 }
      );
    }

    // Call our AI Decoder engine to analyze the mistake and generate plain English explanation
    const decoded = await decodeErrorWithAI(
      language,
      codeSnippet || "# No code snippet provided",
      errorMessage
    );

    const newRecord = {
      id: `err_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      userId,
      title: decoded.title,
      language,
      codeSnippet: codeSnippet || "# No code snippet provided",
      errorMessage,
      errorCategory: decoded.errorCategory,
      whatWentWrong: decoded.whatWentWrong,
      thinkingMistake: decoded.thinkingMistake,
      howToFix: decoded.howToFix,
      correctedCode: decoded.correctedCode,
      proTip: decoded.proTip,
      status: "Need Practice",
      isBookmarked: false,
      userNotes: userNotes || "",
    };

    await db.insert(errors).values(newRecord);

    return NextResponse.json({ errorRecord: newRecord, message: "Error decoded successfully!" }, { status: 201 });
  } catch (error) {
    console.error("Error decoding error:", error);
    return NextResponse.json({ error: "Failed to decode error" }, { status: 500 });
  }
}
