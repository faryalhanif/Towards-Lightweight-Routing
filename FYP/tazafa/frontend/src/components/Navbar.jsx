import React from "react";
import { Link, useLocation } from "react-router-dom";
import "./Navbar.css";

export default function Navbar({ isLoggedIn }) {
  const loc = useLocation();
  const isChat = loc.pathname === "/chat";

  if (isChat) return null;

  return (
    <nav className="top-navbar">
      <div className="navbar-inner">
        <div className="navbar-brand">
          <div className="logo-icon-nav">🦉</div>
          <Link to="/" className="brand-link">TAZAFA</Link>
        </div>

        <div className="navbar-links">
          <Link to="/"          className={"nav-link " + (loc.pathname === "/"          ? "active-link" : "")}>Home</Link>
          <Link to="/agents"    className={"nav-link " + (loc.pathname === "/agents"    ? "active-link" : "")}>Models</Link>
          <Link to="/dashboard" className={"nav-link " + (loc.pathname === "/dashboard" ? "active-link" : "")}>Dashboard</Link>
          <Link to="/settings"  className={"nav-link " + (loc.pathname === "/settings"  ? "active-link" : "")}>Settings</Link>
          {isLoggedIn
            ? <Link to="/chat" className="app-link">Open Chat</Link>
            : <Link to="/auth" className="app-link">Log In / Sign Up</Link>
          }
        </div>
      </div>
    </nav>
  );
}
