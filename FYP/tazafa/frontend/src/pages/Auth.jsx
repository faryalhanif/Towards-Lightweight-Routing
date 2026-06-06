import React, { useState } from "react";
import "./Auth.css";
import { useNavigate } from "react-router-dom";
import { setAuthToken, setUserData, isAuthenticated } from "../utils/auth";
import { localSignup, localLogin } from "../utils/localAuth";

// Password strength
function getPwStrength(pw) {
  if (!pw) return { score: 0, label: "", color: "" };
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  if (s <= 1) return { score: 1, label: "Weak",   color: "#e74c3c" };
  if (s <= 2) return { score: 2, label: "Fair",   color: "#f39c12" };
  if (s <= 3) return { score: 3, label: "Good",   color: "#3498db" };
  return       { score: 4, label: "Strong", color: "#27ae60" };
}

export default function Auth({ setIsLoggedIn, onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading]  = useState(false);
  const [error, setError]      = useState("");
  const [pwValue, setPwValue]  = useState("");
  const [showPw, setShowPw]    = useState(false);
  const nav = useNavigate();

  // Already logged in → go straight to chat
  if (isAuthenticated()) {
    nav("/chat", { replace: true });
    return null;
  }

  const strength = getPwStrength(pwValue);

  function toggle() {
    setIsLogin((p) => !p);
    setError("");
    setPwValue("");
  }

  async function handleSubmit(e, type) {
    e.preventDefault();
    setError("");

    const fd       = new FormData(e.target);
    const username = fd.get("username")?.trim();
    const email    = fd.get("email")?.trim();
    const password = fd.get("password");

    if (type === "signup" && strength.score < 3) {
      setError("Please choose a stronger password (8+ chars, uppercase, number, symbol).");
      return;
    }

    setLoading(true);

    // Small artificial delay so it feels like a real request
    await new Promise((r) => setTimeout(r, 400));

    let result;
    if (type === "login") {
      result = localLogin(username, password);
    } else {
      result = localSignup(username, email, password);
    }

    setLoading(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    // Persist session
    setAuthToken("local-token-" + result.user.username);
    setUserData(result.user);
    onLogin?.();        // clear previous user's sessions
    setIsLoggedIn(true);
    nav("/chat", { replace: true });
  }

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="auth-blob blob1" />
        <div className="auth-blob blob2" />
        <div className="auth-blob blob3" />
      </div>

      <div className="auth-card">
        {/* ── Left panel ── */}
        <div className="auth-panel">
          <div className="auth-panel-owl">TAZAFA</div>
          <h2 className="auth-panel-title">TAZAFA</h2>
          <p className="auth-panel-sub">
            {isLogin
              ? "Welcome back! Log in to continue routing queries with the best AI models."
              : "Join TAZAFA and let intelligent routing pick the perfect model for every query."}
          </p>
          <div className="auth-panel-features">
            <div className="auth-feature">✦ Smart model routing</div>
            <div className="auth-feature">✦ Real-time AI responses</div>
            <div className="auth-feature">✦ Performance analytics</div>
          </div>
          <button className="auth-switch-btn" onClick={toggle}>
            {isLogin ? "Create an account →" : "← Back to login"}
          </button>
        </div>

        {/* ── Right form ── */}
        <div className="auth-form-area">
          <div className="auth-form-header">
            <h3>{isLogin ? "Welcome back" : "Create account"}</h3>
            <p>{isLogin ? "Sign in to your account" : "Get started for free"}</p>
          </div>

          {error && (
            <div className="auth-error">
              <span>⚠</span> {error}
            </div>
          )}

          {/* LOGIN */}
          {isLogin && (
            <form className="auth-form-inner" onSubmit={(e) => handleSubmit(e, "login")}>
              <div className="auth-field">
                <label>Username</label>
                <input type="text" name="username" placeholder="your_username" required disabled={loading} />
              </div>
              <div className="auth-field">
                <label>Password</label>
                <div className="pw-wrap">
                  <input
                    type={showPw ? "text" : "password"}
                    name="password"
                    placeholder="••••••••"
                    required
                    disabled={loading}
                  />
                  <button type="button" className="pw-toggle" onClick={() => setShowPw((p) => !p)}>
                    {showPw ? "🙈" : "👁"}
                  </button>
                </div>
              </div>
              <div className="auth-forgot">
                <a href="#" onClick={(e) => e.preventDefault()}>Forgot password?</a>
              </div>
              <button type="submit" className="auth-submit-btn" disabled={loading}>
                {loading ? <span className="auth-spinner" /> : "Log In"}
              </button>
              <p className="auth-switch-text">
                Don't have an account?{" "}
                <a href="#" onClick={(e) => { e.preventDefault(); toggle(); }}>Sign up</a>
              </p>
            </form>
          )}

          {/* SIGNUP */}
          {!isLogin && (
            <form className="auth-form-inner" onSubmit={(e) => handleSubmit(e, "signup")}>
              <div className="auth-field">
                <label>Username</label>
                <input type="text" name="username" placeholder="your_username" required disabled={loading} />
              </div>
              <div className="auth-field">
                <label>Email</label>
                <input type="email" name="email" placeholder="you@example.com" required disabled={loading} />
              </div>
              <div className="auth-field">
                <label>Password</label>
                <div className="pw-wrap">
                  <input
                    type={showPw ? "text" : "password"}
                    name="password"
                    placeholder="8+ chars, uppercase, number, symbol"
                    required
                    value={pwValue}
                    onChange={(e) => setPwValue(e.target.value)}
                    disabled={loading}
                  />
                  <button type="button" className="pw-toggle" onClick={() => setShowPw((p) => !p)}>
                    {showPw ? "🙈" : "👁"}
                  </button>
                </div>
                {pwValue && (
                  <div className="pw-strength">
                    <div className="pw-strength-bar">
                      {[1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          className="pw-strength-seg"
                          style={{ background: i <= strength.score ? strength.color : "#e0e0e0" }}
                        />
                      ))}
                    </div>
                    <span style={{ color: strength.color, fontSize: 12, fontWeight: 700 }}>
                      {strength.label}
                    </span>
                  </div>
                )}
                <div className="pw-hints">
                  <span className={pwValue.length >= 8 ? "hint-ok" : "hint"}>8+ chars</span>
                  <span className={/[A-Z]/.test(pwValue) ? "hint-ok" : "hint"}>Uppercase</span>
                  <span className={/[0-9]/.test(pwValue) ? "hint-ok" : "hint"}>Number</span>
                  <span className={/[^A-Za-z0-9]/.test(pwValue) ? "hint-ok" : "hint"}>Symbol</span>
                </div>
              </div>
              <button
                type="submit"
                className="auth-submit-btn"
                disabled={loading || strength.score < 3}
              >
                {loading ? <span className="auth-spinner" /> : "Create Account"}
              </button>
              <p className="auth-switch-text">
                Already have an account?{" "}
                <a href="#" onClick={(e) => { e.preventDefault(); toggle(); }}>Log in</a>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
