import { useState } from "react";

export default function ProfitOptimizer() {
  const [vals, setVals] = useState({
    revenue:       2000000,
    cost_per_kg:   5000,
    material_used: 120,
    labor_cost:    87000,
    target_margin: 25,
    waste_kg:      15,
  });

  const set = (k, v) => setVals(p => ({ ...p, [k]: Number(v) }));

  const material_cost  = vals.material_used * vals.cost_per_kg;
  const waste_cost     = vals.waste_kg * vals.cost_per_kg * 0.6;
  const total_cost     = material_cost + vals.labor_cost + waste_cost;
  const profit         = vals.revenue - total_cost;
  const margin         = ((profit / vals.revenue) * 100).toFixed(1);
  const target_profit  = vals.revenue * (vals.target_margin / 100);
  const max_waste      = Math.max(0,
    (vals.revenue * (1 - vals.target_margin / 100) - material_cost - vals.labor_cost)
    / (vals.cost_per_kg * 0.6)
  ).toFixed(2);
  const is_viable = profit >= target_profit;

  const fmt  = n => "₹" + Number(n.toFixed(0)).toLocaleString("en-IN");
  const pct  = (a, b) => ((a / b) * 100).toFixed(1);

  // Waterfall data
  const waterfall = [
    { label:"Revenue",       val: vals.revenue,     color:"#3fb950", positive: true  },
    { label:"Material Cost", val:-material_cost,     color:"#f85149", positive: false },
    { label:"Labor Cost",    val:-vals.labor_cost,   color:"#f0883e", positive: false },
    { label:"Waste Cost",    val:-waste_cost,         color:"#e3b341", positive: false },
    { label:"Net Profit",    val: profit,             color: profit>0?"#3fb950":"#f85149", positive: profit>0 },
  ];
  const maxAbs = Math.max(...waterfall.map(w => Math.abs(w.val)));

  const sliders = [
    { key:"revenue",       label:"Revenue (₹)",           min:100000,  max:5000000, step:50000  },
    { key:"cost_per_kg",   label:"Cost per Kg (₹)",       min:500,     max:15000,   step:100    },
    { key:"material_used", label:"Material Used (kg)",    min:10,      max:400,     step:5      },
    { key:"labor_cost",    label:"Labor Cost (₹)",        min:10000,   max:500000,  step:5000   },
    { key:"target_margin", label:"Target Margin (%)",     min:5,       max:60,      step:1      },
    { key:"waste_kg",      label:"Waste (kg)",            min:0,       max:100,     step:0.5    },
  ];

  return (
    <div>
      <div className="two-col">
        {/* Sliders */}
        <div className="card">
          <p className="card-title">🎚️ Adjust Parameters</p>
          {sliders.map(s => (
            <div key={s.key} style={{ marginBottom:"18px" }}>
              <div style={{ display:"flex", justifyContent:"space-between",
                            fontSize:"12px", marginBottom:"6px" }}>
                <label style={{ color:"var(--muted)", fontWeight:600 }}>{s.label}</label>
                <span style={{ color:"var(--white)", fontWeight:700 }}>
                  {s.key === "revenue" || s.key === "labor_cost"
                    ? fmt(vals[s.key])
                    : s.key === "cost_per_kg"
                    ? `₹${vals[s.key].toLocaleString("en-IN")}`
                    : s.key === "target_margin"
                    ? `${vals[s.key]}%`
                    : s.key === "waste_kg"
                    ? `${vals[s.key]} kg`
                    : vals[s.key]}
                </span>
              </div>
              <input type="range"
                min={s.min} max={s.max} step={s.step}
                value={vals[s.key]}
                onChange={e => set(s.key, e.target.value)}
              />
            </div>
          ))}
        </div>

        {/* Live results */}
        <div>
          {/* Profit card */}
          <div className="card" style={{
            borderLeft:`4px solid ${profit > 0 ? "var(--green)" : "var(--red)"}` }}>
            <p className="card-title">💰 Net Profit</p>
            <div style={{ fontSize:"32px", fontWeight:700,
                          color: profit > 0 ? "var(--green)" : "var(--red)" }}>
              {fmt(profit)}
            </div>
            <div style={{ fontSize:"13px", color:"var(--muted)", marginTop:"6px" }}>
              Margin: <b style={{ color: Number(margin) >= vals.target_margin ? "var(--green)" : "var(--red)" }}>
                {margin}%
              </b>
              &nbsp;|&nbsp; Target: <b style={{ color:"var(--blue)" }}>{vals.target_margin}%</b>
            </div>
            <div style={{ marginTop:"10px" }}>
              <span className={`badge ${is_viable ? "badge-green" : "badge-red"}`}>
                {is_viable ? "✅ Viable" : "❌ Below Target Margin"}
              </span>
            </div>
          </div>

          {/* Stat boxes */}
          <div className="stat-grid" style={{ marginBottom:"16px" }}>
            <div className="stat-box">
              <div className="stat-val" style={{ color:"#f85149", fontSize:"16px" }}>{fmt(material_cost)}</div>
              <div className="stat-label">Material Cost</div>
            </div>
            <div className="stat-box">
              <div className="stat-val" style={{ color:"#f0883e", fontSize:"16px" }}>{fmt(vals.labor_cost)}</div>
              <div className="stat-label">Labor Cost</div>
            </div>
            <div className="stat-box">
              <div className="stat-val" style={{ color:"#e3b341", fontSize:"16px" }}>{fmt(waste_cost)}</div>
              <div className="stat-label">Waste Cost</div>
            </div>
          </div>

          {/* Max waste box */}
          <div className="card" style={{ borderLeft:"3px solid var(--orange)" }}>
            <p className="card-title" style={{ color:"var(--orange)" }}>⚠️ Max Allowable Waste</p>
            <div style={{ fontSize:"28px", fontWeight:700, color:"var(--orange)" }}>
              {max_waste} kg
            </div>
            <div style={{ fontSize:"12px", color:"var(--muted)", marginTop:"4px" }}>
              at {vals.target_margin}% target margin
            </div>
            {vals.waste_kg > Number(max_waste)
              ? <div className="alert alert-red" style={{ marginTop:"10px" }}>
                  ❌ Current waste ({vals.waste_kg} kg) exceeds limit by {(vals.waste_kg - max_waste).toFixed(2)} kg
                </div>
              : <div className="alert alert-green" style={{ marginTop:"10px" }}>
                  ✅ {(Number(max_waste) - vals.waste_kg).toFixed(2)} kg of waste budget remaining
                </div>
            }
          </div>
        </div>
      </div>

      {/* Waterfall chart */}
      <div className="card">
        <p className="card-title">📊 Profit Waterfall</p>
        {waterfall.map((w, i) => (
          <div key={i} style={{ marginBottom:"12px" }}>
            <div style={{ display:"flex", justifyContent:"space-between",
                          fontSize:"13px", marginBottom:"5px" }}>
              <span style={{ color:"var(--text)", fontWeight: i === 4 ? 700 : 400 }}>
                {w.label}
              </span>
              <span style={{ color: w.color, fontWeight:700 }}>
                {w.positive ? "+" : ""}{fmt(w.val)}
              </span>
            </div>
            <div className="progress-wrap" style={{ height: i === 4 ? "14px" : "10px" }}>
              <div className="progress-bar" style={{
                width:`${(Math.abs(w.val) / maxAbs) * 100}%`,
                background: w.color
              }} />
            </div>
          </div>
        ))}
      </div>

      {/* Cost breakdown % */}
      <div className="card">
        <p className="card-title">🥧 Cost Breakdown</p>
        <div style={{ display:"flex", gap:"20px", flexWrap:"wrap" }}>
          {[
            { label:"Material Cost", val: pct(material_cost, vals.revenue), color:"#f85149" },
            { label:"Labor Cost",    val: pct(vals.labor_cost, vals.revenue), color:"#f0883e" },
            { label:"Waste Cost",    val: pct(waste_cost, vals.revenue),      color:"#e3b341" },
            { label:"Net Profit",    val: margin,                              color: profit>0?"#3fb950":"#f85149" },
          ].map((c, i) => (
            <div key={i} style={{ textAlign:"center", minWidth:"100px" }}>
              <div style={{ fontSize:"24px", fontWeight:700, color: c.color }}>{c.val}%</div>
              <div style={{ fontSize:"11px", color:"var(--muted)" }}>{c.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
