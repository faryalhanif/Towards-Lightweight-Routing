import React, { useEffect, useState, useRef } from "react";
import "./Settings.css";
import { getUserData, setUserData } from "../utils/auth";
import { localChangePassword } from "../utils/localAuth";

function getPwScore(pw) {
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

export default function Settings() {
  const user = getUserData?.() || null;

  const [active,       setActive]       = useState(localStorage.getItem("tz_active_section") || "profile");
  const [theme,        setTheme]        = useState(localStorage.getItem("tz_theme_mode") || "light");
  const [accent,       setAccent]       = useState(localStorage.getItem("tz_accent") || "#a569bd");
  const [profileName,  setProfileName]  = useState(user?.username || "");
  const [profileEmail, setProfileEmail] = useState(user?.email || "");
  const [avatar,       setAvatar]       = useState(user?.avatar || null);
  const [saveMsg,      setSaveMsg]      = useState("");
  const avatarInputRef = useRef(null);

  // Password change
  const [currentPw,  setCurrentPw]  = useState("");
  const [newPw,      setNewPw]      = useState("");
  const [confirmPw,  setConfirmPw]  = useState("");
  const [pwMsg,      setPwMsg]      = useState({ text: "", ok: false });
  const [showCur,    setShowCur]    = useState(false);
  const [showNew,    setShowNew]    = useState(false);

  useEffect(() => {
    document.documentElement.style.setProperty("--accent", accent);
    document.documentElement.style.setProperty("--accent-green", accent);
    document.documentElement.style.setProperty("--color-accent-purple", accent);
    localStorage.setItem("tz_accent", accent);
    localStorage.setItem("tz_active_section", active);
  }, [active, accent]);

  useEffect(() => {
    if (theme === "darkA") document.body.classList.add("theme-darkA");
    else document.body.classList.remove("theme-darkA");
    localStorage.setItem("tz_theme_mode", theme);
  }, [theme]);

  function saveProfile() {
    const updated = { username: profileName, email: profileEmail, avatar };
    setUserData?.(updated);
    setSaveMsg("Profile saved.");
    setTimeout(() => setSaveMsg(""), 2500);
  }

  function handleAvatarChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setAvatar(ev.target.result);
    };
    reader.readAsDataURL(file);
  }

  function removeAvatar() {
    setAvatar(null);
  }

  function changePassword() {
    if (!currentPw) { setPwMsg({ text: "Enter your current password.", ok: false }); return; }
    if (getPwScore(newPw).score < 3) { setPwMsg({ text: "New password is too weak.", ok: false }); return; }
    if (newPw !== confirmPw) { setPwMsg({ text: "Passwords don't match.", ok: false }); return; }

    const result = localChangePassword(user?.username, currentPw, newPw);
    if (result.ok) {
      setPwMsg({ text: "✓ Password updated successfully.", ok: true });
      setCurrentPw(""); setNewPw(""); setConfirmPw("");
    } else {
      setPwMsg({ text: result.error, ok: false });
    }
    setTimeout(() => setPwMsg({ text: "", ok: false }), 3500);
  }

  const newPwScore = getPwScore(newPw);

  const EyeOpen  = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>;
  const EyeClose = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>;

  const navItems = [
    { id: "profile",       label: "Profile",       group: "Account",
      icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg> },
    { id: "security",      label: "Security",      group: "Account",
      icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg> },
    { id: "appearance",    label: "Appearance",    group: "Preferences",
      icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg> },
    { id: "notifications", label: "Notifications", group: "Preferences",
      icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg> },
    { id: "privacy",       label: "Privacy",       group: "Preferences",
      icon: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> },
  ];

  const groups = [...new Set(navItems.map((i) => i.group))];

  return (
    <div className="settings-page">
      {/* Decorative background */}
      <div className="settings-bg">
        <div className="settings-blob sb1" />
        <div className="settings-blob sb2" />
      </div>

      <div className="settings-shell">
        {/* Sidebar */}
        <aside className="settings-nav">
          <div className="settings-nav-user">
            <div className="settings-avatar">{user?.username?.[0]?.toUpperCase() || "U"}</div>
            <div>
              <div className="settings-nav-name">{user?.username || "User"}</div>
              <div className="settings-nav-email">{user?.email || ""}</div>
            </div>
          </div>

          {groups.map((group) => (
            <div key={group}>
              <div className="settings-nav-group">{group}</div>
              {navItems.filter((i) => i.group === group).map((item) => (
                <button
                  key={item.id}
                  className={`settings-nav-item ${active === item.id ? "active" : ""}`}
                  onClick={() => setActive(item.id)}
                >
                  <span className="settings-nav-icon">{item.icon}</span>
                  {item.label}
                </button>
              ))}
            </div>
          ))}
        </aside>

        {/* Content */}
        <main className="settings-content">

          {/* ── Profile ── */}
          {active === "profile" && (
            <section>
              <div className="settings-section-header">
                <h2>Profile Settings</h2>
                <p>Manage your personal information</p>
              </div>
              {saveMsg && <div className="settings-success" style={{ marginBottom: 20 }}>{saveMsg}</div>}
              <div className="settings-fields">

                {/* Avatar upload */}
                <div className="settings-field">
                  <label>Profile Picture</label>
                  <div className="avatar-upload-row">
                    <div className="avatar-preview">
                      {avatar
                        ? <img src={avatar} alt="avatar" className="avatar-preview-img" />
                        : <span className="avatar-preview-initial">{profileName?.[0]?.toUpperCase() || "U"}</span>
                      }
                    </div>
                    <div className="avatar-actions">
                      <button
                        type="button"
                        className="avatar-upload-btn"
                        onClick={() => avatarInputRef.current?.click()}
                      >
                        Upload photo
                      </button>
                      {avatar && (
                        <button type="button" className="avatar-remove-btn" onClick={removeAvatar}>
                          Remove
                        </button>
                      )}
                      <input
                        ref={avatarInputRef}
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={handleAvatarChange}
                      />
                    </div>
                  </div>
                  <span style={{ fontSize: 12, color: "#999", marginTop: 4, display: "block" }}>
                    JPG, PNG or GIF — max 2MB
                  </span>
                </div>

                <div className="settings-field">
                  <label>Username</label>
                  <input type="text" value={profileName} onChange={(e) => setProfileName(e.target.value)} />
                </div>
                <div className="settings-field">
                  <label>Email</label>
                  <input type="email" value={profileEmail} onChange={(e) => setProfileEmail(e.target.value)} />
                </div>
                <button className="settings-save-btn" onClick={saveProfile}>Save Changes</button>
              </div>
            </section>
          )}

          {/* ── Security ── */}
          {active === "security" && (
            <section>
              <div className="settings-section-header">
                <h2>Security</h2>
                <p>Update your password and security preferences</p>
              </div>
              <div className="settings-fields">
                <div className="settings-field">
                  <label>Current Password</label>
                  <div className="pw-field-wrap">
                    <input
                      type={showCur ? "text" : "password"}
                      placeholder="Enter current password"
                      value={currentPw}
                      onChange={(e) => setCurrentPw(e.target.value)}
                    />
                    <button type="button" className="pw-eye" onClick={() => setShowCur((p) => !p)}>
                      {showCur ? <EyeClose /> : <EyeOpen />}
                    </button>
                  </div>
                </div>
                <div className="settings-field">
                  <label>New Password</label>
                  <div className="pw-field-wrap">
                    <input
                      type={showNew ? "text" : "password"}
                      placeholder="8+ chars, uppercase, number, symbol"
                      value={newPw}
                      onChange={(e) => setNewPw(e.target.value)}
                    />
                    <button type="button" className="pw-eye" onClick={() => setShowNew((p) => !p)}>
                      {showNew ? <EyeClose /> : <EyeOpen />}
                    </button>
                  </div>
                  {newPw && (
                    <div className="pw-meter">
                      <div className="pw-meter-bar">
                        {[1,2,3,4].map((i) => (
                          <div key={i} style={{ flex:1, height:4, borderRadius:2, background: i <= newPwScore.score ? newPwScore.color : "#e0e0e0", transition:"background 0.3s" }} />
                        ))}
                      </div>
                      <span style={{ fontSize:12, fontWeight:700, color: newPwScore.color }}>{newPwScore.label}</span>
                    </div>
                  )}
                </div>
                <div className="settings-field">
                  <label>Confirm New Password</label>
                  <input
                    type="password"
                    placeholder="Repeat new password"
                    value={confirmPw}
                    onChange={(e) => setConfirmPw(e.target.value)}
                  />
                  {confirmPw && newPw !== confirmPw && (
                    <span style={{ fontSize:12, color:"#e74c3c", marginTop:4, display:"block" }}>Passwords don't match</span>
                  )}
                </div>
                {pwMsg.text && (
                  <div className={pwMsg.ok ? "settings-success" : "settings-error"}>{pwMsg.text}</div>
                )}
                <button className="settings-save-btn" onClick={changePassword}>Update Password</button>

                <div className="settings-divider" />

                <div className="settings-toggle-row">
                  <div>
                    <div className="settings-toggle-label">Two-Factor Authentication</div>
                    <div className="settings-toggle-sub">Add an extra layer of security</div>
                  </div>
                  <label className="toggle-switch">
                    <input type="checkbox" />
                    <span className="slider" />
                  </label>
                </div>
              </div>
            </section>
          )}

          {/* ── Appearance ── */}
          {active === "appearance" && (
            <section>
              <div className="settings-section-header">
                <h2>Appearance</h2>
                <p>Customize how TAZAFA looks</p>
              </div>
              <div className="settings-fields">
                <div className="settings-field">
                  <label>Theme</label>
                  <div className="theme-toggle-row">
                    <span className="theme-label">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight:5}}><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
                      Light
                    </span>
                    <label className="toggle-switch">
                      <input type="checkbox" checked={theme === "darkA"} onChange={(e) => setTheme(e.target.checked ? "darkA" : "light")} />
                      <span className="slider" />
                    </label>
                    <span className="theme-label">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{marginRight:5}}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
                      Dark
                    </span>
                  </div>
                </div>
                <div className="settings-field">
                  <label>Accent Color</label>
                  <div className="accent-swatches">
                    {[
                      { label: "Purple", value: "#a569bd" },
                      { label: "Pink",   value: "#d9467f" },
                      { label: "Teal",   value: "#1abc9c" },
                      { label: "Blue",   value: "#3498db" },
                      { label: "Green",  value: "#27ae60" },
                    ].map((c) => (
                      <button
                        key={c.value}
                        className={`accent-swatch ${accent === c.value ? "selected" : ""}`}
                        style={{ background: c.value }}
                        title={c.label}
                        onClick={() => setAccent(c.value)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ── Notifications ── */}
          {active === "notifications" && (
            <section>
              <div className="settings-section-header">
                <h2>Notifications</h2>
                <p>Control what you hear from us</p>
              </div>
              <div className="settings-fields">
                {[
                  { label: "Email Notifications", sub: "Receive activity emails" },
                  { label: "In-App Notifications", sub: "Show notifications in dashboard" },
                  { label: "Query Alerts", sub: "Alert when a query takes too long" },
                ].map((item) => (
                  <div className="settings-toggle-row" key={item.label}>
                    <div>
                      <div className="settings-toggle-label">{item.label}</div>
                      <div className="settings-toggle-sub">{item.sub}</div>
                    </div>
                    <label className="toggle-switch">
                      <input type="checkbox" defaultChecked />
                      <span className="slider" />
                    </label>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ── Privacy ── */}
          {active === "privacy" && (
            <section>
              <div className="settings-section-header">
                <h2>Privacy</h2>
                <p>Manage your data and privacy settings</p>
              </div>
              <div className="settings-fields">
                <div className="settings-toggle-row">
                  <div>
                    <div className="settings-toggle-label">Data Sharing</div>
                    <div className="settings-toggle-sub">Allow anonymized usage data to improve models</div>
                  </div>
                  <label className="toggle-switch">
                    <input type="checkbox" />
                    <span className="slider" />
                  </label>
                </div>
                <div className="settings-divider" />
                <div className="settings-field">
                  <label>API Configuration</label>
                  <input readOnly value="Configure in backend/.env" style={{ color: "#999", cursor: "default" }} />
                  <span style={{ fontSize: 12, color: "#999", marginTop: 4, display: "block" }}>
                    API keys are managed server-side for security.
                  </span>
                </div>
              </div>
            </section>
          )}

        </main>
      </div>
    </div>
  );
}
