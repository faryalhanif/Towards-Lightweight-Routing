import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { clearAuth, getUserData } from "../utils/auth";
import "./Sidebar.css";

export default function Sidebar({
  sessions = [],
  activeId,
  onNewChat,
  onSelectSession,
  onDeleteSession,
  onLogout,
}) {
  const nav  = useNavigate();
  const user = getUserData();

  const handleLogout = () => {
    clearAuth();
    if (onLogout) onLogout();
    nav("/");
  };

  return (
    <aside className="sidebar">
      {/* ── User info ── */}
      <div className="sb-user">
        <div className="sb-avatar">
          {user?.avatar
            ? <img src={user.avatar} alt="avatar" className="sb-avatar-img" />
            : <span>{user?.username?.[0]?.toUpperCase() || "U"}</span>
          }
        </div>
        <div className="sb-user-info">
          <div className="sb-username">{user?.username || "User"}</div>
          <div className="sb-email">{user?.email || ""}</div>
        </div>
      </div>

      {/* ── New Chat ── */}
      <div className="sb-new-chat">
        <button className="sb-new-btn" onClick={onNewChat}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          New Chat
        </button>
      </div>

      {/* ── Chat history ── */}
      <div className="sb-history">
        {sessions.length === 0 ? (
          <div className="sb-empty">No chats yet</div>
        ) : (
          sessions.map((session) => (
            <div
              key={session.id}
              className={`sb-session ${session.id === activeId ? "active" : ""}`}
              onClick={() => { onSelectSession(session.id); nav("/chat"); }}
            >
              <div className="sb-session-icon">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className="sb-session-title">{session.title}</div>
              <button
                className="sb-delete-btn"
                title="Delete chat"
                onClick={(e) => { e.stopPropagation(); onDeleteSession(session.id); }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                  <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
                </svg>
              </button>
            </div>
          ))
        )}
      </div>

      {/* ── Footer nav ── */}
      <div className="sb-footer">
        <div className="sb-divider" />

        <NavLink to="/settings" className={({ isActive }) => `sb-nav-item${isActive ? " active" : ""}`}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
              stroke="currentColor" strokeWidth="2"/>
          </svg>
          Settings
        </NavLink>

        <NavLink to="/agents" className={({ isActive }) => `sb-nav-item${isActive ? " active" : ""}`}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
            <rect x="2" y="3" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="2"/>
            <path d="M8 21h8M12 17v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          Models
        </NavLink>

        <NavLink to="/dashboard" className={({ isActive }) => `sb-nav-item${isActive ? " active" : ""}`}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
            <rect x="3" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
            <rect x="14" y="3" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
            <rect x="3" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
            <rect x="14" y="14" width="7" height="7" rx="1" stroke="currentColor" strokeWidth="2"/>
          </svg>
          Dashboard
        </NavLink>

        <button className="sb-nav-item sb-logout" onClick={handleLogout}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Log Out
        </button>
      </div>
    </aside>
  );
}
