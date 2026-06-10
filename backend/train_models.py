"""
train_models.py
================
Trains 4 XGBoost models (70/30 split):
  Model 1 — Material Used Prediction
  Model 2 — Waste Prediction
  Model 3 — Workers Needed Prediction
  Model 4 — Profit Prediction

Run: python backend/train_models.py
Saves models → backend/models/
"""

import pandas as pd
import numpy as np
import pickle, os
from xgboost import XGBRegressor
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import r2_score, mean_absolute_error, mean_squared_error

os.makedirs("backend/models", exist_ok=True)

# ── Load data ─────────────────────────────────────────────────────────────────
df = pd.read_csv("datasets/chemical_research_data.csv")

# ── Encode categoricals ───────────────────────────────────────────────────────
cat_cols = ["Chemical_Type","Project_Type","Research_Type"]
encoders = {}
for col in cat_cols:
    le = LabelEncoder()
    df[col] = le.fit_transform(df[col])
    encoders[col] = le

with open("backend/models/label_encoders.pkl","wb") as f:
    pickle.dump(encoders, f)

# ── Feature set ───────────────────────────────────────────────────────────────
FEATURES = ["Chemical_Type","Project_Type","Research_Type",
            "Complexity","Experiments","Trials","Deadline_Days",
            "Past_Success_Rate","Scientists","Technicians",
            "Material_Issued","Cost_Per_Kg"]

TARGETS = {
    "model1_material" : "Material_Used",
    "model2_waste"    : "Waste_Kg",
    "model3_workers"  : "Workers_Needed",
    "model4_profit"   : "Profit",
}

results = {}

for model_name, target in TARGETS.items():
    print(f"\n{'='*50}")
    print(f"Training {model_name}  →  target: {target}")
    print(f"{'='*50}")

    X = df[FEATURES]
    y = df[target]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.30, random_state=42)

    print(f"Train: {X_train.shape}  |  Test: {X_test.shape}")

    model = XGBRegressor(
        n_estimators    = 300,
        max_depth       = 6,
        learning_rate   = 0.05,
        subsample       = 0.8,
        colsample_bytree= 0.8,
        random_state    = 42,
        verbosity       = 0,
    )
    model.fit(X_train, y_train,
              eval_set=[(X_test, y_test)],
              verbose=False)

    preds  = model.predict(X_test)
    r2     = round(r2_score(y_test, preds), 4)
    mae    = round(mean_absolute_error(y_test, preds), 2)
    rmse   = round(np.sqrt(mean_squared_error(y_test, preds)), 2)

    print(f"R²  : {r2}")
    print(f"MAE : {mae}")
    print(f"RMSE: {rmse}")

    results[model_name] = {"target": target, "r2": r2, "mae": mae, "rmse": rmse}

    # Save model
    with open(f"backend/models/{model_name}.pkl","wb") as f:
        pickle.dump(model, f)

    # Save test split for reference
    X_test_copy = X_test.copy()
    X_test_copy["actual"]    = y_test.values
    X_test_copy["predicted"] = preds
    X_test_copy.to_csv(f"backend/models/{model_name}_test_results.csv", index=False)

# ── Save feature list ─────────────────────────────────────────────────────────
with open("backend/models/features.pkl","wb") as f:
    pickle.dump(FEATURES, f)

print("\n" + "="*50)
print("ALL MODELS TRAINED SUCCESSFULLY")
print("="*50)
for k, v in results.items():
    print(f"{k:25s} | R²={v['r2']} | MAE={v['mae']} | RMSE={v['rmse']}")
print("\nModels saved → backend/models/")
