import { useState } from "react";
import Dashboard from "./pages/Dashboard";
import Predict from "./pages/Predict";
import EDA from "./pages/EDA";
import ModelScores from "./pages/ModelScores";
import ProfitOptimizer from "./pages/ProfitOptimizer";
import "./App.css";

const TABS = [
  { id: "dashboard",  label: "📊 Overview"         },
  { id: "predict",    label: "🔮 Predict"           },
  { id: "eda",        label: "📈 EDA Charts"        },
  { id: "models",     label: "🤖 Model Scores"      },
  { id: "profit",     label: "💰 Profit Optimizer"  },
];

export default function App() {
  const [tab, setTab] = useState("dashboard");

  const render = () => {
    switch (tab) {
      case "dashboard": return <Dashboard />;
      case "predict":   return <Predict />;
      case "eda":       return <EDA />;
      case "models":    return <ModelScores />;
      case "profit":    return <ProfitOptimizer />;
      default:          return <Dashboard />;
    }
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-left">
          <span className="logo">⚗️</span>
          <div>
            <h1 className="header-title">ChemResearch ML Dashboard</h1>
            <p className="header-sub">R&amp;D Resource Optimizer — XGBoost Powered</p>
          </div>
        </div>
        <div className="header-badge">🟢 API Connected</div>
      </header>

      {/* Tabs */}
      <nav className="tabs">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`tab-btn ${tab === t.id ? "active" : ""}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {/* Page */}
      <main className="main">{render()}</main>
    </div>
  );
}
