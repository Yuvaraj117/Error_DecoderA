"use client";

import React, { useState, useEffect } from "react";
import {
  TrendingUp,
  AlertTriangle,
  Award,
  BookOpen,
  Sparkles,
  HelpCircle,
  CheckCircle2,
  XCircle,
  RefreshCw,
  BarChart3,
  PieChart,
  Calendar,
  Zap,
  ArrowRight,
} from "lucide-react";

interface WeakSpotsViewProps {
  currentUser: any;
}

export const WeakSpotsView: React.FC<WeakSpotsViewProps> = ({ currentUser }) => {
  const [analytics, setAnalytics] = useState<any | null>(null);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [quizLoading, setQuizLoading] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const fetchAnalyticsAndQuizzes = async () => {
    setLoading(true);
    try {
      const [resAnalytics, resQuizzes] = await Promise.all([
        fetch(`/api/analytics?userId=${currentUser.id}`),
        fetch(`/api/quizzes?userId=${currentUser.id}&category=${selectedCategory}`),
      ]);

      const dataA = await resAnalytics.json();
      const dataQ = await resQuizzes.json();

      if (resAnalytics.ok) setAnalytics(dataA);
      if (resQuizzes.ok) setQuizzes(dataQ.quizzes || []);
    } catch (err) {
      console.error("Failed to load analytics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser?.id) {
      fetchAnalyticsAndQuizzes();
    }
  }, [currentUser?.id, selectedCategory]);

  const handleAnswerQuiz = async (quizId: string, optionIdx: number) => {
    try {
      const res = await fetch("/api/quizzes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "attempt",
          quizId,
          userAnswerIndex: optionIdx,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setQuizzes((prev) =>
          prev.map((q) => (q.id === quizId ? { ...q, userAnswerIndex: optionIdx, isCorrect: data.isCorrect } : q))
        );
        // Refresh analytics scores in background
        fetch(`/api/analytics?userId=${currentUser.id}`)
          .then((r) => r.json())
          .then((d) => setAnalytics(d));
      }
    } catch (err) {
      console.error("Quiz answer failed:", err);
    }
  };

  const handleGenerateQuiz = async (categoryToPractice?: string) => {
    setQuizLoading(true);
    try {
      const targetCat = categoryToPractice || (analytics?.topWeakSpot?.category !== "None yet" ? analytics?.topWeakSpot?.category : "Out of Bounds / Indexing");
      const res = await fetch("/api/quizzes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate",
          userId: currentUser.id,
          errorCategory: targetCat,
          language: currentUser.preferredLanguage || "Python",
        }),
      });
      const data = await res.json();
      if (res.ok && data.quiz) {
        setQuizzes((prev) => [data.quiz, ...prev]);
        setSelectedCategory("All");
      }
    } catch (err) {
      console.error("Generate quiz failed:", err);
    } finally {
      setQuizLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 rounded-3xl bg-slate-900 border border-slate-800" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-2xl bg-slate-900 border border-slate-800" />
          ))}
        </div>
        <div className="h-80 rounded-3xl bg-slate-900 border border-slate-800" />
      </div>
    );
  }

  const summary = analytics?.summary || {
    totalErrors: 0,
    resolvedCount: 0,
    needPracticeCount: 0,
    masteryScore: 0,
    quizAccuracy: 0,
  };

  const categories = analytics?.categoryBreakdown || [];
  const languages = analytics?.languageBreakdown || [];
  const days = analytics?.daysBreakdown || [];
  const topWeakSpot = analytics?.topWeakSpot || { category: "None yet", count: 0, percentage: 0 };

  const maxCatCount = Math.max(...categories.map((c: any) => c.count), 1);
  const maxDayCount = Math.max(...days.map((d: any) => d.count), 1);

  return (
    <div className="space-y-8 animate-in fade-in duration-300 pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/80 p-6 rounded-3xl border border-slate-800 shadow-lg">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-purple-500/15 text-purple-400">
              <TrendingUp className="h-5 w-5" />
            </div>
            <h1 className="text-xl md:text-2xl font-extrabold text-white">
              Weak Spot Tracker & Analytics
            </h1>
          </div>
          <p className="text-xs md:text-sm text-slate-400">
            Identify which mistake types you repeat most and conquer them with AI-generated micro-quizzes!
          </p>
        </div>

        <button
          onClick={() => handleGenerateQuiz()}
          disabled={quizLoading}
          className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-purple-500/20 transition-all disabled:opacity-50"
        >
          {quizLoading ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              <span>Generating Quiz...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 text-amber-300" />
              <span>Generate Practice Challenge</span>
            </>
          )}
        </button>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-2 shadow-md">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Mastery Score</span>
            <Award className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">{summary.masteryScore}%</span>
            <span className="text-xs text-emerald-400 font-semibold">Overall Progress</span>
          </div>
          <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full transition-all duration-500" style={{ width: `${summary.masteryScore}%` }} />
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-2 shadow-md">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">#1 Repeat Weak Spot</span>
            <AlertTriangle className="h-4 w-4 text-amber-400" />
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-lg font-bold text-amber-300 truncate mr-2" title={topWeakSpot.category}>
              {topWeakSpot.category}
            </span>
            <span className="text-xs font-bold text-slate-400 shrink-0">{topWeakSpot.count} times</span>
          </div>
          <p className="text-[11px] text-slate-400 truncate">
            {topWeakSpot.percentage}% of all your logged errors
          </p>
        </div>

        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-2 shadow-md">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Errors Analyzed</span>
            <BarChart3 className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">{summary.totalErrors}</span>
            <span className="text-xs text-indigo-400 font-semibold">Total decoded</span>
          </div>
          <p className="text-[11px] text-slate-400">
            {summary.resolvedCount} mastered • {summary.needPracticeCount} need practice
          </p>
        </div>

        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-2 shadow-md">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Quiz Accuracy</span>
            <Zap className="h-4 w-4 text-purple-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white">{summary.quizAccuracy}%</span>
            <span className="text-xs text-purple-400 font-semibold">Correct answers</span>
          </div>
          <p className="text-[11px] text-slate-400">
            {summary.totalQuizzesAttempted || 0} practice quizzes attempted
          </p>
        </div>
      </div>

      {/* AI Personalized Diagnosis Banner */}
      {analytics?.aiDiagnosis && (
        <div className="rounded-3xl bg-gradient-to-r from-purple-950/60 via-slate-900 to-indigo-950/60 p-6 border border-purple-500/30 shadow-xl flex items-start gap-4">
          <div className="p-3 rounded-2xl bg-purple-500/20 text-purple-300 shrink-0">
            <Sparkles className="h-6 w-6" />
          </div>
          <div className="space-y-2 text-xs md:text-sm text-slate-200 leading-relaxed min-w-0">
            <h3 className="font-bold text-white uppercase tracking-wider text-xs text-purple-300">
              AI Pattern Analysis & Diagnosis
            </h3>
            <p className="whitespace-pre-wrap">{analytics.aiDiagnosis}</p>
          </div>
        </div>
      )}

      {/* VISUAL CHARTS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Chart 1: Repeated Mistake Categories (8 Cols) */}
        <div className="lg:col-span-8 rounded-3xl bg-slate-900/90 border border-slate-800 p-6 space-y-6 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="space-y-0.5">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-indigo-400" />
                <span>Repeated Mistake Categories</span>
              </h2>
              <p className="text-xs text-slate-400">
                Visual breakdown of the mental model errors you trigger most frequently
              </p>
            </div>
            <span className="text-xs font-medium text-slate-500">100% Relative Scale</span>
          </div>

          <div className="space-y-4">
            {categories.map((cat: any, idx: number) => {
              const widthPct = Math.max(Math.round((cat.count / maxCatCount) * 100), 6);
              const isTop = idx === 0 && cat.count > 0;

              return (
                <div key={cat.category} className="space-y-1.5 group">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-200 flex items-center gap-2 group-hover:text-indigo-300 transition-colors">
                      {isTop && (
                        <span className="px-1.5 py-0.5 text-[9px] rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          #1 WEAK SPOT
                        </span>
                      )}
                      <span>{cat.category}</span>
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-slate-400 font-medium">
                        {cat.count} {cat.count === 1 ? "error" : "errors"} ({cat.percentage}%)
                      </span>
                      <button
                        onClick={() => handleGenerateQuiz(cat.category)}
                        className="text-[10px] font-bold text-purple-400 hover:text-purple-300 bg-purple-500/10 hover:bg-purple-500/20 px-2 py-0.5 rounded border border-purple-500/20 transition-all opacity-80 group-hover:opacity-100"
                        title="Generate practice quiz for this category"
                      >
                        Practice This →
                      </button>
                    </div>
                  </div>

                  {/* Animated Progress Bar */}
                  <div className="w-full bg-slate-950 rounded-xl h-4 p-0.5 border border-slate-800/80 overflow-hidden flex items-center">
                    <div
                      className={`h-full rounded-lg transition-all duration-700 ${
                        isTop
                          ? "bg-gradient-to-r from-amber-500 to-orange-500 shadow-md shadow-amber-500/20"
                          : idx === 1
                          ? "bg-gradient-to-r from-purple-500 to-indigo-500"
                          : "bg-gradient-to-r from-indigo-600 to-blue-500"
                      }`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>

                  <p className="text-[11px] text-slate-500 truncate pl-1">
                    <span className="font-semibold text-slate-400">Root pattern:</span> {cat.thinkingMistakeSummary}
                  </p>
                </div>
              );
            })}
            {categories.length === 0 && (
              <div className="py-8 text-center text-slate-500 text-xs">
                No error categories recorded yet.
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Language Breakdown & Daily Activity (4 Cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Chart 2: Language Distribution Card */}
          <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 space-y-4 shadow-xl">
            <h2 className="text-base font-bold text-white flex items-center gap-2 pb-3 border-b border-slate-800">
              <PieChart className="h-5 w-5 text-purple-400" />
              <span>Language Distribution</span>
            </h2>
            <div className="space-y-3">
              {languages.map((l: any) => (
                <div key={l.language} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-300">{l.language}</span>
                    <span className="text-purple-400">{l.count} ({l.percentage}%)</span>
                  </div>
                  <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden">
                    <div className="bg-purple-500 h-full rounded-full transition-all duration-500" style={{ width: `${l.percentage}%` }} />
                  </div>
                </div>
              ))}
              {languages.length === 0 && (
                <div className="py-4 text-center text-slate-500 text-xs">No data yet.</div>
              )}
            </div>
          </div>

          {/* Chart 3: Last 7 Days Trend */}
          <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Calendar className="h-5 w-5 text-emerald-400" />
                <span>7-Day Activity Trend</span>
              </h2>
            </div>
            <div className="grid grid-cols-7 gap-1.5 items-end h-28 pt-2">
              {days.map((d: any, idx: number) => {
                const heightPct = Math.max(Math.round((d.count / maxDayCount) * 100), 12);
                const isToday = idx === days.length - 1;
                return (
                  <div key={d.dateLabel} className="flex flex-col items-center gap-1.5 h-full justify-end group">
                    <span className="text-[10px] font-bold text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      {d.count}
                    </span>
                    <div className="w-full bg-slate-950 rounded-lg h-20 p-0.5 flex items-end">
                      <div
                        className={`w-full rounded-md transition-all duration-500 ${
                          isToday
                            ? "bg-gradient-to-t from-emerald-600 to-teal-400"
                            : "bg-slate-800 group-hover:bg-indigo-500/80"
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className={`text-[10px] font-semibold truncate ${isToday ? "text-emerald-400 font-bold" : "text-slate-500"}`}>
                      {d.dayName}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* PRACTICE MODE / WEAK SPOT QUIZZES */}
      <div className="rounded-3xl bg-slate-900/90 border border-purple-500/30 p-6 md:p-8 space-y-6 shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/30">
                Practice Mode
              </span>
              <h2 className="text-lg md:text-xl font-bold text-white flex items-center gap-2">
                Weak Spot Quiz Challenges
              </h2>
            </div>
            <p className="text-xs text-slate-400">
              Test your understanding of defensive coding to make sure you never repeat the same error twice!
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="text-xs font-semibold rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-white focus:border-purple-500 focus:outline-none"
            >
              <option value="All">Filter by Category: All</option>
              <option value="Out of Bounds / Indexing">Out of Bounds / Indexing</option>
              <option value="Null / Undefined Reference">Null / Undefined Reference</option>
              <option value="Type Mismatch">Type Mismatch</option>
              <option value="Syntax Error">Syntax Error</option>
              <option value="Variable Scope / Naming">Variable Scope / Naming</option>
              <option value="Memory / Pointer Issue">Memory / Pointer Issue</option>
            </select>
          </div>
        </div>

        {quizzes.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-950/60 border border-dashed border-slate-800 text-center space-y-3">
            <HelpCircle className="h-8 w-8 text-slate-500 mx-auto" />
            <p className="text-xs text-slate-400">No practice quizzes found for this category yet.</p>
            <button
              onClick={() => handleGenerateQuiz(selectedCategory !== "All" ? selectedCategory : undefined)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 text-xs font-bold text-white hover:bg-purple-500 shadow-md"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Generate Quiz Challenge Now</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {quizzes.map((q, idx) => {
              const hasAttempted = q.userAnswerIndex !== null && q.userAnswerIndex !== undefined;

              return (
                <div
                  key={q.id || idx}
                  className={`rounded-2xl p-5 border flex flex-col justify-between space-y-4 transition-all shadow-md ${
                    !hasAttempted
                      ? "bg-slate-950/80 border-slate-800 hover:border-purple-500/40"
                      : q.isCorrect
                      ? "bg-emerald-950/20 border-emerald-500/30"
                      : "bg-red-950/20 border-red-500/30"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="px-2 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-500/20">
                        {q.language} • {q.errorCategory}
                      </span>
                      {hasAttempted && (
                        <span
                          className={`flex items-center gap-1 font-extrabold ${
                            q.isCorrect ? "text-emerald-400" : "text-red-400"
                          }`}
                        >
                          {q.isCorrect ? (
                            <>
                              <CheckCircle2 className="h-4 w-4" /> Correct
                            </>
                          ) : (
                            <>
                              <XCircle className="h-4 w-4" /> Incorrect
                            </>
                          )}
                        </span>
                      )}
                    </div>

                    <p className="text-xs md:text-sm font-semibold text-white leading-relaxed">
                      {q.question}
                    </p>

                    <div className="space-y-2 pt-1">
                      {q.options.map((opt: string, optIdx: number) => {
                        const isSelected = q.userAnswerIndex === optIdx;
                        const isCorrectOpt = q.correctAnswerIndex === optIdx;

                        let btnStyle = "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800/80 hover:border-slate-700";
                        if (hasAttempted) {
                          if (isCorrectOpt) {
                            btnStyle = "bg-emerald-500/20 border-emerald-500/50 text-emerald-200 font-bold";
                          } else if (isSelected && !isCorrectOpt) {
                            btnStyle = "bg-red-500/20 border-red-500/50 text-red-300 line-through";
                          } else {
                            btnStyle = "bg-slate-950/40 border-slate-800/50 text-slate-500 opacity-60";
                          }
                        }

                        return (
                          <button
                            key={optIdx}
                            disabled={hasAttempted}
                            onClick={() => handleAnswerQuiz(q.id, optIdx)}
                            className={`w-full text-left p-3 rounded-xl text-xs border transition-all flex items-center justify-between gap-2 ${btnStyle}`}
                          >
                            <span className="leading-snug">{opt}</span>
                            {hasAttempted && isCorrectOpt && (
                              <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                            )}
                            {hasAttempted && isSelected && !isCorrectOpt && (
                              <XCircle className="h-4 w-4 text-red-400 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {hasAttempted && (
                    <div className="pt-3 border-t border-slate-800/80 text-xs text-slate-300 bg-slate-950/60 p-3 rounded-xl border-l-4 border-l-purple-500">
                      <span className="font-bold text-purple-300 mr-1.5">Why?</span>
                      <span>{q.explanation}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
