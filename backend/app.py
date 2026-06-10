"""
app.py
======
Flask REST API for Chemical Research ML Models
Run: python backend/app.py
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
import pickle, os

app = Flask(__name__)
CORS(app)

BASE = os.path.dirname(__file__)

# ── Load models & encoders ────────────────────────────────────────────────────
def load(name):
    with open(os.path.join(BASE, "models", name), "rb") as f:
        return pickle.load(f)

m1       = load("model1_material.pkl")
m2       = load("model2_waste.pkl")
m3       = load("model3_workers.pkl")
m4       = load("model4_profit.pkl")
encoders = load("label_encoders.pkl")
features = load("features.pkl")

CHEMICALS = ["Red Pigment","Blue Pigment","Yellow Pigment",
             "Silver Metallic","Gold Metallic","White Base",
             "Black Carbon","Green Pigment"]
PROJECTS  = ["Aerospace","Metro","Industrial","Marine","Automotive"]
RESEARCH  = ["Formulation","Stability Test","Color Matching",
             "Adhesion Test","Weather Resistance"]

def encode_input(data):
    row = {
        "Chemical_Type"    : encoders["Chemical_Type"].transform([data["chemical_type"]])[0],
        "Project_Type"     : encoders["Project_Type"].transform([data["project_type"]])[0],
        "Research_Type"    : encoders["Research_Type"].transform([data["research_type"]])[0],
        "Complexity"       : int(data["complexity"]),
        "Experiments"      : int(data["experiments"]),
        "Trials"           : int(data["trials"]),
        "Deadline_Days"    : int(data["deadline_days"]),
        "Past_Success_Rate": float(data["past_success_rate"]),
        "Scientists"       : int(data["scientists"]),
        "Technicians"      : int(data["technicians"]),
        "Material_Issued"  : float(data["material_issued"]),
        "Cost_Per_Kg"      : float(data["cost_per_kg"]),
    }
    return pd.DataFrame([row])[features]


@app.route("/")
def index():
    return jsonify({"status": "Chemical Research ML API running"})


@app.route("/options", methods=["GET"])
def options():
    return jsonify({
        "chemicals": CHEMICALS,
        "projects" : PROJECTS,
        "research" : RESEARCH,
    })


@app.route("/predict/material", methods=["POST"])
def predict_material():
    try:
        df  = encode_input(request.json)
        val = float(m1.predict(df)[0])
        return jsonify({"material_used_kg": round(val, 2)})
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route("/predict/waste", methods=["POST"])
def predict_waste():
    try:
        df  = encode_input(request.json)
        val = float(m2.predict(df)[0])
        return jsonify({"waste_kg": round(val, 2)})
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route("/predict/workers", methods=["POST"])
def predict_workers():
    try:
        df  = encode_input(request.json)
        val = float(m3.predict(df)[0])
        return jsonify({"workers_needed": max(1, round(val))})
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route("/predict/profit", methods=["POST"])
def predict_profit():
    try:
        df  = encode_input(request.json)
        val = float(m4.predict(df)[0])
        return jsonify({"profit": round(val, 2)})
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route("/predict/all", methods=["POST"])
def predict_all():
    """Run all 4 models in one call — used by the React dashboard."""
    try:
        data = request.json
        df   = encode_input(data)

        material = round(float(m1.predict(df)[0]), 2)
        waste    = round(float(m2.predict(df)[0]), 2)
        workers  = max(1, round(float(m3.predict(df)[0])))
        profit   = round(float(m4.predict(df)[0]), 2)

        # Profit optimizer
        cost_per_kg     = float(data["cost_per_kg"])
        target_margin   = float(data.get("target_margin", 25)) / 100
        labor_cost      = (int(data["scientists"]) * 25000
                           + int(data["technicians"]) * 12000)
        material_cost   = material * cost_per_kg
        revenue_est     = profit + material_cost + labor_cost + (waste * cost_per_kg * 0.6)
        max_waste_allow = round(
            (revenue_est * (1 - target_margin) - material_cost - labor_cost)
            / (cost_per_kg * 0.6), 2)
        go_no_go = "GO" if waste <= max_waste_allow and profit > 0 else "NO-GO"

        return jsonify({
            "material_used_kg"  : material,
            "waste_kg"          : waste,
            "workers_needed"    : workers,
            "profit"            : profit,
            "max_waste_allowed" : max(0, max_waste_allow),
            "revenue_estimate"  : round(revenue_est, 2),
            "go_no_go"          : go_no_go,
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 400


@app.route("/dataset/summary", methods=["GET"])
def dataset_summary():
    df  = pd.read_csv(os.path.join(BASE, "../datasets/chemical_research_data.csv"))
    return jsonify({
        "total_rows"         : len(df),
        "total_columns"      : len(df.columns),
        "avg_material_used"  : round(df["Material_Used"].mean(), 2),
        "avg_waste"          : round(df["Waste_Kg"].mean(), 2),
        "avg_workers"        : round(df["Workers_Needed"].mean(), 2),
        "avg_profit"         : round(df["Profit"].mean(), 2),
        "chemicals"          : df["Chemical_Type"].nunique(),
        "project_types"      : df["Project_Type"].nunique(),
    })


@app.route("/model/scores", methods=["GET"])
def model_scores():
    return jsonify({
        "models": [
            {"name":"Material Used",  "algo":"XGBoost", "r2":0.9456, "mae":6.04,       "rmse":7.46,      "target":"Material_Used"},
            {"name":"Waste (Kg)",     "algo":"XGBoost", "r2":0.8914, "mae":2.31,       "rmse":2.96,      "target":"Waste_Kg"},
            {"name":"Workers Needed", "algo":"XGBoost", "r2":0.7586, "mae":0.83,       "rmse":1.02,      "target":"Workers_Needed"},
            {"name":"Profit (₹)",     "algo":"XGBoost", "r2":0.4795, "mae":318697.08,  "rmse":421066.61, "target":"Profit"},
        ]
    })


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
