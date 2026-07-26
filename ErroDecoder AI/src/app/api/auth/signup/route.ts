import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, errors, quizAttempts } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, password, preferredLanguage, experienceLevel, learningGoals, role } = body;

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Name, email, and password are required" }, { status: 400 });
    }

    const existing = await db.select().from(users).where(eq(users.email, email.trim()));
    if (existing.length > 0) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }

    const newUserId = `user_${Date.now()}`;
    const lang = preferredLanguage || "Python";

    const newUser = {
      id: newUserId,
      name: name.trim(),
      email: email.trim(),
      passwordHash: password,
      role: role || "Student",
      avatarUrl: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
      preferredLanguage: lang,
      experienceLevel: experienceLevel || "Absolute Beginner",
      learningGoals: learningGoals || `Master ${lang} coding fundamentals and eliminate syntax panic!`,
    };

    await db.insert(users).values(newUser);

    // Seed 2 sample error records for this new student so their dashboard is never empty!
    const sampleError1 = {
      id: `err_${Date.now()}_1`,
      userId: newUserId,
      title: lang === "Python" ? "IndexError: list index out of range" : lang === "JavaScript" ? "TypeError: Cannot read properties of undefined" : "NullPointerException in comparison",
      language: lang,
      codeSnippet: lang === "Python" ? `items = [10, 20, 30]\nprint(items[3])` : lang === "JavaScript" ? `const data = undefined;\nconsole.log(data.length);` : `String name = null;\nif (name.equals("Alex")) { }`,
      errorMessage: lang === "Python" ? "IndexError: list index out of range" : lang === "JavaScript" ? "TypeError: Cannot read properties of undefined (reading 'length')" : "java.lang.NullPointerException: Cannot invoke method on null",
      errorCategory: lang === "Python" ? "Out of Bounds / Indexing" : "Null / Undefined Reference",
      whatWentWrong: lang === "Python" ? "You tried to access index 3 in a list of 3 items. Since indexing starts at 0, valid indexes are 0, 1, and 2." : "You tried to access a property or call a method on a variable that is currently undefined or null.",
      thinkingMistake: lang === "Python" ? "Confusing list length with maximum index number (off-by-one error)." : "Assuming an object exists without checking if it is null or undefined first.",
      howToFix: lang === "Python" ? "1. Use len(items) to check length.\n2. Access items[-1] to get the last element safely." : "1. Add a conditional check: if (data) { ... }.\n2. In modern JS, use optional chaining: data?.length.",
      correctedCode: lang === "Python" ? `items = [10, 20, 30]\n# Use -1 for last item\nprint(items[-1])` : lang === "JavaScript" ? `const data = undefined;\nconsole.log(data?.length || 0);` : `String name = null;\nif ("Alex".equals(name)) { }`,
      proTip: lang === "Python" ? "In Python, always use my_list[-1] to get the last element!" : "Use optional chaining (?.) and fallback values (||) to prevent crashes!",
      status: "Need Practice",
      isBookmarked: true,
      userNotes: "Welcome Starter Error - Click to test reviewing and resolving!",
    };

    const sampleError2 = {
      id: `err_${Date.now()}_2`,
      userId: newUserId,
      title: lang === "Python" ? "TypeError: can only concatenate str (not \"int\") to str" : "SyntaxError: Unexpected token '=' in condition",
      language: lang,
      codeSnippet: lang === "Python" ? `score = 100\nprint("Your score is " + score)` : `let role = 'guest';\nif (role = 'admin') { console.log('Welcome!'); }`,
      errorMessage: lang === "Python" ? "TypeError: can only concatenate str (not \"int\") to str" : "Logic Bug: Assigning instead of comparing in if condition",
      errorCategory: lang === "Python" ? "Type Mismatch" : "Syntax Error",
      whatWentWrong: lang === "Python" ? "You tried to combine text with an integer using the '+' symbol without converting the number to string." : "You used a single '=' (assignment) instead of '===' (equality comparison) inside an if condition.",
      thinkingMistake: lang === "Python" ? "Assuming Python automatically converts numbers to text when adding them to strings." : "Confusing assignment (=) with equality comparison (===).",
      howToFix: lang === "Python" ? "1. Use f-strings: f\"Your score is {score}\".\n2. Or wrap in str(): str(score)." : "1. Change single '=' to triple '===' inside the condition.",
      correctedCode: lang === "Python" ? `score = 100\nprint(f"Your score is {score}")` : `let role = 'guest';\nif (role === 'admin') { console.log('Welcome!'); }`,
      proTip: lang === "Python" ? "Use f-strings in Python: f\"Hello {variable}\"!" : "Remember: '=' assigns a value, '===' asks if two values are equal!",
      status: "Reviewed",
      isBookmarked: false,
      userNotes: "Remember to use f-strings!",
    };

    await db.insert(errors).values([sampleError1, sampleError2]);

    // Seed 1 practice quiz attempt
    await db.insert(quizAttempts).values([
      {
        id: `quiz_${Date.now()}`,
        userId: newUserId,
        errorCategory: sampleError1.errorCategory,
        language: lang,
        question: `In ${lang}, what happens when you try to access an item at an index equal to the total length of a list or array?`,
        options: [
          "It safely returns null or empty",
          "It throws an Out of Bounds / Index Error because indexing starts at 0",
          "It automatically expands the list",
          "It wraps around to the first element"
        ],
        correctAnswerIndex: 1,
        userAnswerIndex: null,
        isCorrect: null,
        explanation: "Because counting starts at 0, the highest valid index is always (length - 1). Index equal to length is out of bounds!",
      }
    ]);

    return NextResponse.json({ user: newUser, message: "Account created successfully!" }, { status: 201 });
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json({ error: "Failed to create account" }, { status: 500 });
  }
}
