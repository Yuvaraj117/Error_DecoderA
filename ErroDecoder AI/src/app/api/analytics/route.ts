import { NextResponse } from "next/server";
import { db } from "@/db";
import { errors, quizAttempts } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const userErrors = await db
      .select()
      .from(errors)
      .where(eq(errors.userId, userId))
      .orderBy(desc(errors.createdAt));

    const totalErrors = userErrors.length;
    const resolvedCount = userErrors.filter((e) => e.status === "Resolved / Mastered").length;
    const reviewedCount = userErrors.filter((e) => e.status === "Reviewed").length;
    const needPracticeCount = userErrors.filter((e) => e.status === "Need Practice").length;
    const bookmarkedCount = userErrors.filter((e) => e.isBookmarked).length;

    const masteryScore = totalErrors > 0 ? Math.round(((resolvedCount * 100 + reviewedCount * 50) / (totalErrors * 100)) * 100) : 0;

    // 1. Weak Spot Category Distribution (for Bar / Radar Chart)
    const categoryCounts: Record<string, number> = {};
    const categoryExamples: Record<string, typeof userErrors> = {};

    userErrors.forEach((e) => {
      const cat = e.errorCategory || "Other";
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
      if (!categoryExamples[cat]) categoryExamples[cat] = [];
      categoryExamples[cat].push(e);
    });

    const categoryBreakdown = Object.entries(categoryCounts).map(([category, count]) => ({
      category,
      count,
      percentage: Math.round((count / (totalErrors || 1)) * 100),
      sampleTitle: categoryExamples[category]?.[0]?.title || category,
      thinkingMistakeSummary: categoryExamples[category]?.[0]?.thinkingMistake || "General coding oversight",
      proTip: categoryExamples[category]?.[0]?.proTip || "Review language syntax rules.",
    })).sort((a, b) => b.count - a.count);

    // Top Weak Spot Category
    const topWeakSpot = categoryBreakdown[0] || {
      category: "None yet",
      count: 0,
      percentage: 0,
      thinkingMistakeSummary: "No errors analyzed yet. Go to Error Decoder to start!",
      proTip: "Try running sample code snippets in Python, Java, or C++ to see AI explanations!",
    };

    // 2. Language Breakdown (for Pie / Doughnut Chart)
    const languageCounts: Record<string, number> = {};
    userErrors.forEach((e) => {
      const lang = e.language || "Other";
      languageCounts[lang] = (languageCounts[lang] || 0) + 1;
    });

    const languageBreakdown = Object.entries(languageCounts).map(([language, count]) => ({
      language,
      count,
      percentage: Math.round((count / (totalErrors || 1)) * 100),
    })).sort((a, b) => b.count - a.count);

    // 3. Last 7 Days Activity (for Line / Bar Frequency Chart)
    const daysBreakdown: { dateLabel: string; count: number; dayName: string }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const targetDate = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dateString = targetDate.toISOString().split("T")[0];
      const dayName = targetDate.toLocaleDateString("en-US", { weekday: "short" });

      const countOnDay = userErrors.filter((e) => {
        const errDate = new Date(e.createdAt).toISOString().split("T")[0];
        return errDate === dateString;
      }).length;

      daysBreakdown.push({
        dateLabel: dateString,
        dayName,
        count: countOnDay,
      });
    }

    // 4. Fetch User's Practice Quiz Performance
    const userQuizzes = await db
      .select()
      .from(quizAttempts)
      .where(eq(quizAttempts.userId, userId));
    const attemptedQuizzes = userQuizzes.filter((q) => q.userAnswerIndex !== null && q.userAnswerIndex !== undefined);
    const correctQuizzes = attemptedQuizzes.filter((q) => q.isCorrect);
    const quizAccuracy = attemptedQuizzes.length > 0 ? Math.round((correctQuizzes.length / attemptedQuizzes.length) * 100) : 0;

    // AI Personalized Diagnosis
    let aiDiagnosis = `You have analyzed ${totalErrors} coding errors so far across ${languageBreakdown.length} programming languages. `;
    if (topWeakSpot && topWeakSpot.count > 0) {
      aiDiagnosis += `Your #1 repeated weak spot is "${topWeakSpot.category}" (${topWeakSpot.percentage}% of your errors). The root thinking mistake you tend to repeat is: "${topWeakSpot.thinkingMistakeSummary}". `;
      aiDiagnosis += `\n\nAI Recommendation: Focus on mastering defensive coding checks for "${topWeakSpot.category}". Remember: ${topWeakSpot.proTip}`;
    } else {
      aiDiagnosis += `Start decoding errors from your coding practice or homework to uncover your thinking patterns and weak spots!`;
    }

    return NextResponse.json({
      summary: {
        totalErrors,
        resolvedCount,
        reviewedCount,
        needPracticeCount,
        bookmarkedCount,
        masteryScore,
        quizAccuracy,
        totalQuizzesAttempted: attemptedQuizzes.length,
      },
      categoryBreakdown,
      topWeakSpot,
      languageBreakdown,
      daysBreakdown,
      aiDiagnosis,
      recentErrors: userErrors.slice(0, 5),
    });
  } catch (error) {
    console.error("Error computing analytics:", error);
    return NextResponse.json({ error: "Failed to compute analytics" }, { status: 500 });
  }
}
