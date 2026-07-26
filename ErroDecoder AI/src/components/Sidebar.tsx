"use client";

import React from "react";
import {
  Terminal,
  History,
  TrendingUp,
  User,
  LogOut,
  Sparkles,
  BookOpen,
  Menu,
  X,
  Code2,
} from "lucide-react";

interface SidebarProps {
  activeTab: "home" | "history" | "weakspots" | "profile";
  setActiveTab: (tab: "home" | "history" | "weakspots" | "profile") => void;
  currentUser: any;
  onLogout: () => void;
  onOpenSwitchDemo: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  onLogout,
  onOpenSwitchDemo,
}) => {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navItems = [
    {
      id: "home",
      label: "Error Decoder",
      icon: <Terminal className="h-5 w-5" />,
      description: "AI Error Explanations & Fixes",
    },
    {
      id: "history",
      label: "Error History",
      icon: <History className="h-5 w-5" />,
      description: "Past errors & personal notes",
    },
    {
      id: "weakspots",
      label: "Weak Spots",
      icon: <TrendingUp className="h-5 w-5" />,
      description: "Repeat patterns & quizzes",
    },
    {
      id: "profile",
      label: "Student Profile",
      icon: <User className="h-5 w-5" />,
      description: "Goals & language preferences",
    },
  ];

  const handleNavClick = (id: string) => {
    setActiveTab(id as any);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="lg:hidden flex items-center justify-between border-b border-slate-800 bg-slate-900/90 backdrop-blur-md px-4 py-3 sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/20 font-bold">
            <Code2 className="h-5 w-5" />
          </div>
          <div>
            <span className="font-bold tracking-tight text-white flex items-center gap-1.5 text-base">
              ErrorDecoder <span className="text-[10px] font-semibold bg-indigo-500/20 text-indigo-400 px-1.5 py-0.5 rounded border border-indigo-500/30">AI</span>
            </span>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 text-slate-400 hover:text-white rounded-lg bg-slate-800/60"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar Content */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 flex-col justify-between border-r border-slate-800/80 bg-slate-950 px-4 py-6 transition-transform duration-300 ease-in-out lg:static lg:flex lg:translate-x-0 ${
          mobileOpen ? "translate-x-0 flex" : "-translate-x-full hidden lg:flex"
        }`}
      >
        <div className="space-y-6">
          {/* Brand Header */}
          <div className="px-2 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 text-white shadow-xl shadow-indigo-500/20 font-bold">
                <Code2 className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
                  ErrorDecoder
                </h1>
                <p className="text-xs font-medium text-indigo-400 flex items-center gap-1">
                  <Sparkles className="h-3 w-3" /> For Beginner Coders
                </p>
              </div>
            </div>
            {mobileOpen && (
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg lg:hidden"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Navigation Items */}
          <nav className="space-y-1.5">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
              Navigation
            </p>
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full group flex items-center gap-3.5 rounded-xl px-3.5 py-3 text-left transition-all duration-200 ${
                    isActive
                      ? "bg-gradient-to-r from-indigo-600/90 to-purple-600/90 text-white font-medium shadow-lg shadow-indigo-500/25 border border-indigo-500/30"
                      : "text-slate-400 hover:bg-slate-900/80 hover:text-slate-200"
                  }`}
                >
                  <div
                    className={`p-2 rounded-lg transition-colors ${
                      isActive ? "bg-white/15 text-white" : "bg-slate-900 text-slate-400 group-hover:text-slate-200 group-hover:bg-slate-800"
                    }`}
                  >
                    {item.icon}
                  </div>
                  <div>
                    <div className="text-sm font-medium leading-snug">{item.label}</div>
                    <div className={`text-[11px] line-clamp-1 ${isActive ? "text-indigo-100/80" : "text-slate-500"}`}>
                      {item.description}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>

          {/* Beginner Pro-Tip Card */}
          <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-900 p-4 border border-indigo-500/20 shadow-inner">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-400 mb-1.5">
              <BookOpen className="h-4 w-4" />
              <span>Beginner Mindset</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              "Errors aren't failures—they are just the computer asking you to clarify your instructions!"
            </p>
          </div>
        </div>

        {/* User Profile Footer */}
        <div className="pt-6 border-t border-slate-800/80 space-y-3">
          <div className="flex items-center gap-3 px-2">
            <img
              src={currentUser?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"}
              alt={currentUser?.name || "Student"}
              className="h-10 w-10 rounded-full object-cover border-2 border-indigo-500/40 bg-slate-800 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white truncate">
                {currentUser?.name || "Demo Student"}
              </p>
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="truncate">{currentUser?.role || "Student"}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              onClick={() => {
                onOpenSwitchDemo();
                setMobileOpen(false);
              }}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 px-2.5 py-2 text-xs font-medium text-slate-300 transition-colors"
              title="Switch demo student account"
            >
              <span>Switch User</span>
            </button>
            <button
              onClick={onLogout}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 px-2.5 py-2 text-xs font-medium text-red-400 transition-colors"
              title="Log out"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
