import React, { useState, useEffect } from "react";
import "./Home.css";
import { Link } from "react-router-dom";
import { isAuthenticated } from "../utils/auth";

const PIPELINE_STEPS = [
  {
    icon: "💬",
    label: "User Query",
    detail: "You type a question",
    color: "#a569bd",
  },
  {
    icon: "🔢",
    label: "MiniLM Embed",
    detail: "384-dim vector",
    color: "#2980b9",
  },
  {
    icon: "🏷️",
    label: "Domain + Complexity",
    detail: "Classify the query",
    color: "#16a085",
  },
  {
    icon: "🌲",
    label: "Random Forest",
    detail: "386 features → model",
    color: "#d35400",
  },
  {
    icon: "🤖",
    label: "Ollama Model",
    detail: "Best model answers",
    color: "#27ae60",
  },
];

const features = [
  {
    title: "Random Forest Router",
    desc: "A trained RF classifier takes your query's 384-dim embedding + domain + complexity and predicts the best model — no guessing.",
  },
  {
    title: "MiniLM Embeddings",
    desc: "Every query is converted to a 384-dimensional semantic vector by a locally-running MiniLM model before routing.",
  },
  {
    title: "Right Model, Every Time",
    desc: "Simple queries go to lightweight models. Complex or code-heavy ones get routed to specialized models automatically.",
  },
  {
    title: "Full Transparency",
    desc: "See every step: embedding → domain → complexity → RF decision → model call. Nothing is a black box.",
  },
];

function AnimatedPipeline() {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setActiveStep((s) => (s + 1) % PIPELINE_STEPS.length);
    }, 1400);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="pipeline-card">
      <div className="pipeline-header">
        <span className="pipeline-dot red" />
        <span className="pipeline-dot yellow" />
        <span className="pipeline-dot green" />
        <span className="pipeline-title">TAZAFA Routing Pipeline</span>
      </div>

      <div className="pipeline-body">
        {PIPELINE_STEPS.map((step, i) => (
          <React.Fragment key={i}>
            <div className={`pipeline-step ${i === activeStep ? "active" : ""} ${i < activeStep ? "done" : ""}`}>
              <div className="pipeline-step-icon" style={{ background: i <= activeStep ? step.color : "#e8e8e8" }}>
                {i < activeStep ? "✓" : step.icon}
              </div>
              <div className="pipeline-step-text">
                <div className="pipeline-step-label">{step.label}</div>
                <div className="pipeline-step-detail">{step.detail}</div>
              </div>
              {i === activeStep && <div className="pipeline-pulse" style={{ background: step.color }} />}
            </div>
            {i < PIPELINE_STEPS.length - 1 && (
              <div className={`pipeline-connector ${i < activeStep ? "done" : ""}`} />
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="pipeline-footer">
        <span className="pipeline-badge" style={{ background: PIPELINE_STEPS[activeStep].color }}>
          {PIPELINE_STEPS[activeStep].label}
        </span>
        <span className="pipeline-footer-text">processing...</span>
      </div>
    </div>
  );
}

export default function Home() {
  const loggedIn = isAuthenticated();
  const startDest = loggedIn ? "/chat" : "/auth";

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero-section">
        <div className="hero-bg" />
        <div className="container">
          <div className="hero-content">
            <div className="hero-badge">ML-Powered Query Routing</div>
            <h1 className="hero-title">
              Route Smarter.<br />
              <span className="hero-gradient">Pay Less.</span>
            </h1>
            <p className="hero-subtitle">
              TAZAFA embeds your query with MiniLM, classifies its domain and
              complexity, then uses a trained Random Forest to pick the optimal
              Ollama model — automatically.
            </p>
            <div className="hero-actions">
              <Link to={startDest} className="btn-hero-primary">
                {loggedIn ? "Open Chat →" : "Get Started Free →"}
              </Link>
              <Link to="/agents" className="btn-hero-secondary">
                View Models
              </Link>
            </div>
          </div>

          <div className="hero-demo">
            <AnimatedPipeline />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="howitworks-section">
        <div className="container">
          <h2 className="section-title">How It Works</h2>
          <p className="section-subtitle">
            Six steps from your question to the best possible answer.
          </p>
          <div className="steps-row">
            {[
              { n: "1", color: "#a569bd", title: "You ask a question",     desc: "Any query — code, science, general knowledge, anything." },
              { n: "2", color: "#2980b9", title: "MiniLM embeds it",       desc: "The query is converted to a 384-dimensional semantic vector locally." },
              { n: "3", color: "#16a085", title: "Domain & complexity",    desc: "Classifiers label the domain (e.g. programming) and complexity (simple / medium / complex)." },
              { n: "4", color: "#d35400", title: "Random Forest decides",  desc: "A trained RF takes the 394-feature vector and predicts which model should answer." },
              { n: "5", color: "#27ae60", title: "Ollama model answers",   desc: "The chosen model generates the response locally on your machine." },
              { n: "6", color: "#c0392b", title: "Response + routing info",desc: "You get the answer plus model used, confidence score, domain, and complexity." },
            ].map((s) => (
              <div className="step-card" key={s.n} style={{ borderTop: `3px solid ${s.color}` }}>
                <div className="step-number" style={{ background: s.color }}>{s.n}</div>
                <h3 style={{ color: s.color }}>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="container">
          <h2 className="section-title">Why TAZAFA?</h2>
          <p className="section-subtitle">
            Stop using one model for everything. Let the RF router pick the right tool.
          </p>
          <div className="features-grid">
            {features.map((f) => (
              <div className="feature-card" key={f.title}>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <h2>Ready to route smarter?</h2>
            <p>Create a free account and start chatting in seconds.</p>
            <Link to={startDest} className="btn-hero-primary">
              {loggedIn ? "Open Chat →" : "Start for Free →"}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
