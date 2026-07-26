"use client";

import React, { useState } from "react";
import {
  User,
  BookOpen,
  Code2,
  Award,
  Save,
  CheckCircle2,
  LogOut,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  RefreshCw,
} from "lucide-react";

interface ProfileViewProps {
  currentUser: any;
  onUpdateUser: (updatedUser: any) => void;
  onLogout: () => void;
  onSwitchUser: (userId: string) => void;
  demoUsers: any[];
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  currentUser,
  onUpdateUser,
  onLogout,
  onSwitchUser,
  demoUsers,
}) => {
  const [name, setName] = useState<string>(currentUser?.name || "");
  const [role, setRole] = useState<string>(currentUser?.role || "Student");
  const [preferredLanguage, setPreferredLanguage] = useState<string>(
    currentUser?.preferredLanguage || "Python"
  );
  const [experienceLevel, setExperienceLevel] = useState<string>(
    currentUser?.experienceLevel || "Absolute Beginner"
  );
  const [learningGoals, setLearningGoals] = useState<string>(
    currentUser?.learningGoals || ""
  );
  const [avatarUrl, setAvatarUrl] = useState<string>(
    currentUser?.avatarUrl || ""
  );

  const [saving, setSaving] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  const avatarPresets = [
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80",
  ];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveSuccess(false);

    try {
      const res = await fetch(`/api/users/${currentUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          role,
          preferredLanguage,
          experienceLevel,
          learningGoals,
          avatarUrl,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        onUpdateUser(data.user);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error("Profile save failed:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300 max-w-4xl pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/80 p-6 rounded-3xl border border-slate-800 shadow-lg">
        <div className="flex items-center gap-4">
          <img
            src={avatarUrl || currentUser?.avatarUrl}
            alt={name}
            className="h-16 w-16 rounded-2xl object-cover border-2 border-indigo-500/40 shadow-xl bg-slate-800 shrink-0"
          />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-xl md:text-2xl font-extrabold text-white">
                {name || "Student Profile"}
              </h1>
              <span className="text-[10px] font-bold bg-indigo-500/20 text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-500/30">
                {preferredLanguage}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {currentUser?.email} • <span className="text-emerald-400 font-medium">{role}</span>
            </p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="flex items-center justify-center gap-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 px-4 py-2.5 text-xs font-bold text-red-400 transition-colors self-start sm:self-center"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Edit Profile Form */}
      <form onSubmit={handleSave} className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 md:p-8 space-y-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <User className="h-5 w-5 text-indigo-400" />
            <span>Learning Settings & Preferences</span>
          </h2>
          {saveSuccess && (
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 animate-bounce">
              <CheckCircle2 className="h-4 w-4" /> Profile saved!
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Student Role / Program
            </label>
            <input
              type="text"
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. CS101 Student, Bootcamp Prep, Self-Taught Dev"
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Preferred Programming Language
            </label>
            <select
              value={preferredLanguage}
              onChange={(e) => setPreferredLanguage(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none cursor-pointer"
            >
              <option value="Python">Python</option>
              <option value="Java">Java</option>
              <option value="C">C</option>
              <option value="C++">C++</option>
              <option value="JavaScript">JavaScript</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
              Experience Level
            </label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-4 py-3 text-sm text-white focus:border-indigo-500 focus:outline-none cursor-pointer"
            >
              <option value="Absolute Beginner">Absolute Beginner</option>
              <option value="A Little Experience">A Little Experience</option>
              <option value="Intermediate">Intermediate</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
            Personal Learning Goal
          </label>
          <textarea
            rows={3}
            value={learningGoals}
            onChange={(e) => setLearningGoals(e.target.value)}
            placeholder="What do you want to accomplish with your coding practice?"
            className="w-full rounded-xl bg-slate-950 border border-slate-800 p-4 text-xs md:text-sm text-white placeholder-slate-600 focus:border-indigo-500 focus:outline-none leading-relaxed"
          />
        </div>

        {/* Avatar Preset Selector */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Choose Avatar Preset
          </label>
          <div className="flex flex-wrap gap-3 items-center">
            {avatarPresets.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setAvatarUrl(preset)}
                className={`p-1 rounded-2xl transition-all ${
                  avatarUrl === preset
                    ? "ring-2 ring-indigo-500 scale-110 shadow-lg shadow-indigo-500/25"
                    : "opacity-60 hover:opacity-100"
                }`}
              >
                <img
                  src={preset}
                  alt={`Avatar ${idx + 1}`}
                  className="h-10 w-10 rounded-xl object-cover"
                />
              </button>
            ))}
            <input
              type="text"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="Or paste custom image URL..."
              className="flex-1 min-w-[200px] rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white placeholder-slate-600 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-slate-800">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-50"
          >
            {saving ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>Saving Profile...</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Quick Demo Student Switcher */}
      <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 md:p-8 space-y-4 shadow-xl">
        <div className="space-y-1 pb-3 border-b border-slate-800">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-amber-400" />
            <span>Quick Demo Account Switcher</span>
          </h2>
          <p className="text-xs text-slate-400">
            Want to see how ErrorDecoder works for a JavaScript bootcamp student or C++ developer? Switch accounts instantly:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {demoUsers.map((user) => {
            const isCurrent = user.id === currentUser.id;
            return (
              <button
                key={user.id}
                type="button"
                disabled={isCurrent}
                onClick={() => onSwitchUser(user.id)}
                className={`group flex flex-col justify-between p-4 rounded-2xl border text-left transition-all ${
                  isCurrent
                    ? "bg-indigo-950/40 border-indigo-500/50 cursor-default"
                    : "bg-slate-950 border-slate-800 hover:border-indigo-500/40 hover:bg-slate-800/80 shadow-sm"
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="h-10 w-10 rounded-full object-cover border border-indigo-500/30 shrink-0"
                  />
                  <div className="min-w-0">
                    <span className="text-sm font-bold text-white block truncate group-hover:text-indigo-300">
                      {user.name}
                    </span>
                    <span className="text-[10px] text-indigo-400 font-semibold block">
                      {user.preferredLanguage}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800/80">
                  <span className="text-slate-400 text-[11px] truncate mr-1">
                    {user.role}
                  </span>
                  {isCurrent ? (
                    <span className="text-emerald-400 font-bold text-[11px] shrink-0">
                      Active Account
                    </span>
                  ) : (
                    <span className="text-indigo-400 font-semibold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform shrink-0">
                      Switch <ArrowRight className="h-3 w-3" />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
