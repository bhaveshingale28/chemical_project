import { useEffect, useState } from "react";

const API = "http://localhost:5000";

export default function Dashboard() {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    fetch(`${API}/dataset/summary`)
      .then(r => r.json())
      .then(setSummary)
      .catch(() => setSummary(null));
  }, []);

  const stats = summary ? [
    { label: "Total Records",       val: summary.total_rows,                        color: "#58a6ff" },
    { label: "Total Features",      val: summary.total_columns,                     color: "#bc8cff" },
    { label: "Avg Material Used",   val: `${summary.avg_material_used} kg`,         color: "#f0883e" },
    { label: "Avg Waste",           val: `${summary.avg_waste} kg`,                 color: "#f85149" },
    { label: "Avg Workers Needed",  val: summary.avg_workers,                       color: "#e3b341" },
    { label: "Avg Profit",          val: `₹${Number(summary.avg_profit).toLocaleString("en-IN")}`, color: "#3fb950" },
  ] : [];

  return (
    <div>
      <div className="card">
        <p className="card-title">⚗️ Project Overview</p>
        <p style={{ color: "var(--muted)", fontSize: "13px", lineHeight: "1.7", marginBottom: "14px" }}>
          An industrial AI/ML system built to help chemical R&D companies predict
          material consumption, research waste, workforce requirements, and project
          profitability — before spending a single rupee on experiments.
        </p>

        {/* Pipeline */}
        <p style={{ fontSize: "12px", color: "var(--muted)", marginBottom: "8px", fontWeight: 600 }}>
          RESEARCH PIPELINE
        </p>
        <div className="pipeline">
          {["🇩🇪 German Import", "📦 Material Issued", "🔬 R&D / Experiments",
            "🗑️ Waste Generated", "🏭 Production", "💰 Revenue"].map((s, i, arr) => (
            <span key={i} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span className="pipe-step">{s}</span>
              {i < arr.length - 1 && <span className="pipe-arrow">→</span>}
            </span>
          ))}
        </div>
      </div>

      {/* Stats */}
      <p className="card-title" style={{ marginBottom: "12px" }}>📊 Dataset Statistics</p>
      <div className="stat-grid">
        {stats.length > 0 ? stats.map((s, i) => (
          <div className="stat-box" key={i}>
            <div className="stat-val" style={{ color: s.color }}>{s.val}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        )) : [1,2,3,4,5,6].map(i => (
          <div className="stat-box" key={i}>
            <div className="stat-val" style={{ color: "var(--bdr)" }}>—</div>
            <div className="stat-label" style={{ color: "var(--bdr)" }}>Loading...</div>
          </div>
        ))}
      </div>

      {/* 4 models */}
      <p className="card-title" style={{ marginBottom: "12px" }}>🤖 Four ML Models (XGBoost)</p>
      <div className="two-col">
        {[
          { icon:"📦", title:"Model 1 — Material Used",   desc:"Predicts how many kg of material a research project will consume based on experiments, complexity, chemical type, and project type.",            color:"#58a6ff" },
          { icon:"🗑️", title:"Model 2 — Waste (kg)",      desc:"Predicts how much material will be wasted during research trials. Helps set a waste budget before experiments begin.",                          color:"#f85149" },
          { icon:"👷", title:"Model 3 — Workers Needed",  desc:"Predicts the optimal number of scientists and technicians required for a project based on complexity, deadline, and past success rate.",        color:"#e3b341" },
          { icon:"💰", title:"Model 4 — Profit (₹)",      desc:"Predicts expected profit by modeling revenue minus material cost, labor cost, and waste cost. Core decision-making engine of the system.",       color:"#3fb950" },
        ].map((m, i) => (
          <div className="card" key={i} style={{ marginBottom: 0, borderLeft: `3px solid ${m.color}` }}>
            <p className="card-title" style={{ color: m.color }}>{m.icon} {m.title}</p>
            <p style={{ fontSize: "13px", color: "var(--muted)", lineHeight: "1.6" }}>{m.desc}</p>
          </div>
        ))}
      </div>

      {/* Features */}
      <div className="card" style={{ marginTop: "16px" }}>
        <p className="card-title">🔧 Input Features Used</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          {["Chemical Type","Project Type","Research Type","Complexity (1–10)",
            "No. of Experiments","No. of Trials","Deadline (days)","Past Success Rate",
            "Scientists","Technicians","Material Issued (kg)","Cost per Kg (₹)"].map((f, i) => (
            <span key={i} className="badge badge-blue">{f}</span>
          ))}
        </div>
      </div>

      {/* Train split */}
      <div className="card">
        <p className="card-title">📐 Train / Test Split</p>
        <div style={{ display: "flex", gap: "24px", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: "28px", fontWeight: 700, color: "#58a6ff" }}>70%</div>
            <div style={{ fontSize: "12px", color: "var(--muted)" }}>Training (560 rows)</div>
          </div>
          <div style={{ color: "var(--bdr)", fontSize: "24px" }}>|</div>
          <div>
            <div style={{ fontSize: "28px", fontWeight: 700, color: "#3fb950" }}>30%</div>
            <div style={{ fontSize: "12px", color: "var(--muted)" }}>Testing (240 rows)</div>
          </div>
          <div style={{ flex: 1 }}>
            <div className="progress-wrap">
              <div className="progress-bar" style={{ width: "70%", background: "#58a6ff" }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
