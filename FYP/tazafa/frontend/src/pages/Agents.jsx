import React, { useState, useEffect } from "react";
import "./Agents.css";
import { modelsAPI } from "../utils/api";

export default function Agents() {
  const [models,  setModels]  = useState([]);
  const [filter,  setFilter]  = useState("all");
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  useEffect(() => {
    modelsAPI.list()
      .then((res) => setModels(res.data))
      .catch(() => setError("Could not load models from server."))
      .finally(() => setLoading(false));
  }, []);

  const complexityFilters = ["all", "simple", "medium", "complex"];

  const filtered = filter === "all"
    ? models
    : models.filter((m) => m.complexity === filter);

  return (
    <div className="agents-page">
      <div className="agents-hero">
        <div className="container">
          <h1>AI Model Lineup</h1>
          <p>
            TAZAFA intelligently routes your queries to the best model based on
            complexity, domain, and cost-performance metrics.
          </p>
        </div>
      </div>

      <div className="container">
        {/* Filter Bar */}
        <div className="filter-bar">
          <span className="filter-label">Filter by complexity:</span>
          {complexityFilters.map((f) => (
            <button
              key={f}
              className={`filter-btn ${filter === f ? "active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {loading && <p style={{ color: "#888", textAlign: "center", padding: "2rem" }}>Loading models...</p>}
        {error   && <p style={{ color: "#e74c3c", textAlign: "center", padding: "2rem" }}>{error}</p>}

        {/* Model Grid */}
        {!loading && !error && (
          <div className="agents-grid">
            {filtered.map((model) => (
              <div className="agent-card card" key={model.id}>
                <div className="agent-icon">{model.icon}</div>
                <h3 className="agent-name">{model.name}</h3>
                <p className="agent-description">{model.description}</p>

                <div className="agent-stats">
                  <div className="agent-stat">
                    <span className="stat-label">Complexity</span>
                    <span className={`complexity-badge ${model.complexity}`}>
                      {model.complexity}
                    </span>
                  </div>
                </div>

                <div className="agent-tags">
                  {(model.tags || []).map((t) => (
                    <span className="tag" key={t}>{t}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
