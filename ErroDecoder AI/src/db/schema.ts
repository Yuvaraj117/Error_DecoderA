import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  json,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("Student"),
  avatarUrl: text("avatar_url"),
  preferredLanguage: text("preferred_language").notNull().default("Python"),
  experienceLevel: text("experience_level").notNull().default("Absolute Beginner"),
  learningGoals: text("learning_goals").default("Master coding fundamentals"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const errors = pgTable("errors", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  language: text("language").notNull(), // 'Python', 'Java', 'C', 'C++', 'JavaScript'
  codeSnippet: text("code_snippet").notNull(),
  errorMessage: text("error_message").notNull(),
  errorCategory: text("error_category").notNull(), // e.g., 'Out of Bounds / Indexing', 'Null / Undefined Reference', 'Type Mismatch', 'Syntax Error', 'Variable Scope / Naming', 'Memory / Pointer Issue', 'Logic / Control Flow'
  whatWentWrong: text("what_went_wrong").notNull(),
  thinkingMistake: text("thinking_mistake").notNull(),
  howToFix: text("how_to_fix").notNull(),
  correctedCode: text("corrected_code").notNull(),
  proTip: text("pro_tip").notNull(),
  status: text("status").notNull().default("Need Practice"), // 'Need Practice', 'Reviewed', 'Resolved / Mastered'
  isBookmarked: boolean("is_bookmarked").notNull().default(false),
  userNotes: text("user_notes").default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const quizAttempts = pgTable("quiz_attempts", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  errorCategory: text("error_category").notNull(),
  language: text("language").notNull(),
  question: text("question").notNull(),
  options: json("options").$type<string[]>().notNull(),
  correctAnswerIndex: integer("correct_answer_index").notNull(),
  userAnswerIndex: integer("user_answer_index"),
  isCorrect: boolean("is_correct"),
  explanation: text("explanation").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type ErrorRecord = typeof errors.$inferSelect;
export type NewErrorRecord = typeof errors.$inferInsert;
export type QuizAttempt = typeof quizAttempts.$inferSelect;
export type NewQuizAttempt = typeof quizAttempts.$inferInsert;
