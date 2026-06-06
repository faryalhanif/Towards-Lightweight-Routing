import React, { useState, useCallback, useEffect } from "react";
import { Routes, Route, Navigate, Outlet } from "react-router-dom";

import Navbar   from "./components/Navbar";
import Sidebar  from "./components/Sidebar";

import Home      from "./pages/Home";
import Chat      from "./pages/Chat";
import Dashboard from "./pages/Dashboard";
import Settings  from "./pages/Settings";
import Auth      from "./pages/Auth";
import Agents    from "./pages/Agents";

import { isAuthenticated, getUserData, clearAuth } from "./utils/auth";

// ── Per-user storage helpers ──────────────────────────────────────────────────
function sessionsKey(username) {
  return `tazafa_sessions_${username}`;
}

function routingKey(username) {
  return `tazafa_last_routing_${username}`;
}

function loadUserSessions(username) {
  if (!username) return [];
  try { return JSON.parse(localStorage.getItem(sessionsKey(username))) || []; }
  catch { return []; }
}

function saveUserSessions(username, sessions) {
  if (!username) return;
  localStorage.setItem(sessionsKey(username), JSON.stringify(sessions));
}

function newSession() {
  return {
    id: `chat-${Date.now()}`,
    title: "New Chat",
    createdAt: new Date().toISOString(),
    messages: [],
  };
}
// ─────────────────────────────────────────────────────────────────────────────

export default function App() {
  const [loggedIn, setLoggedIn] = useState(isAuthenticated());

  const [sessions, setSessions] = useState([]);
  const [activeId, setActiveId] = useState(null);

  // Load the correct user's sessions whenever login state changes
  useEffect(() => {
    const user = getUserData()?.username || null;
    const userSessions = loadUserSessions(user);
    setSessions(userSessions);
    // If user has no sessions yet, create one automatically
    if (userSessions.length === 0 && user) {
      const s = newSession();
      setSessions([s]);
      setActiveId(s.id);
      saveUserSessions(user, [s]);
    } else {
      setActiveId(userSessions[0]?.id || null);
    }
  }, [loggedIn]);

  // Persist sessions under the current user's key whenever they change
  useEffect(() => {
    const user = getUserData()?.username || null;
    if (user) saveUserSessions(user, sessions);
  }, [sessions]);

  // ── New chat ──
  const handleNewChat = useCallback(() => {
    const s = newSession();
    setSessions((prev) => [s, ...prev]);
    setActiveId(s.id);
  }, []);

  // ── Logout — clear auth but keep user's data in storage ──
  const handleLogout = useCallback(() => {
    clearAuth();
    setSessions([]);
    setActiveId(null);
    setLoggedIn(false);
  }, []);

  // ── Login callback — load that user's sessions ──
  const handleLogin = useCallback(() => {
    setLoggedIn(true);
    // useEffect on loggedIn will reload sessions for the new user
  }, []);

  // ── Delete session ──
  const handleDeleteSession = useCallback((id) => {
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      return next;
    });
    setActiveId((prev) => {
      if (prev !== id) return prev;
      const remaining = loadUserSessions(getUserData()?.username).filter((s) => s.id !== id);
      return remaining[0]?.id || null;
    });
  }, []);

  // ── Add message ──
  const handleAddMessage = useCallback((sessionId, message) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        const msgs = [...s.messages, message];
        const firstUser = msgs.find((m) => m.role === "user");
        return { ...s, messages: msgs, title: firstUser ? firstUser.message.slice(0, 45) : s.title };
      })
    );
  }, []);

  // ── Update message ──
  const handleUpdateMessage = useCallback((sessionId, msgIdx, patch) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        const msgs = s.messages.map((m, i) => i === msgIdx ? { ...m, ...patch } : m);
        return { ...s, messages: msgs };
      })
    );
  }, []);

  const handleSelectSession = useCallback((id) => setActiveId(id), []);
  const activeSession = sessions.find((s) => s.id === activeId) || null;

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <Navbar isLoggedIn={loggedIn} />

      <div style={{ flexGrow: 1, overflow: "hidden", paddingTop: 56 }}>
        <Routes>
          {/* Pages without sidebar */}
          <Route element={<LayoutWithoutSidebar />}>
            <Route path="/"          element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/settings"  element={<Settings />} />
            <Route path="/agents"    element={<Agents />} />
            <Route path="/auth"      element={<Auth setIsLoggedIn={setLoggedIn} onLogin={handleLogin} />} />
          </Route>

          {/* Chat — with sidebar */}
          <Route
            element={
              <LayoutWithSidebar
                sessions={sessions}
                activeId={activeId}
                onNewChat={handleNewChat}
                onSelectSession={handleSelectSession}
                onDeleteSession={handleDeleteSession}
                onLogout={handleLogout}
              />
            }
          >
            <Route
              path="/chat"
              element={
                loggedIn ? (
                  <Chat
                    session={activeSession}
                    onNewChat={handleNewChat}
                    onAddMessage={handleAddMessage}
                    onUpdateMessage={handleUpdateMessage}
                  />
                ) : (
                  <Navigate to="/auth" replace />
                )
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}

function LayoutWithSidebar({ sessions, activeId, onNewChat, onSelectSession, onDeleteSession, onLogout }) {
  return (
    <div style={{ display: "flex", height: "100%" }}>
      <Sidebar
        sessions={sessions}
        activeId={activeId}
        onNewChat={onNewChat}
        onSelectSession={onSelectSession}
        onDeleteSession={onDeleteSession}
        onLogout={onLogout}
      />
      <main style={{ flexGrow: 1, overflowY: "auto" }}>
        <Outlet />
      </main>
    </div>
  );
}

function LayoutWithoutSidebar() {
  return (
    <div style={{ height: "100%", overflow: "auto" }}>
      <Outlet />
    </div>
  );
}
