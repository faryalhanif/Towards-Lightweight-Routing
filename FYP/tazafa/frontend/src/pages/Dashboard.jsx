import React, { useState, useEffect } from "react";
import "./Dashboard.css";
import { healthAPI } from "../utils/api";

const MODEL_META = {
  "Llama 3 8B":   { id: "mini-model",   color: "#27ae60" },
  "Mistral 7B":   { id: "medium-model", color: "#f39c12" },
  "Llama 3 70B":  { id: "big-model",    color: "#8e44ad" },
  "CodeLlama 7B": { id: "code-model",   color: "#2980b9" },
  "Gemma 2B":     { id: "gemma-model",  color: "#16a085" },
  "Phi-3 Mini":   { id: "phi-model",    color: "#c0392b" },
};

function colorFor(name) {
  return MODEL_META[name]?.color || "#a569bd";
}

function initials(name) {
  return (name || "?").split(" ").map(w => w[0]).join("").slice(0, 3).toUpperCase();
}

// ── Pull real stats from session data ────────────────────────────────────────
function computeStats() {
  try {
    const sessions = JSON.parse(localStorage.getItem("tazafa_sessions")) || [];
    const botMsgs = sessions.flatMap(s => s.messages || []).filter(m => m.role === "bot" && !m.isError);

    if (botMsgs.length === 0) return null;

    // Per-model aggregation
    const byModel = {};
    for (const m of botMsgs) {
      const name = m.model || "Unknown";
      if (!byModel[name]) byModel[name] = { name, times: [], thumbsUp: 0, thumbsDown: 0, count: 0 };
      byModel[name].count++;
      const t = parseFloat(m.time);
      if (!isNaN(t)) byModel[name].times.push(t);
      if (m.feedback === "up")   byModel[name].thumbsUp++;
      if (m.feedback === "down") byModel[name].thumbsDown++;
    }

    const models = Object.values(byModel).map(m => ({
      name:        m.name,
      color:       colorFor(m.name),
      count:       m.count,
      avgTime:     m.times.length ? parseFloat((m.times.reduce((a,b)=>a+b,0)/m.times.length).toFixed(2)) : null,
      successRate: m.count > 0 ? Math.round(((m.count - m.thumbsDown) / m.count) * 100) : 100,
    }));

    const totalQueries = botMsgs.length;
    const allTimes = botMsgs.map(m => parseFloat(m.time)).filter(t => !isNaN(t));
    const avgTime  = allTimes.length ? (allTimes.reduce((a,b)=>a+b,0)/allTimes.length).toFixed(2) : "—";
    const thumbsUp   = botMsgs.filter(m => m.feedback === "up").length;
    const thumbsDown = botMsgs.filter(m => m.feedback === "down").length;
    const satisfaction = totalQueries > 0 ? Math.round((thumbsUp / totalQueries) * 100) : null;

    return { models, totalQueries, avgTime, thumbsUp, thumbsDown, satisfaction };
  } catch {
    return null;
  }
}

// ── Charts ────────────────────────────────────────────────────────────────────
function BarChart({ data, max, unit = "" }) {
  return (
    <div className="bar-chart">
      {data.map((item, i) => (
        <div className="bar-row" key={i}>
          <div className="bar-label">{item.label}</div>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${Math.min((item.value / max) * 100, 100)}%`, background: item.color }} />
          </div>
          <div className="bar-value">{item.value}{unit}</div>
        </div>
      ))}
    </div>
  );
}

function RingChart({ percent, color, label }) {
  const r = 34, circ = 2 * Math.PI * r, dash = (percent / 100) * circ;
  return (
    <div className="ring-wrap">
      <svg width="84" height="84" viewBox="0 0 84 84">
        <circle cx="42" cy="42" r={r} fill="none" stroke="#e8e8e8" strokeWidth="7" />
        <circle cx="42" cy="42" r={r} fill="none" stroke={color} strokeWidth="7"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round" transform="rotate(-90 42 42)" />
        <text x="42" y="47" textAnchor="middle" fontSize="13" fontWeight="700" fill={color}>{percent}%</text>
      </svg>
      <div className="ring-label">{label}</div>
    </div>
  );
}

export default function Dashboard() {
  const [apiStatus,   setApiStatus]   = useState("Checking...");
  const [statusColor, setStatusColor] = useState("#888");
  const [lastChecked, setLastChecked] = useState(null);
  const [lastRouting, setLastRouting] = useState(null);
  const [stats,       setStats]       = useState(null);

  // Health check
  useEffect(() => {
    const check = async () => {
      try { await healthAPI.check(); setApiStatus("Online"); setStatusColor("#27ae60"); }
      catch { setApiStatus("Offline"); setStatusColor("#e74c3c"); }
      setLastChecked(new Date().toLocaleTimeString());
    };
    check();
    const t = setInterval(check, 15000);
    return () => clearInterval(t);
  }, []);

  // Read routing + stats from localStorage (per user)
  useEffect(() => {
    const refresh = () => {
      const user = (() => { try { return JSON.parse(localStorage.getItem("tazafa_user"))?.username; } catch { return null; } })();
      const routingKeyName = user ? `tazafa_last_routing_${user}` : "tazafa_last_routing";
      const sessionsKeyName = user ? `tazafa_sessions_${user}` : "tazafa_sessions";

      const raw = localStorage.getItem(routingKeyName);
      if (raw) { try { setLastRouting(JSON.parse(raw)); } catch {} }

      // compute stats from this user's sessions
      try {
        const sessions = JSON.parse(localStorage.getItem(sessionsKeyName)) || [];
        const botMsgs = sessions.flatMap(s => s.messages || []).filter(m => m.role === "bot" && !m.isError);
        if (botMsgs.length === 0) { setStats(null); return; }
        const byModel = {};
        for (const m of botMsgs) {
          const name = m.model || "Unknown";
          if (!byModel[name]) byModel[name] = { name, times: [], thumbsUp: 0, thumbsDown: 0, count: 0 };
          byModel[name].count++;
          const t = parseFloat(m.time);
          if (!isNaN(t)) byModel[name].times.push(t);
          if (m.feedback === "up")   byModel[name].thumbsUp++;
          if (m.feedback === "down") byModel[name].thumbsDown++;
        }
        const models = Object.values(byModel).map(m => ({
          name: m.name, color: colorFor(m.name), count: m.count,
          avgTime: m.times.length ? parseFloat((m.times.reduce((a,b)=>a+b,0)/m.times.length).toFixed(2)) : null,
          successRate: m.count > 0 ? Math.round(((m.count - m.thumbsDown) / m.count) * 100) : 100,
        }));
        const totalQueries = botMsgs.length;
        const allTimes = botMsgs.map(m => parseFloat(m.time)).filter(t => !isNaN(t));
        const avgTime  = allTimes.length ? (allTimes.reduce((a,b)=>a+b,0)/allTimes.length).toFixed(2) : "—";
        const thumbsUp   = botMsgs.filter(m => m.feedback === "up").length;
        const thumbsDown = botMsgs.filter(m => m.feedback === "down").length;
        const satisfaction = totalQueries > 0 ? Math.round((thumbsUp / totalQueries) * 100) : null;
        setStats({ models, totalQueries, avgTime, thumbsUp, thumbsDown, satisfaction });
      } catch { setStats(null); }
    };
    refresh();
    window.addEventListener("focus", refresh);
    return () => window.removeEventListener("focus", refresh);
  }, []);

  const usedModelName = lastRouting?.model;
  const usedColor     = usedModelName ? colorFor(usedModelName) : "#a569bd";

  return (
    <div className="db-page">

      {/* ── Hero ── */}
      <div className="db-hero">
        <div className="db-container">
          <div className="db-hero-inner">
            <div>
              <h1>Routing Dashboard</h1>
              <p>Live model performance and routing decisions</p>
            </div>
            <div className="db-status-pill" style={{ borderColor: statusColor }}>
              <span className="db-dot" style={{ background: statusColor }} />
              <span style={{ color: statusColor, fontWeight: 600 }}>{apiStatus}</span>
              {lastChecked && <span className="db-checked">· {lastChecked}</span>}
            </div>
          </div>
        </div>
      </div>

      <div className="db-container">

        {/* ── KPI row ── */}
        <div className="db-kpi-row">
          <div className="db-kpi">
            <div className="db-kpi-num">{stats ? stats.totalQueries : "—"}</div>
            <div className="db-kpi-label">Total Queries</div>
          </div>
          <div className="db-kpi">
            <div className="db-kpi-num">{stats ? `${stats.avgTime}s` : "—"}</div>
            <div className="db-kpi-label">Avg Response Time</div>
          </div>
          <div className="db-kpi">
            <div className="db-kpi-num" style={{ color: stats?.satisfaction != null ? (stats.satisfaction >= 70 ? "#27ae60" : "#e74c3c") : undefined }}>
              {stats?.satisfaction != null ? `${stats.satisfaction}%` : "—"}
            </div>
            <div className="db-kpi-label">Satisfaction Rate</div>
          </div>
          <div className="db-kpi">
            <div className="db-kpi-num">{stats ? stats.models.length : "—"}</div>
            <div className="db-kpi-label">Models Used</div>
          </div>
        </div>

        {/* ── Last Routing Decision ── */}
        <div className="db-section-title">Last Routing Decision</div>

        {!lastRouting ? (
          <div className="db-empty-state">
            <div className="db-empty-icon">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"
                  stroke="#c0a0cc" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <p>No query routed yet.</p>
            <p className="db-empty-sub">Send a message in Chat and come back here to see which model was selected and why.</p>
          </div>
        ) : (
          <div className="db-explanation-card" style={{ borderLeft: `4px solid ${usedColor}` }}>
            <div className="db-exp-header">
              <div className="db-exp-model-badge" style={{ background: usedColor }}>
                {initials(usedModelName)}
              </div>
              <div style={{ flex: 1 }}>
                <div className="db-exp-name" style={{ color: usedColor }}>{usedModelName}</div>
                <div className="db-exp-id">{lastRouting.modelId || lastRouting.model}</div>
              </div>
              <div className="db-exp-meta">
                <div className="db-exp-meta-item">
                  <span className="db-exp-meta-label">Complexity</span>
                  <span className="db-exp-meta-val">{lastRouting.complexity || "—"}</span>
                </div>
                <div className="db-exp-meta-item">
                  <span className="db-exp-meta-label">Domain</span>
                  <span className="db-exp-meta-val">{lastRouting.domain || "—"}</span>
                </div>
                <div className="db-exp-meta-item">
                  <span className="db-exp-meta-label">Response Time</span>
                  <span className="db-exp-meta-val">{lastRouting.time || "—"}</span>
                </div>
              </div>
            </div>

            {lastRouting.query && (
              <div className="db-exp-query">
                <span className="db-exp-label">Query</span>
                <span className="db-exp-query-text">"{lastRouting.query}"</span>
              </div>
            )}

            <div style={{ marginTop: 16 }}>
              <div className="db-exp-label">Why this model was selected</div>
              <p className="db-exp-text">
                {lastRouting.reason || `Classified as ${lastRouting.complexity || "medium"} complexity in the ${lastRouting.domain || "general"} domain.`}
              </p>
            </div>

            {lastRouting.confidence != null && (
              <div className="db-confidence">
                <div className="db-confidence-label">
                  Router confidence: <strong>{(lastRouting.confidence * 100).toFixed(0)}%</strong>
                </div>
                <div className="db-confidence-track">
                  <div className="db-confidence-fill" style={{ width: `${lastRouting.confidence * 100}%`, background: usedColor }} />
                </div>
              </div>
            )}

            {lastRouting.timestamp && (
              <div className="db-exp-timestamp">Routed at {lastRouting.timestamp}</div>
            )}
          </div>
        )}

        {/* ── Performance ── */}
        <div className="db-section-title" style={{ marginTop: 40 }}>
          Model Performance
          {!stats && <span style={{ fontSize: 13, fontWeight: 400, color: "#aaa", marginLeft: 12 }}>— send some queries in Chat to populate this</span>}
        </div>

        {!stats ? (
          <div className="db-empty-state" style={{ marginBottom: 40 }}>
            <div className="db-empty-icon">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
                <path d="M18 20V10M12 20V4M6 20v-6" stroke="#c0a0cc" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <p>No performance data yet.</p>
            <p className="db-empty-sub">Stats are computed from your actual chat history — start chatting to see real numbers.</p>
          </div>
        ) : (
          <div className="db-perf-grid">

            <div className="db-card">
              <div className="db-card-title">Avg Response Time</div>
              <BarChart
                data={stats.models.filter(m => m.avgTime != null).map(m => ({ label: m.name, value: m.avgTime, color: m.color }))}
                max={Math.max(...stats.models.map(m => m.avgTime || 0), 1)}
                unit="s"
              />
            </div>

            <div className="db-card">
              <div className="db-card-title">Satisfaction Rate</div>
              <div className="db-rings">
                {stats.models.map(m => (
                  <RingChart key={m.name} percent={m.successRate} color={m.color} label={m.name.split(" ")[0]} />
                ))}
              </div>
            </div>

            <div className="db-card">
              <div className="db-card-title">Queries per Model</div>
              <BarChart
                data={stats.models.map(m => ({ label: m.name, value: m.count, color: m.color }))}
                max={Math.max(...stats.models.map(m => m.count), 1)}
              />
            </div>

            <div className="db-card">
              <div className="db-card-title">Feedback Summary</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 16, paddingTop: 8 }}>
                <div className="bar-row">
                  <div className="bar-label" style={{ color: "#27ae60" }}>Helpful</div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${stats.totalQueries ? (stats.thumbsUp / stats.totalQueries) * 100 : 0}%`, background: "#27ae60" }} />
                  </div>
                  <div className="bar-value">{stats.thumbsUp}</div>
                </div>
                <div className="bar-row">
                  <div className="bar-label" style={{ color: "#e74c3c" }}>Re-routed</div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${stats.totalQueries ? (stats.thumbsDown / stats.totalQueries) * 100 : 0}%`, background: "#e74c3c" }} />
                  </div>
                  <div className="bar-value">{stats.thumbsDown}</div>
                </div>
                <div className="bar-row">
                  <div className="bar-label" style={{ color: "#888" }}>No feedback</div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${stats.totalQueries ? ((stats.totalQueries - stats.thumbsUp - stats.thumbsDown) / stats.totalQueries) * 100 : 0}%`, background: "#ccc" }} />
                  </div>
                  <div className="bar-value">{stats.totalQueries - stats.thumbsUp - stats.thumbsDown}</div>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
