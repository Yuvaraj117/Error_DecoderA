import { NextResponse } from "next/server";
import { db } from "@/db";
import { quizAttempts, errors } from "@/db/schema";
import { eq, desc, and } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const category = searchParams.get("category");

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const conditions = [eq(quizAttempts.userId, userId)];
    if (category && category !== "All") {
      conditions.push(eq(quizAttempts.errorCategory, category));
    }

    let userQuizzes = await db
      .select()
      .from(quizAttempts)
      .where(and(...conditions))
      .orderBy(desc(quizAttempts.createdAt));

    // If no quizzes exist for this user, let's automatically seed 3 starter practice quizzes for their weak spots
    if (userQuizzes.length === 0) {
      const sampleQuizzes = [
        {
          id: `quiz_gen_${Date.now()}_1`,
          userId,
          errorCategory: "Out of Bounds / Indexing",
          language: "Python",
          question: "If you have a Python list `fruits = ['apple', 'banana', 'cherry']`, what happens if you run `print(fruits[3])`?",
          options: [
            "It prints 'cherry'",
            "It prints None",
            "It raises an IndexError: list index out of range",
            "It automatically adds an empty item at index 3"
          ],
          correctAnswerIndex: 2,
          userAnswerIndex: null,
          isCorrect: null,
          explanation: "In Python, 3 items have indexes 0, 1, and 2. Index 3 is 1 step past the end of the list!",
        },
        {
          id: `quiz_gen_${Date.now()}_2`,
          userId,
          errorCategory: "Null / Undefined Reference",
          language: "Java",
          question: "In Java, what is the 'Yoda condition' technique to prevent NullPointerExceptions when comparing a String variable `status` to \"ACTIVE\"?",
          options: [
            "status.equals(\"ACTIVE\")",
            "\"ACTIVE\".equals(status)",
            "status == \"ACTIVE\"",
            "Objects.equals(\"ACTIVE\", status) && status != null"
          ],
          correctAnswerIndex: 1,
          userAnswerIndex: null,
          isCorrect: null,
          explanation: "Putting the constant literal on the left (\"ACTIVE\".equals(status)) safely returns false if status is null without throwing a NullPointerException!",
        },
        {
          id: `quiz_gen_${Date.now()}_3`,
          userId,
          errorCategory: "Type Mismatch",
          language: "Python",
          question: "Why does `print(\"Age: \" + 20)` throw a TypeError in Python?",
          options: [
            "Because integers cannot be printed using print()",
            "Because Python does not automatically convert integers to strings when using '+' for string concatenation",
            "Because the string needs single quotes instead of double quotes",
            "Because variables must be declared with 'let' first"
          ],
          correctAnswerIndex: 1,
          userAnswerIndex: null,
          isCorrect: null,
          explanation: "In Python, '+' means addition for numbers and joining for strings. It refuses to automatically convert numbers to strings! Use f-strings instead: f\"Age: {20}\".",
        },
      ];
      await db.insert(quizAttempts).values(sampleQuizzes);
      userQuizzes = await db
        .select()
        .from(quizAttempts)
        .where(eq(quizAttempts.userId, userId))
        .orderBy(desc(quizAttempts.createdAt));
    }

    return NextResponse.json({ quizzes: userQuizzes });
  } catch (error) {
    console.error("Error fetching quizzes:", error);
    return NextResponse.json({ error: "Failed to fetch quizzes" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, quizId, userAnswerIndex, userId, errorCategory, language } = body;

    // Action 1: Record attempt on an existing quiz question
    if (action === "attempt" || quizId) {
      if (!quizId || userAnswerIndex === undefined) {
        return NextResponse.json({ error: "quizId and userAnswerIndex are required" }, { status: 400 });
      }

      const quizList = await db.select().from(quizAttempts).where(eq(quizAttempts.id, quizId));
      if (quizList.length === 0) {
        return NextResponse.json({ error: "Quiz not found" }, { status: 404 });
      }

      const quiz = quizList[0];
      const isCorrect = userAnswerIndex === quiz.correctAnswerIndex;

      await db
        .update(quizAttempts)
        .set({
          userAnswerIndex,
          isCorrect,
        })
        .where(eq(quizAttempts.id, quizId));

      const updated = await db.select().from(quizAttempts).where(eq(quizAttempts.id, quizId));
      return NextResponse.json({
        quiz: updated[0],
        isCorrect,
        explanation: quiz.explanation,
        message: isCorrect ? "Spot on! That's correct! 🎉" : "Not quite! Check the explanation below. 💡",
      });
    }

    // Action 2: Generate a new custom Weak Spot practice challenge
    if (action === "generate") {
      if (!userId) {
        return NextResponse.json({ error: "userId is required to generate quiz" }, { status: 400 });
      }

      const targetCat = errorCategory && errorCategory !== "All" ? errorCategory : "Out of Bounds / Indexing";
      const targetLang = language || "Python";

      const generated = generateCustomQuizQuestion(targetCat, targetLang, userId);
      await db.insert(quizAttempts).values(generated);

      return NextResponse.json({ quiz: generated, message: "New Weak Spot quiz challenge generated!" }, { status: 201 });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Error processing quiz request:", error);
    return NextResponse.json({ error: "Failed to process quiz request" }, { status: 500 });
  }
}

function generateCustomQuizQuestion(category: string, language: string, userId: string) {
  const id = `quiz_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

  if (category.includes("Out of Bounds") || category.includes("Index")) {
    if (language === "Java") {
      return {
        id,
        userId,
        errorCategory: category,
        language,
        question: "In Java, what is the safest loop condition when iterating from index 0 through an array `numbers`?",
        options: [
          "for (int i = 0; i <= numbers.length; i++)",
          "for (int i = 0; i < numbers.length; i++)",
          "for (int i = 1; i <= numbers.length; i++)",
          "for (int i = 0; i != numbers.length + 1; i++)"
        ],
        correctAnswerIndex: 1,
        userAnswerIndex: null,
        isCorrect: null,
        explanation: "Always use `< numbers.length` (strictly less than) because index positions start at 0 and end at length-1!",
      };
    }
    return {
      id,
      userId,
      errorCategory: category,
      language: "Python",
      question: "How can you grab the very last item of a Python list `data` without knowing its length or causing an IndexError?",
      options: [
        "data[len(data)]",
        "data[-1]",
        "data.last()",
        "data[end]"
      ],
      correctAnswerIndex: 1,
      userAnswerIndex: null,
      isCorrect: null,
      explanation: "Python's negative indexing allows `data[-1]` to automatically retrieve the last element safely!",
    };
  }

  if (category.includes("Null") || category.includes("Undefined") || category.includes("None")) {
    if (language === "JavaScript") {
      return {
        id,
        userId,
        errorCategory: category,
        language,
        question: "In JavaScript, what syntax prevents a TypeError when accessing a nested property `user.profile.bio` if `profile` might be undefined?",
        options: [
          "user->profile->bio",
          "user?.profile?.bio",
          "user.profile!.bio",
          "user && user.profile.bio ? user : null"
        ],
        correctAnswerIndex: 1,
        userAnswerIndex: null,
        isCorrect: null,
        explanation: "Optional chaining (`?.`) short-circuits and returns undefined instead of throwing a TypeError crash if an intermediate property is missing!",
      };
    }
    return {
      id,
      userId,
      errorCategory: category,
      language: "Python",
      question: "Why does running `my_list = my_list.sort()` cause an AttributeError when you try to use `my_list` afterwards?",
      options: [
        "Because sort() only works on tuples",
        "Because list.sort() modifies the list in-place and returns None, making my_list equal to None",
        "Because the list must be emptied first",
        "Because Python requires calling sorted(my_list) twice"
      ],
      correctAnswerIndex: 1,
      userAnswerIndex: null,
      isCorrect: null,
      explanation: "In Python, in-place methods like `.sort()`, `.append()`, and `.reverse()` return None! Call them on their own line without reassigning.",
    };
  }

  if (category.includes("Syntax") || category.includes("Assignment")) {
    return {
      id,
      userId,
      errorCategory: category,
      language: "JavaScript",
      question: "What is the difference between `=` and `===` in JavaScript?",
      options: [
        "`=` is for comparison, `===` is for assignment",
        "`=` assigns a value to a variable, while `===` checks if two values are strictly equal in type and value",
        "There is no difference, both can be used interchangeably in if statements",
        "`===` is only used for strings, `=` is for numbers"
      ],
      correctAnswerIndex: 1,
      userAnswerIndex: null,
      isCorrect: null,
      explanation: "Never use a single `=` inside an if condition! Single `=` assigns a value, while triple `===` asks if two values are equal.",
    };
  }

  if (category.includes("Scope") || category.includes("Naming")) {
    return {
      id,
      userId,
      errorCategory: category,
      language: "Python",
      question: "In Python, what is the recommended beginner practice for modifying a number inside a function that was created outside?",
      options: [
        "Use the `global` keyword everywhere",
        "Pass the number into the function as a parameter and return the updated result",
        "Use a global dictionary",
        "Declare all variables as environment variables"
      ],
      correctAnswerIndex: 1,
      userAnswerIndex: null,
      isCorrect: null,
      explanation: "Functions should be modular and self-contained! Passing inputs as arguments and returning new outputs prevents UnboundLocalError and messy global state.",
    };
  }

  if (category.includes("Memory") || category.includes("Pointer")) {
    return {
      id,
      userId,
      errorCategory: category,
      language: "C++",
      question: "In C++, why should you use `vector::push_back(val)` instead of `vector[0] = val` when adding to an empty vector?",
      options: [
        "Because [] syntax is illegal in C++",
        "Because even if you called reserve(), the vector's size is still 0, so accessing index 0 causes a Segmentation Fault or undefined behavior",
        "Because push_back() sorts the items automatically",
        "Because [] can only be used with standard C arrays"
      ],
      correctAnswerIndex: 1,
      userAnswerIndex: null,
      isCorrect: null,
      explanation: "reserve() only allocates raw warehouse capacity; push_back() actually creates elements and increases the valid size of the vector!",
    };
  }

  // Default Logic Bug
  return {
    id,
    userId,
    errorCategory: category,
    language: "JavaScript",
    question: "Why should you avoid using `async/await` inside `array.forEach()`?",
    options: [
      "Because forEach() is synchronous and will not wait for async callback promises to finish before executing the next line of code",
      "Because async/await is deprecated in modern JavaScript",
      "Because forEach() only works on numbers",
      "Because it causes an out of memory error in Node.js"
    ],
    correctAnswerIndex: 0,
    userAnswerIndex: null,
    isCorrect: null,
    explanation: "forEach() fires off callbacks synchronously! Use `for...of` for sequential async tasks or `Promise.all(arr.map(...))` for parallel async tasks.",
  };
}
