"use client";

import React, { useState, useEffect } from "react";
import {
  History,
  Search,
  Filter,
  Bookmark,
  BookmarkCheck,
  Trash2,
  ChevronDown,
  ChevronUp,
  Code2,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  Edit3,
  Save,
  RotateCcw,
  Sparkles,
  Calendar,
} from "lucide-react";

interface HistoryViewProps {
  currentUser: any;
  onNavigateToDecoder: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  currentUser,
  onNavigateToDecoder,
}) => {
  const [errorsList, setErrorsList] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterLang, setFilterLang] = useState<string>("All");
  const [filterCat, setFilterCat] = useState<string>("All");
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [filterBookmarked, setFilterBookmarked] = useState<boolean>(false);

  // Expanded card IDs
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  // Personal notes editing state
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState<string>("");

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ userId: currentUser.id });
      if (filterLang !== "All") params.append("language", filterLang);
      if (filterCat !== "All") params.append("category", filterCat);
      if (filterStatus !== "All") params.append("status", filterStatus);
      if (filterBookmarked) params.append("bookmarked", "true");
      if (searchQuery) params.append("search", searchQuery);

      const res = await fetch(`/api/errors?${params.toString()}`);
      const data = await res.json();
      if (res.ok) {
        setErrorsList(data.errors || []);
      }
    } catch (err) {
      console.error("Failed to fetch history:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser?.id) {
      fetchHistory();
    }
  }, [currentUser?.id, filterLang, filterCat, filterStatus, filterBookmarked, searchQuery]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    // Optimistic update
    setErrorsList((prev) =>
      prev.map((err) => (err.id === id ? { ...err, status: newStatus } : err))
    );
    try {
      await fetch(`/api/errors/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
    } catch (err) {
      console.error("Status update failed:", err);
      fetchHistory();
    }
  };

  const handleToggleBookmark = async (id: string, currentVal: boolean) => {
    // Optimistic update
    setErrorsList((prev) =>
      prev.map((err) => (err.id === id ? { ...err, isBookmarked: !currentVal } : err))
    );
    try {
      await fetch(`/api/errors/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isBookmarked: !currentVal }),
      });
    } catch (err) {
      console.error("Bookmark toggle failed:", err);
      fetchHistory();
    }
  };

  const handleSaveNote = async (id: string) => {
    setErrorsList((prev) =>
      prev.map((err) => (err.id === id ? { ...err, userNotes: noteText } : err))
    );
    setEditingNoteId(null);
    try {
      await fetch(`/api/errors/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userNotes: noteText }),
      });
    } catch (err) {
      console.error("Note save failed:", err);
      fetchHistory();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this error from your history?")) return;
    setErrorsList((prev) => prev.filter((err) => err.id !== id));
    try {
      await fetch(`/api/errors/${id}`, {
        method: "DELETE",
      });
    } catch (err) {
      console.error("Delete failed:", err);
      fetchHistory();
    }
  };

  const handleClearAllHistory = async () => {
    if (!confirm("Clear all your analyzed error history? This cannot be undone.")) return;
    try {
      await fetch("/api/errors/clear", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id }),
      });
      setErrorsList([]);
    } catch (err) {
      console.error("Clear all failed:", err);
    }
  };

  const categories = [
    "All",
    "Out of Bounds / Indexing",
    "Null / Undefined Reference",
    "Type Mismatch",
    "Syntax Error",
    "Variable Scope / Naming",
    "Memory / Pointer Issue",
    "Logic / Control Flow",
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/80 p-6 rounded-3xl border border-slate-800 shadow-lg">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-500/15 text-indigo-400">
              <History className="h-5 w-5" />
            </div>
            <h1 className="text-xl md:text-2xl font-extrabold text-white">
              Personal Error Log
            </h1>
          </div>
          <p className="text-xs md:text-sm text-slate-400">
            Review your past mistakes, personal notes, and progress toward mastery.
          </p>
        </div>

        <div className="flex items-center gap-2 sm:self-center">
          <span className="text-xs font-semibold text-slate-400 bg-slate-950 px-3 py-2 rounded-xl border border-slate-800">
            {errorsList.length} {errorsList.length === 1 ? "Error Logged" : "Errors Logged"}
          </span>
          {errorsList.length > 0 && (
            <button
              onClick={handleClearAllHistory}
              className="text-xs font-medium text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 px-3 py-2 rounded-xl transition-colors flex items-center gap-1.5"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Log</span>
            </button>
          )}
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-slate-900/90 p-4 rounded-2xl border border-slate-800 space-y-3 shadow-md">
        <div className="flex flex-col md:flex-row items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by keyword, title, error message, or your notes..."
              className="w-full rounded-xl bg-slate-950 border border-slate-800 pl-10 pr-4 py-2.5 text-xs md:text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {/* Bookmark Toggle */}
          <button
            onClick={() => setFilterBookmarked(!filterBookmarked)}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 w-full md:w-auto justify-center ${
              filterBookmarked
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm"
                : "bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800"
            }`}
          >
            <Bookmark className="h-4 w-4" />
            <span>Bookmarked Only</span>
          </button>
        </div>

        {/* Dropdown Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Language
            </label>
            <select
              value={filterLang}
              onChange={(e) => setFilterLang(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
            >
              <option value="All">All Languages</option>
              <option value="Python">Python</option>
              <option value="Java">Java</option>
              <option value="C">C</option>
              <option value="C++">C++</option>
              <option value="JavaScript">JavaScript</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Mistake Category
            </label>
            <select
              value={filterCat}
              onChange={(e) => setFilterCat(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
              Practice Status
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white focus:border-indigo-500 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Need Practice">⏳ Need Practice</option>
              <option value="Reviewed">📖 Reviewed</option>
              <option value="Resolved / Mastered">✅ Resolved / Mastered</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-28 rounded-2xl bg-slate-900/50 border border-slate-800/80 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && errorsList.length === 0 && (
        <div className="rounded-3xl bg-slate-900/60 border border-dashed border-slate-800 p-12 text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-800 text-slate-500">
            <History className="h-8 w-8" />
          </div>
          <div className="space-y-1 max-w-sm mx-auto">
            <h3 className="text-base font-bold text-slate-300">No matching errors found</h3>
            <p className="text-xs text-slate-500">
              {searchQuery || filterLang !== "All" || filterCat !== "All" || filterStatus !== "All"
                ? "Try clearing your search filters to see all recorded errors."
                : "You haven't logged any errors yet. Go to the Error Decoder to analyze your first broken code!"}
            </p>
          </div>
          <div className="pt-2">
            <button
              onClick={onNavigateToDecoder}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-indigo-500/20"
            >
              <Sparkles className="h-4 w-4 text-amber-300" />
              <span>Decode an Error Now</span>
            </button>
          </div>
        </div>
      )}

      {/* Errors List */}
      {!loading && errorsList.length > 0 && (
        <div className="space-y-3.5">
          {errorsList.map((err) => {
            const isExpanded = !!expandedIds[err.id];
            const isEditingNote = editingNoteId === err.id;
            const dateFormatted = new Date(err.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            });

            return (
              <div
                key={err.id}
                className={`rounded-2xl bg-slate-900 border transition-all duration-200 overflow-hidden shadow-md ${
                  isExpanded ? "border-indigo-500/40 bg-slate-900/95 shadow-xl" : "border-slate-800 hover:border-slate-700"
                }`}
              >
                {/* Card Summary Header */}
                <div
                  onClick={() => toggleExpand(err.id)}
                  className="p-4 md:p-5 flex items-center justify-between gap-4 cursor-pointer select-none hover:bg-slate-800/40 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleBookmark(err.id, err.isBookmarked);
                      }}
                      className={`p-2 rounded-xl transition-colors shrink-0 ${
                        err.isBookmarked
                          ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                          : "bg-slate-950 text-slate-500 hover:text-slate-300 border border-slate-800"
                      }`}
                      title="Bookmark"
                    >
                      {err.isBookmarked ? (
                        <BookmarkCheck className="h-4 w-4 fill-current" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-500/20">
                          {err.language}
                        </span>
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-800 text-slate-300">
                          {err.errorCategory}
                        </span>
                        <span className="text-[10px] text-slate-500 flex items-center gap-1 ml-auto sm:ml-0">
                          <Calendar className="h-3 w-3" />
                          {dateFormatted}
                        </span>
                      </div>
                      <h3 className="text-sm md:text-base font-bold text-white truncate group-hover:text-indigo-300">
                        {err.title}
                      </h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="hidden sm:block"
                    >
                      <select
                        value={err.status}
                        onChange={(e) => handleUpdateStatus(err.id, e.target.value)}
                        className={`text-[11px] font-bold rounded-xl px-2.5 py-1 border focus:outline-none transition-all cursor-pointer ${
                          err.status === "Resolved / Mastered"
                            ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                            : err.status === "Reviewed"
                            ? "bg-blue-500/15 text-blue-400 border-blue-500/30"
                            : "bg-amber-500/15 text-amber-400 border-amber-500/30"
                        }`}
                      >
                        <option value="Need Practice">⏳ Need Practice</option>
                        <option value="Reviewed">📖 Reviewed</option>
                        <option value="Resolved / Mastered">✅ Mastered</option>
                      </select>
                    </div>

                    <div className="p-1 rounded-lg text-slate-400">
                      {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                    </div>
                  </div>
                </div>

                {/* Expanded Card Details */}
                {isExpanded && (
                  <div className="p-5 pt-2 border-t border-slate-800/80 space-y-5 bg-slate-950/40">
                    {/* Mobile Status Selector */}
                    <div className="sm:hidden flex items-center justify-between gap-2 pb-2">
                      <span className="text-xs text-slate-400 font-medium">Practice Status:</span>
                      <select
                        value={err.status}
                        onChange={(e) => handleUpdateStatus(err.id, e.target.value)}
                        className="text-xs font-bold rounded-lg px-2.5 py-1 bg-slate-900 border border-slate-700 text-white"
                      >
                        <option value="Need Practice">⏳ Need Practice</option>
                        <option value="Reviewed">📖 Reviewed</option>
                        <option value="Resolved / Mastered">✅ Mastered</option>
                      </select>
                    </div>

                    {/* What Went Wrong */}
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-red-400 uppercase tracking-wider">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        <span>What Went Wrong</span>
                      </div>
                      <p className="text-xs md:text-sm text-slate-200 leading-relaxed bg-slate-950 p-3.5 rounded-xl border border-red-500/15">
                        {err.whatWentWrong}
                      </p>
                    </div>

                    {/* Thinking Mistake */}
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-purple-400 uppercase tracking-wider">
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>Thinking Mistake (Mental Model)</span>
                      </div>
                      <div className="bg-gradient-to-r from-purple-950/30 to-slate-950 p-3.5 rounded-xl border border-purple-500/20 text-xs md:text-sm text-purple-200 font-medium">
                        "{err.thinkingMistake}"
                      </div>
                    </div>

                    {/* How To Fix It */}
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Step-by-Step Fix</span>
                      </div>
                      <div className="bg-slate-950 p-3.5 rounded-xl border border-emerald-500/20 space-y-1.5 text-xs md:text-sm text-slate-300">
                        {err.howToFix.split("\n").map((step: string, idx: number) => (
                          <div key={idx} className="flex items-start gap-2">
                            <span className="font-bold text-emerald-400 shrink-0">{idx + 1}.</span>
                            <span>{step.replace(/^[0-9]+\.\s*/, "")}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Code Snippets Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                          Original Broken Code
                        </span>
                        <pre className="p-3 rounded-xl bg-slate-950 border border-red-500/20 text-xs font-mono text-red-300 overflow-x-auto whitespace-pre-wrap">
                          {err.codeSnippet}
                        </pre>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[11px] font-bold text-indigo-300 uppercase tracking-wider">
                          Corrected Fixed Code
                        </span>
                        <pre className="p-3 rounded-xl bg-slate-950 border border-emerald-500/30 text-xs font-mono text-indigo-100 overflow-x-auto whitespace-pre-wrap">
                          {err.correctedCode}
                        </pre>
                      </div>
                    </div>

                    {/* Pro Tip Box */}
                    <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-start gap-2.5">
                      <Lightbulb className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                      <div className="text-xs text-slate-200">
                        <span className="font-bold text-amber-300 mr-1.5">Beginner Pro-Tip:</span>
                        <span>{err.proTip}</span>
                      </div>
                    </div>

                    {/* Personal Notes Section */}
                    <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>My Personal Study Notes</span>
                        </span>
                        {!isEditingNote && (
                          <button
                            type="button"
                            onClick={() => {
                              setNoteText(err.userNotes || "");
                              setEditingNoteId(err.id);
                            }}
                            className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 underline"
                          >
                            {err.userNotes ? "Edit Note" : "+ Add Note"}
                          </button>
                        )}
                      </div>

                      {isEditingNote ? (
                        <div className="space-y-2 pt-1">
                          <textarea
                            rows={2}
                            value={noteText}
                            onChange={(e) => setNoteText(e.target.value)}
                            placeholder="Add your study reminder or exam tip here..."
                            className="w-full rounded-lg bg-slate-950 border border-slate-700 p-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingNoteId(null)}
                              className="px-3 py-1 rounded-lg text-xs text-slate-400 hover:bg-slate-800"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSaveNote(err.id)}
                              className="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-bold bg-indigo-600 text-white hover:bg-indigo-500 shadow-sm"
                            >
                              <Save className="h-3.5 w-3.5" />
                              <span>Save Note</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-300 italic">
                          {err.userNotes || "No personal notes added yet. Click '+ Add Note' to record study reminders!"}
                        </p>
                      )}
                    </div>

                    {/* Delete Footer */}
                    <div className="flex justify-end pt-2 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={() => handleDelete(err.id)}
                        className="flex items-center gap-1.5 text-xs font-medium text-red-400 hover:text-red-300 px-3 py-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Delete Record</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
