# ⚗️ ChemResearch ML Dashboard

R&D Resource Optimizer — XGBoost Powered ML System for Chemical Companies

---

## 📁 Folder Structure

```
chem_project/
│
├── datasets/
│   ├── generate_dataset.py        ← Run first — generates 800-row CSV
│   └── chemical_research_data.csv ← Auto-generated dataset
│
├── backend/
│   ├── eda.py                     ← EDA — 6 plots saved to eda_plots/
│   ├── train_models.py            ← Trains all 4 XGBoost models (70/30)
│   ├── app.py                     ← Flask REST API (port 5000)
│   ├── requirements.txt           ← Python dependencies
│   ├── eda_plots/                 ← EDA charts saved here
│   └── models/                   ← Saved .pkl model files
│       ├── model1_material.pkl
│       ├── model2_waste.pkl
│       ├── model3_workers.pkl
│       ├── model4_profit.pkl
│       ├── label_encoders.pkl
│       └── features.pkl
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx                ← Main app + tab navigation
        ├── App.css                ← Global dark theme styles
        └── pages/
            ├── Dashboard.jsx      ← Overview + dataset stats
            ├── Predict.jsx        ← All 4 model predictions
            ├── EDA.jsx            ← EDA charts + insights
            ├── ModelScores.jsx    ← R² scores + feature importance
            └── ProfitOptimizer.jsx← Live profit calculator with sliders
```

---

## 🚀 How to Run

### Step 1 — Generate Dataset
```bash
cd chem_project
python datasets/generate_dataset.py
```

### Step 2 — Run EDA
```bash
python backend/eda.py
```

### Step 3 — Train Models
```bash
python backend/train_models.py
```

### Step 4 — Start Flask API
```bash
pip install -r backend/requirements.txt
python backend/app.py
# Runs on http://localhost:5000
```

### Step 5 — Start React Frontend
```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

---

## 🤖 4 ML Models

| Model | Target | Algorithm | R² Score |
|-------|--------|-----------|----------|
| Material Used Prediction | Material_Used (kg)  | XGBoost | 0.9456 |
| Waste Prediction         | Waste_Kg            | XGBoost | 0.8914 |
| Workers Needed           | Workers_Needed      | XGBoost | 0.7586 |
| Profit Prediction        | Profit (₹)          | XGBoost | 0.4795 |

---

## 📊 Dataset

- **800 rows × 16 columns**
- **8 Chemical Types**: Red, Blue, Yellow, Silver Metallic, Gold Metallic, White Base, Black Carbon, Green Pigment
- **5 Project Types**: Aerospace, Metro, Industrial, Marine, Automotive
- **5 Research Types**: Formulation, Stability Test, Color Matching, Adhesion Test, Weather Resistance
- **Train/Test Split**: 70% / 30%

---

## 🌐 API Endpoints

| Method | Endpoint           | Description              |
|--------|--------------------|--------------------------|
| GET    | /options           | Get dropdown options     |
| GET    | /dataset/summary   | Dataset statistics       |
| GET    | /model/scores      | Model R² scores          |
| POST   | /predict/material  | Predict material used    |
| POST   | /predict/waste     | Predict waste            |
| POST   | /predict/workers   | Predict workers needed   |
| POST   | /predict/profit    | Predict profit           |
| POST   | /predict/all       | Run all 4 models at once |

---

## 💡 Tech Stack

- **ML**: Python, XGBoost, Scikit-learn, Pandas, NumPy
- **EDA**: Matplotlib, Seaborn
- **API**: Flask, Flask-CORS
- **Frontend**: React.js, Vite
