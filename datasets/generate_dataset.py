"""
generate_dataset.py
====================
Generates synthetic dataset for all 4 ML models:
  1. Material Usage Prediction
  2. Waste Prediction
  3. Workers Needed Prediction
  4. Profit Prediction

Run: python datasets/generate_dataset.py
"""

import numpy as np
import pandas as pd

np.random.seed(42)
N = 800

CHEMICALS    = ["Red Pigment","Blue Pigment","Yellow Pigment",
                "Silver Metallic","Gold Metallic","White Base",
                "Black Carbon","Green Pigment"]
PROJECTS     = ["Aerospace","Metro","Industrial","Marine","Automotive"]
RESEARCH     = ["Formulation","Stability Test","Color Matching",
                "Adhesion Test","Weather Resistance"]
COMPLEXITY   = np.random.randint(1, 11, N)
EXPERIMENTS  = np.random.randint(3, 25, N)
TRIALS       = np.random.randint(2, 20, N)
DEADLINE     = np.random.randint(7, 90, N)       # days
PAST_SUCCESS = np.round(np.random.uniform(0.4, 0.98, N), 2)
SCIENTISTS   = np.random.randint(1, 8, N)
TECHNICIANS  = np.random.randint(1, 6, N)

chem_idx     = np.random.randint(0, len(CHEMICALS), N)
proj_idx     = np.random.randint(0, len(PROJECTS),  N)
res_idx      = np.random.randint(0, len(RESEARCH),  N)

# ── Target 1: Material Used (kg) ─────────────────────────────────────────────
material_base = (
    40
    + EXPERIMENTS * 4.2
    + COMPLEXITY  * 3.5
    + (chem_idx == 3) * 18   # Silver Metallic uses more
    + (chem_idx == 4) * 22   # Gold Metallic uses more
    + (proj_idx == 0) * 15   # Aerospace uses more
    + np.random.normal(0, 6, N)
)
MATERIAL_USED = np.clip(material_base, 20, 300).round(2)
MATERIAL_ISSUED = (MATERIAL_USED * np.random.uniform(1.05, 1.35, N)).round(2)

# ── Target 2: Waste (kg) ──────────────────────────────────────────────────────
waste_base = (
    MATERIAL_ISSUED * 0.08
    + TRIALS * 0.9
    + COMPLEXITY * 1.2
    - PAST_SUCCESS * 10
    + (chem_idx == 3) * 5
    + (chem_idx == 4) * 7
    + np.random.normal(0, 2, N)
)
WASTE = np.clip(waste_base, 1, 80).round(2)

# ── Target 3: Workers Needed ──────────────────────────────────────────────────
workers_base = (
    1
    + COMPLEXITY * 0.5
    + EXPERIMENTS * 0.15
    + (proj_idx == 0) * 1.5   # Aerospace needs more
    + (DEADLINE < 20) * 1.2   # tight deadline
    - PAST_SUCCESS * 1.5
    + np.random.normal(0, 0.8, N)
)
WORKERS_NEEDED = np.clip(workers_base, 1, 12).round(0).astype(int)

# ── Target 4: Profit (₹) ─────────────────────────────────────────────────────
COST_PER_KG    = np.random.randint(3000, 8000, N)
LABOR_COST     = (SCIENTISTS * 25000 + TECHNICIANS * 12000)
MATERIAL_COST  = (MATERIAL_USED * COST_PER_KG)
WASTE_COST     = (WASTE * COST_PER_KG * 0.6)
REVENUE_BASE   = (
    MATERIAL_USED * COST_PER_KG * np.random.uniform(1.8, 3.5, N)
    + (proj_idx == 0) * 200000
    + (proj_idx == 1) * 150000
)
PROFIT = (REVENUE_BASE - MATERIAL_COST - LABOR_COST - WASTE_COST
          + np.random.normal(0, 15000, N)).round(0)

# ── Build DataFrame ───────────────────────────────────────────────────────────
df = pd.DataFrame({
    "Chemical_Type"    : [CHEMICALS[i] for i in chem_idx],
    "Project_Type"     : [PROJECTS[i]  for i in proj_idx],
    "Research_Type"    : [RESEARCH[i]  for i in res_idx],
    "Complexity"       : COMPLEXITY,
    "Experiments"      : EXPERIMENTS,
    "Trials"           : TRIALS,
    "Deadline_Days"    : DEADLINE,
    "Past_Success_Rate": PAST_SUCCESS,
    "Scientists"       : SCIENTISTS,
    "Technicians"      : TECHNICIANS,
    "Material_Issued"  : MATERIAL_ISSUED,
    "Cost_Per_Kg"      : COST_PER_KG,
    # Targets
    "Material_Used"    : MATERIAL_USED,
    "Waste_Kg"         : WASTE,
    "Workers_Needed"   : WORKERS_NEEDED,
    "Profit"           : PROFIT,
})

out = "datasets/chemical_research_data.csv"
df.to_csv(out, index=False)
print(f"Dataset saved → {out}")
print(f"Shape: {df.shape}")
print(df.head(3))
