import { useState, useEffect } from "react";

const API = "http://localhost:5000";

const DEFAULT = {
  chemical_type:     "Red Pigment",
  project_type:      "Aerospace",
  research_type:     "Formulation",
  complexity:        5,
  experiments:       10,
  trials:            8,
  deadline_days:     30,
  past_success_rate: 0.75,
  scientists:        3,
  technicians:       2,
  material_issued:   120,
  cost_per_kg:       5000,
  target_margin:     25,
};

export default function Predict() {
  const [options, setOptions]   = useState({ chemicals:[], projects:[], research:[] });
  const [form,    setForm]      = useState(DEFAULT);
  const [result,  setResult]    = useState(null);
  const [loading, setLoading]   = useState(false);
  const [error,   setError]     = useState("");

  useEffect(() => {
    fetch(`${API}/options`).then(r => r.json()).then(setOptions).catch(() => {});
  }, []);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: isNaN(value) ? value : Number(value) }));
  };

  const handleSubmit = async () => {
    setLoading(true); setError(""); setResult(null);
    try {
      const res  = await fetch(`${API}/predict/all`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(form),
      });
      const data = await res.json();
      if (data.error) setError(data.error);
      else setResult(data);
    } catch {
      setError("Could not reach API. Make sure Flask is running on port 5000.");
    }
    setLoading(false);
  };

  const selField = (name, label, optList) => (
    <div className="form-group" key={name}>
      <label>{label}</label>
      <select name={name} value={form[name]} onChange={handleChange}>
        {optList.map(o => <option key={o}>{o}</option>)}
      </select>
    </div>
  );

  const numField = (name, label, min, max, step=1) => (
    <div className="form-group" key={name}>
      <label>{label}</label>
      <input type="number" name={name} value={form[name]}
             min={min} max={max} step={step} onChange={handleChange} />
    </div>
  );

  const fmt = (n) => Number(n).toLocaleString("en-IN");

  return (
    <div>
      <div className="card">
        <p className="card-title">🔮 Predict All 4 Models</p>
        <p style={{ fontSize: "13px", color: "var(--muted)", marginBottom: "18px" }}>
          Fill in your project details. All four XGBoost models run simultaneously
          and return predictions + a Go / No-Go recommendation.
        </p>

        {/* Form */}
        <div className="form-grid">
          {selField("chemical_type",  "Chemical Type",   options.chemicals)}
          {selField("project_type",   "Project Type",    options.projects)}
          {selField("research_type",  "Research Type",   options.research)}
          {numField("complexity",        "Complexity (1–10)",      1,   10)}
          {numField("experiments",       "No. of Experiments",     1,   50)}
          {numField("trials",            "No. of Trials",          1,   40)}
          {numField("deadline_days",     "Deadline (days)",        1,  180)}
          {numField("past_success_rate", "Past Success Rate",   0.1,    1, 0.01)}
          {numField("scientists",        "Scientists",             1,   15)}
          {numField("technicians",       "Technicians",            1,   10)}
          {numField("material_issued",   "Material Issued (kg)",   10, 500)}
          {numField("cost_per_kg",       "Cost per Kg (₹)",      500,20000, 100)}
          {numField("target_margin",     "Target Margin (%)",       5,   60)}
        </div>

        <button className="btn" onClick={handleSubmit} disabled={loading}>
          {loading ? "⏳ Predicting..." : "🚀 Run All 4 Models"}
        </button>
      </div>

      {error && <div className="alert alert-red">❌ {error}</div>}

      {result && (
        <div>
          {/* Go / No-Go */}
          <div className="card" style={{
            borderLeft: `4px solid ${result.go_no_go === "GO" ? "var(--green)" : "var(--red)"}` }}>
            <p className="card-title">Decision</p>
            <span className={`badge ${result.go_no_go === "GO" ? "badge-green" : "badge-red"}`}
                  style={{ fontSize: "16px", padding: "8px 24px" }}>
              {result.go_no_go === "GO" ? "✅ GO — Project is viable" : "❌ NO-GO — Exceeds waste/profit threshold"}
            </span>
          </div>

          {/* Results grid */}
          <div className="result-grid">
            <div className="result-box" style={{ borderTop: "3px solid #58a6ff" }}>
              <div className="r-label">📦 Material Used</div>
              <div className="r-val" style={{ color: "#58a6ff" }}>{result.material_used_kg} kg</div>
            </div>
            <div className="result-box" style={{ borderTop: "3px solid #f85149" }}>
              <div className="r-label">🗑️ Expected Waste</div>
              <div className="r-val" style={{ color: "#f85149" }}>{result.waste_kg} kg</div>
            </div>
            <div className="result-box" style={{ borderTop: "3px solid #e3b341" }}>
              <div className="r-label">👷 Workers Needed</div>
              <div className="r-val" style={{ color: "#e3b341" }}>{result.workers_needed}</div>
            </div>
            <div className="result-box" style={{ borderTop: "3px solid #3fb950" }}>
              <div className="r-label">💰 Expected Profit</div>
              <div className="r-val" style={{ color: result.profit > 0 ? "#3fb950" : "#f85149" }}>
                ₹{fmt(result.profit)}
              </div>
            </div>
            <div className="result-box" style={{ borderTop: "3px solid #f0883e" }}>
              <div className="r-label">⚠️ Max Waste Allowed</div>
              <div className="r-val" style={{ color: "#f0883e" }}>{result.max_waste_allowed} kg</div>
            </div>
            <div className="result-box" style={{ borderTop: "3px solid #bc8cff" }}>
              <div className="r-label">📈 Revenue Estimate</div>
              <div className="r-val" style={{ color: "#bc8cff" }}>₹{fmt(result.revenue_estimate)}</div>
            </div>
          </div>

          {/* Waste analysis */}
          <div className="card">
            <p className="card-title">🗑️ Waste Analysis</p>
            <div style={{ marginBottom: "10px" }}>
              <div style={{ display:"flex", justifyContent:"space-between",
                            fontSize:"12px", color:"var(--muted)", marginBottom:"6px" }}>
                <span>Expected Waste: <b style={{ color:"#f85149" }}>{result.waste_kg} kg</b></span>
                <span>Max Allowed: <b style={{ color:"#f0883e" }}>{result.max_waste_allowed} kg</b></span>
              </div>
              <div className="progress-wrap">
                <div className="progress-bar" style={{
                  width: `${Math.min(100, (result.waste_kg / Math.max(result.max_waste_allowed, 1)) * 100)}%`,
                  background: result.waste_kg <= result.max_waste_allowed ? "#3fb950" : "#f85149"
                }} />
              </div>
            </div>
            {result.waste_kg > result.max_waste_allowed
              ? <div className="alert alert-red">⚠️ Waste exceeds allowed limit by {(result.waste_kg - result.max_waste_allowed).toFixed(2)} kg. Reduce trials or material issued.</div>
              : <div className="alert alert-green">✅ Waste is within budget. {(result.max_waste_allowed - result.waste_kg).toFixed(2)} kg buffer remaining.</div>
            }
          </div>
        </div>
      )}
    </div>
  );
}
