"use client";

import React, { useState, useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { HomeDecoder } from "@/components/HomeDecoder";
import { HistoryView } from "@/components/HistoryView";
import { WeakSpotsView } from "@/components/WeakSpotsView";
import { ProfileView } from "@/components/ProfileView";
import { AuthModal } from "@/components/AuthModal";

export default function AppRoot() {
  const [activeTab, setActiveTab] = useState<"home" | "history" | "weakspots" | "profile">("home");
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [demoUsers, setDemoUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);

  // Load demo users and active user session on mount
  useEffect(() => {
    const initApp = async () => {
      try {
        const res = await fetch("/api/users");
        const data = await res.json();
        const usersList = data.users || [];
        setDemoUsers(usersList);

        const storedUserId = typeof window !== "undefined" ? localStorage.getItem("errorDecoder_userId") : null;
        let foundUser = usersList.find((u: any) => u.id === storedUserId);

        if (!foundUser && usersList.length > 0) {
          // Default to Alex Chen (Python student) on initial load so the app is immediately alive!
          foundUser = usersList[0];
          if (typeof window !== "undefined") {
            localStorage.setItem("errorDecoder_userId", foundUser.id);
          }
        }

        setCurrentUser(foundUser || null);
      } catch (err) {
        console.error("Error initializing app:", err);
      } finally {
        setLoading(false);
      }
    };

    initApp();
  }, []);

  const handleLoginSuccess = (user: any) => {
    setCurrentUser(user);
    if (typeof window !== "undefined") {
      localStorage.setItem("errorDecoder_userId", user.id);
    }
  };

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("errorDecoder_userId");
    }
    setAuthModalOpen(true);
  };

  const handleSwitchUser = async (userId: string) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      const data = await res.json();
      if (res.ok) {
        handleLoginSuccess(data.user);
      }
    } catch (err) {
      console.error("Switch account failed:", err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 text-center space-y-4">
        <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-xl shadow-indigo-500/30 animate-pulse">
          <span className="text-white font-bold text-xl">&lt;/&gt;</span>
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-white">Loading ErrorDecoder...</h2>
          <p className="text-xs text-slate-400">Preparing AI error explanations and weak spot analytics</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col lg:flex-row bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white overflow-x-hidden">
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenSwitchDemo={() => setAuthModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 px-4 sm:px-8 py-6 max-w-7xl mx-auto w-full min-w-0">
        {activeTab === "home" && (
          <HomeDecoder
            currentUser={currentUser}
            onErrorDecoded={() => {}}
            onNavigateToHistory={() => setActiveTab("history")}
            onNavigateToWeakSpots={() => setActiveTab("weakspots")}
          />
        )}

        {activeTab === "history" && (
          <HistoryView
            currentUser={currentUser}
            onNavigateToDecoder={() => setActiveTab("home")}
          />
        )}

        {activeTab === "weakspots" && (
          <WeakSpotsView currentUser={currentUser} />
        )}

        {activeTab === "profile" && (
          <ProfileView
            currentUser={currentUser}
            onUpdateUser={(updatedUser) => setCurrentUser(updatedUser)}
            onLogout={handleLogout}
            onSwitchUser={(userId) => {
              handleSwitchUser(userId);
              setActiveTab("home");
            }}
            demoUsers={demoUsers}
          />
        )}
      </main>

      {/* Authentication Modal */}
      <AuthModal
        isOpen={authModalOpen || !currentUser}
        onClose={() => {
          if (currentUser) setAuthModalOpen(false);
        }}
        onLoginSuccess={(user) => {
          handleLoginSuccess(user);
          setAuthModalOpen(false);
        }}
        demoUsers={demoUsers}
      />
    </div>
  );
}
