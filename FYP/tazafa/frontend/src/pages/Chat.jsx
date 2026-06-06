import React, { useState, useRef, useEffect } from "react";
import "./Chat.css";
import { queryAPI, chatAPI } from "../utils/api";
import { getUserData } from "../utils/auth";

export default function Chat({ session, onNewChat, onAddMessage, onUpdateMessage }) {
  const [text,      setText]      = useState("");
  const [loading,   setLoading]   = useState(false);
  const [rerouteId, setRerouteId] = useState(null);
  const [error,     setError]     = useState("");
  const bottomRef = useRef(null);
  const user = getUserData();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [session?.messages]);

  const messages   = session?.messages || [];
  const lastBotMsg = [...messages].reverse().find((m) => m.role === "bot");

  // ── Send a new query ──────────────────────────────────────────────────────
  async function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim() || loading || !session) return;

    const userMessage = text.trim();
    setText("");
    setError("");

    onAddMessage(session.id, { role: "user", message: userMessage });
    setLoading(true);

    // Persist user message to DB
    if (session.dbId) {
      chatAPI.saveMessage({
        session_id: session.dbId,
        role: "user",
        message: userMessage,
      }).catch(() => {});
    }

    try {
      const res = await queryAPI.sendQuery(userMessage, user?.username || null);
      const data = res.data;
      const botMsg = buildBotMsg(data);
      onAddMessage(session.id, botMsg);
      persistRouting(data, userMessage);

      // Persist bot message to DB
      if (session.dbId) {
        chatAPI.saveMessage({
          session_id: session.dbId,
          role: "bot",
          message: data.response,
          model_used: data.model_used,
          model_id: data.model_id || null,
          response_time: data.response_time || null,
          complexity: data.complexity,
          domain: data.domain,
          score: data.score,
          explanation: data.explanation,
        }).catch(() => {});
      }
    } catch (err) {
      const msg = err.response?.data?.detail || "Could not reach the server.";
      setError(msg);
      onAddMessage(session.id, { role: "bot", message: `Error: ${msg}`, isError: true });
    } finally {
      setLoading(false);
    }
  }

  // ── Thumbs up ─────────────────────────────────────────────────────────────
  function handleThumbsUp(msgIdx) {
    onUpdateMessage(session.id, msgIdx, { feedback: "up" });
    const msg = messages[msgIdx];
    if (msg?.dbId) chatAPI.sendFeedback(msg.dbId, "up").catch(() => {});
  }

  // ── Thumbs down → re-route ────────────────────────────────────────────────
  async function handleThumbsDown(msgIdx) {
    const botMsg = messages[msgIdx];
    if (!botMsg || rerouteId === msgIdx) return;

    onUpdateMessage(session.id, msgIdx, { feedback: "down", reroutePending: true });
    if (botMsg.dbId) chatAPI.sendFeedback(botMsg.dbId, "down").catch(() => {});
    setRerouteId(msgIdx);

    // Find the user message that triggered this bot response
    let userQuery = "";
    for (let i = msgIdx - 1; i >= 0; i--) {
      if (messages[i].role === "user") { userQuery = messages[i].message; break; }
    }

    // Collect ALL models tried for this query (original + all reroutes)
    // Walk backwards from msgIdx collecting all consecutive bot responses for the same query
    const triedModels = new Set();
    triedModels.add(botMsg.modelId || botMsg.model);

    // Also collect models from previous reroutes of the same query
    if (botMsg.triedModels) {
      botMsg.triedModels.forEach(m => triedModels.add(m));
    }

    const triedArray = Array.from(triedModels).filter(Boolean);

    try {
      const res = await queryAPI.sendQuery(userQuery, user?.username || null, triedArray);
      const data = res.data;
      const newBotMsg = {
        ...buildBotMsg(data),
        isReroute: true,
        triedModels: [...triedArray, data.model_used], // carry forward all tried models
      };
      onUpdateMessage(session.id, msgIdx, { reroutePending: false });
      onAddMessage(session.id, newBotMsg);
      persistRouting(data, userQuery);

      if (session.dbId) {
        chatAPI.saveMessage({
          session_id: session.dbId,
          role: "bot",
          message: data.response,
          model_used: data.model_used,
          model_id: data.model_id || null,
          response_time: data.response_time || null,
          complexity: data.complexity,
          domain: data.domain,
          score: data.score,
          explanation: data.explanation,
        }).catch(() => {});
      }
    } catch {
      onUpdateMessage(session.id, msgIdx, { reroutePending: false });
    } finally {
      setRerouteId(null);
    }
  }

  // ── Helpers ───────────────────────────────────────────────────────────────
  function buildBotMsg(data) {
    return {
      role:        "bot",
      message:     data.response,
      model:       data.model_used,
      modelId:     data.model_used || null,  // RF label used for exclusion on reroute
      time:        data.response_time ? `${Number(data.response_time).toFixed(2)}s` : "—",
      complexity:  data.complexity,
      domain:      data.domain,
      score:       data.score,
      explanation: data.explanation,
      steps:       data.steps || [],
      queryId:     data.query_id,
      feedback:    null,
    };
  }

  function persistRouting(data, query) {
    if (!data.model_used) return;
    const username = user?.username || "guest";
    localStorage.setItem(`tazafa_last_routing_${username}`, JSON.stringify({
      model:      data.model_used,
      modelId:    data.model_id || null,
      complexity: data.complexity,
      domain:     data.domain,
      reason:     data.explanation?.reason || null,
      confidence: data.explanation?.confidence ?? null,
      time:       data.response_time ? `${Number(data.response_time).toFixed(2)}s` : null,
      query:      query.slice(0, 80),
      timestamp:  new Date().toLocaleTimeString(),
    }));
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSubmit(e); }
  }

  return (
    <div className="chat-container-react">
      <div className="main-content-react">

        {/* ── Header ── */}
        <div className="header-react">
          <div className="chat-logo">
            <span className="chat-logo-owl">🦉</span>
            <span className="chat-logo-text">TAZAFA</span>
          </div>
          <div className="info-bar">
            {lastBotMsg && (
              <>
                <div className="info-box">Model: <strong>{lastBotMsg.model ?? "—"}</strong></div>
                <div className="info-box">Complexity: <strong>{lastBotMsg.complexity ?? "—"}</strong></div>
              </>
            )}
          </div>
        </div>

        {/* ── Chat Area ── */}
        <div className="chat-area-react">
          {messages.length === 0 && (
            <div className="welcome-screen">
              <div className="welcome-owl">🦉</div>
              <p className="greeting-title">How can I help you today?</p>
              <p className="greeting-subtitle">Ask anything — TAZAFA routes your query to the best model.</p>
              <div className="suggestion-chips">
                <button className="chip" onClick={() => setText("Explain quantum computing")}>Explain quantum computing</button>
                <button className="chip" onClick={() => setText("Write a Python sorting function")}>Write a Python sorting function</button>
                <button className="chip" onClick={() => setText("How to make a latte?")}>How to make a latte?</button>
              </div>
            </div>
          )}

          {messages.map((item, idx) => (
            <div key={idx} className={item.role === "user" ? "user-message" : `response-card${item.isError ? " error-card" : ""}${item.isReroute ? " reroute-card" : ""}`}>
              {item.role === "bot" ? (
                <>
                  {item.isReroute && (
                    <div className="reroute-badge">Re-routed to {item.model}</div>
                  )}
                  <p className="response-text">{item.message}</p>

                  {!item.isError && (
                    <>
                      <div className="grid-info">
                        <div className="info-card"><h4>Model</h4><p>{item.model ?? "—"}</p></div>
                        <div className="info-card"><h4>Response Time</h4><p>{item.time ?? "—"}</p></div>
                        <div className="info-card"><h4>Complexity</h4><p>{item.complexity ?? "—"}</p></div>
                        <div className="info-card"><h4>Domain</h4><p>{item.domain ?? "—"}</p></div>
                      </div>

                      {/* ── Feedback row ── */}
                      <div className="feedback-row">
                        {item.feedback === null && !item.reroutePending && (
                          <>
                            <span className="feedback-label">Was this helpful?</span>
                            <button className="feedback-btn up" title="Good response" onClick={() => handleThumbsUp(idx)}>
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            </button>
                            <button className="feedback-btn down" title="Re-route to a better model" onClick={() => handleThumbsDown(idx)}>
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                                <path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3H10z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                <path d="M17 2h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            </button>
                          </>
                        )}
                        {item.reroutePending && (
                          <span className="feedback-rerouting">Re-routing to a better model...</span>
                        )}
                        {item.feedback === "up" && (
                          <span className="feedback-given up">Marked as helpful</span>
                        )}
                        {item.feedback === "down" && !item.reroutePending && (
                          <span className="feedback-given down">Re-routed — see response below</span>
                        )}
                      </div>
                    </>
                  )}
                </>
              ) : (
                <p className="user-message-text">{item.message}</p>
              )}
            </div>
          ))}

          {loading && (
            <div className="response-card loading-card">
              <div className="typing-indicator"><span /><span /><span /></div>
              <p style={{ color: "#888", fontSize: 13, margin: 0 }}>Routing query to optimal model...</p>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* ── Input Bar ── */}
        <div className="input-bar-react">
          {error && <div className="error-banner">{error}</div>}
          <form className="input-wrapper-react" onSubmit={handleSubmit}>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything... (Enter to send, Shift+Enter for new line)"
              rows={1}
              disabled={loading}
              onInput={(e) => {
                e.target.style.height = "auto";
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
              }}
            />
            <button type="submit" className="send-btn" disabled={loading || !text.trim()} title="Send">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M12 19V5M5 12l7-7 7 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
