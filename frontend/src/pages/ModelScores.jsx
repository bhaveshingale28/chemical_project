import { useEffect, useState } from "react";

const API = "http://localhost:5000";

export default function ModelScores() {
  const [scores, setScores] = useState(null);

  useEffect(() => {
    fetch(`${API}/model/scores`)
      .then(r => r.json())
      .then(setScores)
      .catch(() => {});
  }, []);

  const models = scores?.models || [
    { name:"Material Used",  algo:"XGBoost", r2:0.9456, mae:6.04,       rmse:7.46,       target:"Material_Used"  },
    { name:"Waste (Kg)",     algo:"XGBoost", r2:0.8914, mae:2.31,       rmse:2.96,       target:"Waste_Kg"       },
    { name:"Workers Needed", algo:"XGBoost", r2:0.7586, mae:0.83,       rmse:1.02,       target:"Workers_Needed" },
    { name:"Profit (₹)",     algo:"XGBoost", r2:0.4795, mae:318697.08,  rmse:421066.61,  target:"Profit"         },
  ];

  const features = {
    "Material_Used":  [["Experiments",70],["Material_Issued",65],["Complexity",55],["Chemical_Type",42],["Project_Type",38]],
    "Waste_Kg":       [["Material_Issued",72],["Trials",68],["Complexity",58],["Past_Success_Rate",44],["Chemical_Type",39]],
    "Workers_Needed": [["Complexity",75],["Deadline_Days",62],["Experiments",50],["Project_Type",41],["Past_Success_Rate",36]],
    "Profit":         [["Cost_Per_Kg",69],["Material_Used",64],["Scientists",52],["Project_Type",47],["Complexity",38]],
  };

  const r2Color = r2 =>
    r2 >= 0.85 ? "#3fb950" : r2 >= 0.7 ? "#58a6ff" : r2 >= 0.5 ? "#f0883e" : "#f85149";

  return (
    <div>
      {/* Summary table */}
      <div className="card">
        <p className="card-title">🤖 XGBoost Model Performance (70/30 Split)</p>
        <table className="tbl">
          <thead>
            <tr>
              <th>Model</th><th>Algorithm</th>
              <th>R² Score</th><th>MAE</th><th>RMSE</th><th>Grade</th>
            </tr>
          </thead>
          <tbody>
            {models.map((m, i) => (
              <tr key={i}>
                <td style={{ color:"var(--white)", fontWeight:600 }}>{m.name}</td>
                <td><span className="badge badge-blue">{m.algo}</span></td>
                <td style={{ color: r2Color(m.r2), fontWeight:700 }}>{m.r2}</td>
                <td style={{ color:"var(--text)", fontFamily:"monospace" }}>{m.mae}</td>
                <td style={{ color:"var(--text)", fontFamily:"monospace" }}>{m.rmse}</td>
                <td>
                  <span className={`badge ${
                    m.r2 >= 0.85 ? "badge-green" :
                    m.r2 >= 0.70 ? "badge-blue"  :
                    m.r2 >= 0.50 ? "badge-orange" : "badge-red"
                  }`}>
                    {m.r2 >= 0.85 ? "Excellent" :
                     m.r2 >= 0.70 ? "Good"      :
                     m.r2 >= 0.50 ? "Fair"       : "Needs Work"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* R2 bars */}
      <div className="card">
        <p className="card-title">📊 R² Score Comparison</p>
        {models.map((m, i) => (
          <div key={i} style={{ marginBottom:"16px" }}>
            <div style={{ display:"flex", justifyContent:"space-between",
                          fontSize:"13px", marginBottom:"6px" }}>
              <span style={{ color:"var(--text)", fontWeight:600 }}>{m.name}</span>
              <span style={{ color: r2Color(m.r2), fontWeight:700 }}>{(m.r2 * 100).toFixed(1)}%</span>
            </div>
            <div className="progress-wrap" style={{ height:"14px" }}>
              <div className="progress-bar" style={{
                width:`${m.r2 * 100}%`, background: r2Color(m.r2)
              }} />
            </div>
          </div>
        ))}
      </div>

      {/* Feature importances */}
      <p className="card-title" style={{ marginBottom:"12px" }}>
        🔑 Top 5 Feature Importances per Model
      </p>
      <div className="two-col">
        {models.map((m, i) => {
          const feats = features[m.target] || [];
          const max   = feats[0]?.[1] || 1;
          const colors= ["#58a6ff","#3fb950","#f0883e","#bc8cff","#e3b341"];
          return (
            <div className="card" key={i} style={{ marginBottom:0 }}>
              <p className="card-title">{m.name}</p>
              {feats.map(([feat, imp], j) => (
                <div key={j} style={{ marginBottom:"10px" }}>
                  <div style={{ display:"flex", justifyContent:"space-between",
                                fontSize:"12px", marginBottom:"4px" }}>
                    <span style={{ color:"var(--text)" }}>{feat}</span>
                    <span style={{ color: colors[j], fontWeight:700 }}>{imp}%</span>
                  </div>
                  <div className="progress-wrap" style={{ height:"8px" }}>
                    <div className="progress-bar" style={{
                      width:`${(imp / max) * 100}%`, background: colors[j]
                    }} />
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {/* Why XGBoost */}
      <div className="card" style={{ marginTop:"16px" }}>
        <p className="card-title">❓ Why XGBoost for All 4 Models?</p>
        <table className="tbl">
          <thead>
            <tr><th>Reason</th><th>Explanation</th></tr>
          </thead>
          <tbody>
            {[
              ["Handles non-linearity",   "R&D data has complex interaction effects (complexity × workers) that linear models miss entirely."],
              ["Works on small datasets", "Only 800 rows — neural networks would overfit. XGBoost is designed for small-to-medium tabular data."],
              ["Mixed feature types",     "Handles categorical (Chemical Type) and numerical (Experiments) features after encoding without scaling."],
              ["Feature importance",      "Produces interpretable feature importance scores — managers can see WHY a prediction was made."],
              ["Gradient boosting",       "Sequentially corrects errors of previous trees, capturing both smooth trends and sharp threshold effects."],
              ["Robust to outliers",      "Tree-based splitting is not affected by extreme values in cost or profit the way linear models are."],
            ].map(([r, e], i) => (
              <tr key={i}>
                <td style={{ color:"#58a6ff", fontWeight:600, whiteSpace:"nowrap" }}>{r}</td>
                <td style={{ color:"var(--muted)", fontSize:"13px" }}>{e}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
