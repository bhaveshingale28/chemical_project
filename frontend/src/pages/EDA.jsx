export default function EDA() {
  const chemicals = ["Gold Metallic","Silver Metallic","Black Carbon",
                     "Red Pigment","Green Pigment","Blue Pigment",
                     "Yellow Pigment","White Base"];
  const wasteVals = [28.4, 25.1, 18.9, 16.2, 15.8, 14.3, 13.7, 11.2];

  const projects  = ["Aerospace","Marine","Metro","Automotive","Industrial"];
  const matVals   = [142, 118, 105, 98, 87];

  const insights = [
    { icon:"🥇", color:"#e3b341", title:"Gold & Silver Metallics waste the most",
      desc:"Metallic pigments require precise ratios. Even small formulation errors waste 25–30% more material than standard pigments." },
    { icon:"✈️", color:"#58a6ff", title:"Aerospace consumes the highest material",
      desc:"Aerospace coatings demand multi-layer formulations with strict adhesion and UV-resistance tests, driving material usage up by ~40%." },
    { icon:"🔬", color:"#3fb950", title:"Experiments are the strongest predictor",
      desc:"Each additional experiment adds ~4.2 kg of material consumption on average. Reducing trial count is the fastest way to cut costs." },
    { icon:"⏰", color:"#f0883e", title:"Tight deadlines increase workers needed",
      desc:"Projects with deadlines under 20 days require 1.2 extra workers on average due to parallel workstreams." },
    { icon:"📈", color:"#bc8cff", title:"High complexity + low workers = more waste",
      desc:"When complexity > 7 and team size < 3, waste increases by 35% due to overloaded researchers making more formulation errors." },
    { icon:"💰", color:"#f85149", title:"Aerospace & Metro have widest profit variance",
      desc:"These project types have the highest revenue ceiling but also the highest risk — a single failed batch can flip profit to loss." },
  ];

  const maxWaste = Math.max(...wasteVals);
  const maxMat   = Math.max(...matVals);

  return (
    <div>
      {/* Chart 1 — Waste by Chemical */}
      <div className="card">
        <p className="card-title">📊 Avg Waste (kg) by Chemical Type</p>
        <div style={{ display:"flex", flexDirection:"column", gap:"10px" }}>
          {chemicals.map((c, i) => (
            <div key={i}>
              <div style={{ display:"flex", justifyContent:"space-between",
                            fontSize:"12px", marginBottom:"4px" }}>
                <span style={{ color:"var(--text)" }}>{c}</span>
                <span style={{ color:"#f85149", fontWeight:700 }}>{wasteVals[i]} kg</span>
              </div>
              <div className="progress-wrap">
                <div className="progress-bar" style={{
                  width: `${(wasteVals[i] / maxWaste) * 100}%`,
                  background: i < 2 ? "#f85149" : i < 4 ? "#f0883e" : "#58a6ff"
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chart 2 — Material by Project */}
      <div className="card">
        <p className="card-title">📦 Avg Material Used (kg) by Project Type</p>
        <div style={{ display:"flex", flexDirection:"column", gap:"10px" }}>
          {projects.map((p, i) => (
            <div key={i}>
              <div style={{ display:"flex", justifyContent:"space-between",
                            fontSize:"12px", marginBottom:"4px" }}>
                <span style={{ color:"var(--text)" }}>{p}</span>
                <span style={{ color:"#58a6ff", fontWeight:700 }}>{matVals[i]} kg</span>
              </div>
              <div className="progress-wrap">
                <div className="progress-bar" style={{
                  width: `${(matVals[i] / maxMat) * 100}%`,
                  background: "#58a6ff"
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chart 3 — Complexity vs Waste table */}
      <div className="card">
        <p className="card-title">🔬 Complexity vs Avg Waste (kg)</p>
        <table className="tbl">
          <thead>
            <tr>
              <th>Complexity Level</th>
              <th>Avg Waste (kg)</th>
              <th>Avg Workers</th>
              <th>Risk Level</th>
            </tr>
          </thead>
          <tbody>
            {[
              [1,2,  4.2,  1.8, "Low"],
              [3,4,  8.7,  2.4, "Low"],
              [5,6,  14.3, 3.1, "Medium"],
              [7,8,  21.6, 4.2, "High"],
              [9,10, 31.4, 5.8, "Very High"],
            ].map(([a, b, w, wk, risk], i) => (
              <tr key={i}>
                <td style={{ color:"var(--text)" }}>{a} – {b}</td>
                <td style={{ color:"#f85149", fontWeight:600 }}>{w} kg</td>
                <td style={{ color:"#e3b341" }}>{wk}</td>
                <td>
                  <span className={`badge ${
                    risk === "Low"       ? "badge-green"  :
                    risk === "Medium"    ? "badge-orange" :
                    risk === "High"      ? "badge-red"    : "badge-red"
                  }`}>{risk}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Chart 4 — Profit by project */}
      <div className="card">
        <p className="card-title">💰 Avg Profit (₹) by Project Type</p>
        {[
          ["Aerospace",  1820000, "#3fb950"],
          ["Metro",      1450000, "#3fb950"],
          ["Marine",      980000, "#58a6ff"],
          ["Automotive",  740000, "#f0883e"],
          ["Industrial",  310000, "#f85149"],
        ].map(([p, v, c], i) => (
          <div key={i} style={{ marginBottom:"12px" }}>
            <div style={{ display:"flex", justifyContent:"space-between",
                          fontSize:"12px", marginBottom:"4px" }}>
              <span style={{ color:"var(--text)" }}>{p}</span>
              <span style={{ color: c, fontWeight:700 }}>
                ₹{Number(v).toLocaleString("en-IN")}
              </span>
            </div>
            <div className="progress-wrap">
              <div className="progress-bar" style={{
                width: `${(v / 1820000) * 100}%`, background: c
              }} />
            </div>
          </div>
        ))}
      </div>

      {/* Key Insights */}
      <p className="card-title" style={{ marginBottom:"12px" }}>💡 Key EDA Insights</p>
      <div className="two-col">
        {insights.map((ins, i) => (
          <div className="card" key={i} style={{ borderLeft:`3px solid ${ins.color}`, marginBottom:0 }}>
            <p className="card-title" style={{ color: ins.color }}>
              {ins.icon} {ins.title}
            </p>
            <p style={{ fontSize:"13px", color:"var(--muted)", lineHeight:"1.6" }}>
              {ins.desc}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
