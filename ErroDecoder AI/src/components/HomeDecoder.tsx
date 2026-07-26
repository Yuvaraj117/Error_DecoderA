"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Terminal,
  Code2,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  Copy,
  Check,
  Bookmark,
  BookmarkCheck,
  ArrowRight,
  HelpCircle,
  BookOpen,
  Send,
  RotateCcw,
  RefreshCw,
} from "lucide-react";

interface HomeDecoderProps {
  currentUser: any;
  onErrorDecoded: (newErrorRecord: any) => void;
  onNavigateToHistory: () => void;
  onNavigateToWeakSpots: () => void;
}

export const HomeDecoder: React.FC<HomeDecoderProps> = ({
  currentUser,
  onErrorDecoded,
  onNavigateToHistory,
  onNavigateToWeakSpots,
}) => {
  const [language, setLanguage] = useState<string>(currentUser?.preferredLanguage || "Python");
  const [codeSnippet, setCodeSnippet] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [userNotes, setUserNotes] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingStep, setLoadingStep] = useState<string>("");
  const [decodedResult, setDecodedResult] = useState<any | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [statusUpdating, setStatusUpdating] = useState<boolean>(false);

  const sampleErrors: Record<string, { title: string; code: string; error: string }[]> = {
    Python: [
      {
        title: "IndexError (List Out of Bounds)",
        code: `scores = [85, 90, 78, 92]\n# Trying to grab the 5th score\nprint("Last score:", scores[4])`,
        error: `Traceback (most recent call last):\n  File "main.py", line 3, in <module>\n    print("Last score:", scores[4])\nIndexError: list index out of range`,
      },
      {
        title: "TypeError (String + Integer)",
        code: `age = 20\nprint("You will be " + (age + 5) + " years old next year.")`,
        error: `TypeError: can only concatenate str (not "int") to str`,
      },
      {
        title: "UnboundLocalError (Scope)",
        code: `counter = 0\n\ndef increment():\n    counter = counter + 1\n    print(counter)\n\nincrement()`,
        error: `UnboundLocalError: local variable 'counter' referenced before assignment`,
      },
    ],
    Java: [
      {
        title: "NullPointerException (String Comparison)",
        code: `public void checkStatus(String status) {\n  if (status.equals("ACTIVE")) {\n    System.out.println("User is active!");\n  }\n}`,
        error: `Exception in thread "main" java.lang.NullPointerException: Cannot invoke "String.equals(Object)" because "status" is null\n	at UserService.checkStatus(UserService.java:2)`,
      },
      {
        title: "ArrayIndexOutOfBoundsException",
        code: `int[] numbers = {10, 20, 30, 40, 50};\nfor (int i = 0; i <= numbers.length; i++) {\n  System.out.println(numbers[i]);\n}`,
        error: `Exception in thread "main" java.lang.ArrayIndexOutOfBoundsException: Index 5 out of bounds for length 5\n	at Main.main(Main.java:3)`,
      },
    ],
    JavaScript: [
      {
        title: "TypeError (undefined property)",
        code: `async function loadUsers() {\n  const res = await fetch('/api/users');\n  const data = await res.json();\n  // data is an object like { users: [] }, not array directly\n  const names = data.map(u => u.name);\n  console.log(names);\n}`,
        error: `TypeError: Cannot read properties of undefined (reading 'map')\n    at loadUsers (script.js:5:22)`,
      },
      {
        title: "SyntaxError / Logic (= vs ===)",
        code: `let userRole = 'guest';\nif (userRole = 'admin') {\n  console.log("Welcome Admin!");\n}`,
        error: `Uncaught ReferenceError / Logic Bug: Assigning instead of comparing in condition`,
      },
      {
        title: "Async forEach Promise Bug",
        code: `const ids = [1, 2, 3];\nconst users = [];\nids.forEach(async (id) => {\n  const res = await fetch(\`/api/users/\${id}\`);\n  users.push(await res.json());\n});\nconsole.log("Loaded:", users.length); // Prints 0!`,
        error: `Logic Bug: console.log executes before async forEach callbacks finish (Loaded: 0)`,
      },
    ],
    "C++": [
      {
        title: "Segmentation Fault (vector reserve vs resize)",
        code: `#include <iostream>\n#include <vector>\n\nint main() {\n  std::vector<int> numbers;\n  numbers.reserve(10); // Reserves capacity, but size is still 0!\n  numbers[0] = 42;\n  std::cout << numbers[0] << std::endl;\n  return 0;\n}`,
        error: `Segmentation fault (core dumped)`,
      },
      {
        title: "Unsigned Underflow Infinite Loop",
        code: `#include <iostream>\n\nint main() {\n  for (unsigned int i = 5; i >= 0; --i) {\n    std::cout << i << " ";\n  }\n  return 0;\n}`,
        error: `Program hung / Timed out (Infinite loop printing 5 4 3 2 1 0 4294967295 4294967294...)`,
      },
    ],
    C: [
      {
        title: "Stack Smashing / Buffer Overflow in scanf",
        code: `#include <stdio.h>\n\nint main() {\n  char name[10];\n  printf("Enter your name: ");\n  scanf("%s", name);\n  printf("Hello, %s!\\n", name);\n  return 0;\n}`,
        error: `*** stack smashing detected ***: terminated\nAborted (core dumped)`,
      },
    ],
  };

  const languages = ["Python", "Java", "C", "C++", "JavaScript"];

  const handleApplySample = (sample: { title: string; code: string; error: string }) => {
    setCodeSnippet(sample.code);
    setErrorMessage(sample.error);
    setDecodedResult(null);
  };

  const handleDecode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!errorMessage.trim()) return;

    setLoading(true);
    setDecodedResult(null);

    // Realistic multi-stage AI analysis animation
    setLoadingStep("Reading compiler traceback & identifying error type...");
    await new Promise((r) => setTimeout(r, 600));
    setLoadingStep(`Analyzing ${language} syntax patterns & variable scope...`);
    await new Promise((r) => setTimeout(r, 600));
    setLoadingStep("Formulating beginner-friendly explanation & step-by-step fix...");
    await new Promise((r) => setTimeout(r, 500));

    try {
      const res = await fetch("/api/errors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          language,
          codeSnippet,
          errorMessage,
          userNotes,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to decode");

      setDecodedResult(data.errorRecord);
      onErrorDecoded(data.errorRecord);
    } catch (err) {
      console.error("Decoding failed:", err);
    } finally {
      setLoading(false);
      setLoadingStep("");
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleUpdateStatus = async (newStatus: string) => {
    if (!decodedResult) return;
    setStatusUpdating(true);
    try {
      const res = await fetch(`/api/errors/${decodedResult.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (res.ok) {
        setDecodedResult(data.errorRecord);
        onErrorDecoded(data.errorRecord);
      }
    } catch (err) {
      console.error("Status update error:", err);
    } finally {
      setStatusUpdating(false);
    }
  };

  const handleToggleBookmark = async () => {
    if (!decodedResult) return;
    try {
      const newBookmarked = !decodedResult.isBookmarked;
      const res = await fetch(`/api/errors/${decodedResult.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isBookmarked: newBookmarked }),
      });
      const data = await res.json();
      if (res.ok) {
        setDecodedResult(data.errorRecord);
        onErrorDecoded(data.errorRecord);
      }
    } catch (err) {
      console.error("Bookmark toggle error:", err);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300 pb-12">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950/80 via-slate-900 to-purple-950/80 p-6 md:p-8 border border-indigo-500/25 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/15 border border-indigo-500/30 px-3 py-1 text-xs font-semibold text-indigo-300">
              <Sparkles className="h-3.5 w-3.5 text-indigo-400 animate-spin" style={{ animationDuration: "6s" }} />
              <span>AI Coding Assistant for {currentUser?.name?.split(" ")[0] || "Beginners"}</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-tight">
              What error is confusing you today?
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Paste your broken code and error message below. Our AI explains exactly{" "}
              <span className="text-indigo-300 font-semibold">what went wrong</span>, what{" "}
              <span className="text-purple-300 font-semibold">thinking mistake</span> caused it, and gives you plain English step-by-step fix instructions!
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              onClick={onNavigateToHistory}
              className="flex items-center gap-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 px-4 py-2.5 text-xs font-semibold text-white transition-all shadow-sm"
            >
              <Terminal className="h-4 w-4 text-indigo-400" />
              <span>View History Log</span>
            </button>
            <button
              onClick={onNavigateToWeakSpots}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-indigo-500/20 transition-all"
            >
              <span>Practice Weak Spots</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Input Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Input Form (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 shadow-xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Code2 className="h-5 w-5 text-indigo-400" />
                <span>1. Select Language & Try Sample</span>
              </h2>
              <button
                onClick={() => {
                  setCodeSnippet("");
                  setErrorMessage("");
                  setDecodedResult(null);
                }}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-950/60 hover:bg-slate-800 transition-colors"
                title="Clear inputs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>

            {/* Language Selection Buttons */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
                Programming Language
              </label>
              <div className="flex flex-wrap gap-2">
                {languages.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => {
                      setLanguage(lang);
                      setDecodedResult(null);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                      language === lang
                        ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md shadow-indigo-500/25 scale-105 border border-indigo-500/40"
                        : "bg-slate-950 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800/80"
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            {/* 1-Click Sample Mistakes for Beginners */}
            {sampleErrors[language] && (
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                    <span>Try a Real {language} Sample Error:</span>
                  </span>
                  <span className="text-[11px] text-slate-500">Click to autofill</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {sampleErrors[language].map((sample, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleApplySample(sample)}
                      className="group flex items-center justify-between p-2.5 rounded-xl bg-slate-900/90 hover:bg-indigo-950/40 border border-slate-800 hover:border-indigo-500/40 text-left transition-all"
                    >
                      <span className="text-xs font-medium text-slate-300 group-hover:text-indigo-200 truncate">
                        {sample.title}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-600 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all shrink-0 ml-1" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Form Fields */}
            <form onSubmit={handleDecode} className="space-y-5">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <span>2. Paste Your Code Snippet</span>
                    <span className="text-[10px] text-slate-500 font-normal">(The code you ran)</span>
                  </label>
                </div>
                <textarea
                  rows={4}
                  value={codeSnippet}
                  onChange={(e) => setCodeSnippet(e.target.value)}
                  placeholder={`// Paste your ${language} code here...\ne.g., scores = [85, 90, 78, 92]\nprint(scores[4])`}
                  className="w-full rounded-2xl bg-slate-950 border border-slate-800 p-4 text-xs md:text-sm font-mono text-indigo-100 placeholder-slate-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-colors leading-relaxed resize-y"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-red-400 flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>3. Paste Error Message / Traceback</span>
                    <span className="text-[10px] text-red-400/80 font-normal">*Required</span>
                  </label>
                </div>
                <textarea
                  rows={4}
                  required
                  value={errorMessage}
                  onChange={(e) => setErrorMessage(e.target.value)}
                  placeholder={`// Paste the exact error from your console or terminal...\ne.g., IndexError: list index out of range\nor TypeError: Cannot read properties of undefined`}
                  className="w-full rounded-2xl bg-slate-950 border border-red-500/30 p-4 text-xs md:text-sm font-mono text-red-200 placeholder-slate-600 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 transition-colors leading-relaxed resize-y shadow-inner"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Personal Note or Question <span className="text-slate-600 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={userNotes}
                  onChange={(e) => setUserNotes(e.target.value)}
                  placeholder="e.g., I keep making this typo during loops! Need to review for midterm."
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-xs text-white placeholder-slate-600 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !errorMessage.trim()}
                className="w-full group flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 px-6 py-4 text-sm font-bold text-white shadow-xl shadow-indigo-500/25 hover:from-indigo-500 hover:to-purple-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-[0.99]"
              >
                {loading ? (
                  <div className="flex items-center gap-3">
                    <RefreshCw className="h-5 w-5 animate-spin text-white" />
                    <span>Decoding Error with AI...</span>
                  </div>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5 text-amber-300 group-hover:scale-110 transition-transform" />
                    <span>Decode Error in Plain English</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Decoded Result Panel (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {loading && (
            <div className="rounded-3xl bg-slate-900 border border-indigo-500/40 p-8 text-center space-y-6 shadow-2xl shadow-indigo-500/10 animate-pulse">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                <Sparkles className="h-8 w-8 animate-spin" style={{ animationDuration: "3s" }} />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-bold text-white">AI Decoder is Analyzing...</h3>
                <p className="text-xs text-indigo-300 font-mono animate-bounce">{loadingStep}</p>
              </div>
              <div className="space-y-2 pt-4">
                <div className="h-3 w-3/4 bg-slate-800 rounded-full mx-auto" />
                <div className="h-3 w-5/6 bg-slate-800 rounded-full mx-auto" />
                <div className="h-3 w-2/3 bg-slate-800 rounded-full mx-auto" />
              </div>
            </div>
          )}

          {!loading && !decodedResult && (
            <div className="rounded-3xl bg-slate-900/60 border border-dashed border-slate-800 p-8 text-center space-y-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-800/80 text-slate-500">
                <HelpCircle className="h-8 w-8" />
              </div>
              <div className="space-y-1.5 max-w-sm mx-auto">
                <h3 className="text-base font-bold text-slate-300">Ready for Plain English Answers?</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Select a language on the left or click a sample error button to see how AI breaks down confusing compiler errors into beginner-friendly steps.
                </p>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => handleApplySample(sampleErrors["Python"][0])}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 px-4 py-2 rounded-xl transition-colors"
                >
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  <span>Try Sample Python IndexError</span>
                </button>
              </div>
            </div>
          )}

          {/* Render Decoded AI Explanation Card */}
          {!loading && decodedResult && (
            <div className="rounded-3xl bg-slate-900 border border-indigo-500/30 p-6 shadow-2xl shadow-indigo-500/10 space-y-6 animate-in zoom-in-95 duration-200">
              {/* Card Header & Status */}
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-800">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-500/30">
                      {decodedResult.language} • {decodedResult.errorCategory}
                    </span>
                    <button
                      onClick={handleToggleBookmark}
                      className={`p-1.5 rounded-lg transition-colors ${
                        decodedResult.isBookmarked
                          ? "text-amber-400 bg-amber-400/10 border border-amber-400/30"
                          : "text-slate-500 hover:text-slate-300 hover:bg-slate-800"
                      }`}
                      title={decodedResult.isBookmarked ? "Bookmarked for review" : "Bookmark for review"}
                    >
                      {decodedResult.isBookmarked ? (
                        <BookmarkCheck className="h-4 w-4 fill-current" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  <h3 className="text-base font-bold text-white leading-snug break-words">
                    {decodedResult.title}
                  </h3>
                </div>

                {/* Status Switcher */}
                <div className="shrink-0">
                  <select
                    value={decodedResult.status}
                    disabled={statusUpdating}
                    onChange={(e) => handleUpdateStatus(e.target.value)}
                    className={`text-xs font-bold rounded-xl px-2.5 py-1.5 border focus:outline-none transition-all cursor-pointer ${
                      decodedResult.status === "Resolved / Mastered"
                        ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                        : decodedResult.status === "Reviewed"
                        ? "bg-blue-500/15 text-blue-400 border-blue-500/30"
                        : "bg-amber-500/15 text-amber-400 border-amber-500/30"
                    }`}
                  >
                    <option value="Need Practice">⏳ Need Practice</option>
                    <option value="Reviewed">📖 Reviewed</option>
                    <option value="Resolved / Mastered">✅ Resolved / Mastered</option>
                  </select>
                </div>
              </div>

              {/* SECTION 1: What Went Wrong */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-red-400 uppercase tracking-wider">
                  <div className="p-1 rounded bg-red-500/15 text-red-400">
                    <AlertTriangle className="h-3.5 w-3.5" />
                  </div>
                  <span>What Went Wrong (In Plain English)</span>
                </div>
                <p className="text-xs md:text-sm text-slate-200 leading-relaxed bg-slate-950/70 p-3.5 rounded-2xl border border-red-500/20">
                  {decodedResult.whatWentWrong}
                </p>
              </div>

              {/* SECTION 2: What Thinking Mistake Caused It */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-purple-400 uppercase tracking-wider">
                  <div className="p-1 rounded bg-purple-500/15 text-purple-400">
                    <BookOpen className="h-3.5 w-3.5" />
                  </div>
                  <span>Thinking Mistake (Mental Model)</span>
                </div>
                <div className="bg-gradient-to-br from-purple-950/40 via-slate-950/70 to-slate-950 p-3.5 rounded-2xl border border-purple-500/20">
                  <p className="text-xs md:text-sm text-purple-200/90 leading-relaxed font-medium">
                    "{decodedResult.thinkingMistake}"
                  </p>
                </div>
              </div>

              {/* SECTION 3: How To Fix It */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  <div className="p-1 rounded bg-emerald-500/15 text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  </div>
                  <span>How To Fix It (Step-by-Step)</span>
                </div>
                <div className="bg-slate-950/70 p-4 rounded-2xl border border-emerald-500/20 space-y-2 text-xs md:text-sm text-slate-300">
                  {decodedResult.howToFix.split("\n").map((step: string, idx: number) => (
                    <div key={idx} className="flex items-start gap-2">
                      <span className="font-bold text-emerald-400 shrink-0">{idx + 1}.</span>
                      <span className="leading-relaxed">{step.replace(/^[0-9]+\.\s*/, "")}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* SECTION 4: Corrected Code Snippet */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-300 uppercase tracking-wider">
                    <div className="p-1 rounded bg-indigo-500/15 text-indigo-400">
                      <Code2 className="h-3.5 w-3.5" />
                    </div>
                    <span>Corrected Code Snippet</span>
                  </div>
                  <button
                    onClick={() => handleCopyCode(decodedResult.correctedCode)}
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-700 transition-all"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Fix</span>
                      </>
                    )}
                  </button>
                </div>
                <div className="relative overflow-hidden rounded-2xl bg-slate-950 border border-slate-800 p-4 font-mono text-xs md:text-sm text-indigo-100 overflow-x-auto shadow-inner">
                  <pre className="whitespace-pre-wrap leading-relaxed">{decodedResult.correctedCode}</pre>
                </div>
              </div>

              {/* SECTION 5: Beginner Pro-Tip Box */}
              <div className="rounded-2xl bg-gradient-to-r from-amber-500/15 via-indigo-500/15 to-purple-500/15 p-4 border border-amber-500/30 flex items-start gap-3">
                <div className="p-2 rounded-xl bg-amber-400/20 text-amber-400 shrink-0 mt-0.5">
                  <Lightbulb className="h-5 w-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                    Beginner Pro-Tip
                  </h4>
                  <p className="text-xs text-slate-200 leading-relaxed font-medium">
                    {decodedResult.proTip}
                  </p>
                </div>
              </div>

              {/* Action Buttons Footer */}
              <div className="pt-2 flex items-center justify-between gap-3 border-t border-slate-800/80">
                <span className="text-[11px] text-slate-400 flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" /> Saved to personal history
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleUpdateStatus("Resolved / Mastered")}
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 px-3.5 py-2 text-xs font-bold text-emerald-300 transition-all"
                  >
                    <Check className="h-4 w-4" />
                    <span>Mark Mastered</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
