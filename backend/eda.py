"""
eda.py
======
Exploratory Data Analysis for Chemical Research Dataset
Run: python backend/eda.py
"""

import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import os

os.makedirs("backend/eda_plots", exist_ok=True)

df = pd.read_csv("datasets/chemical_research_data.csv")

print("=" * 55)
print("DATASET INFO")
print("=" * 55)
print(df.shape)
print(df.dtypes)
print("\nNull values:\n", df.isnull().sum())
print("\nDescribe:\n", df.describe().round(2))

sns.set_theme(style="darkgrid")
plt.rcParams.update({"figure.facecolor":"#0d1117","axes.facecolor":"#161b22",
                     "axes.labelcolor":"white","xtick.color":"white",
                     "ytick.color":"white","text.color":"white"})

# ── Plot 1: Target Distributions ──────────────────────────────────────────────
fig, axes = plt.subplots(2, 2, figsize=(14, 9))
fig.patch.set_facecolor("#0d1117")
targets = ["Material_Used","Waste_Kg","Workers_Needed","Profit"]
colors  = ["#58a6ff","#f85149","#3fb950","#e3b341"]
for ax, col, c in zip(axes.flat, targets, colors):
    ax.hist(df[col], bins=30, color=c, alpha=0.85, edgecolor="#30363d")
    ax.set_title(f"Distribution — {col}", color="white", fontweight="bold")
    ax.set_xlabel(col, color="white")
    ax.set_facecolor("#161b22")
plt.suptitle("Target Variable Distributions", color="white",
             fontsize=14, fontweight="bold")
plt.tight_layout()
plt.savefig("backend/eda_plots/eda_01_targets.png", dpi=120)
plt.close()

# ── Plot 2: Waste by Chemical Type ────────────────────────────────────────────
fig, ax = plt.subplots(figsize=(12, 5))
fig.patch.set_facecolor("#0d1117")
ax.set_facecolor("#161b22")
order = df.groupby("Chemical_Type")["Waste_Kg"].mean().sort_values(ascending=False).index
sns.barplot(data=df, x="Chemical_Type", y="Waste_Kg", order=order,
            palette="flare", ax=ax)
ax.set_title("Average Waste (Kg) by Chemical Type", color="white",
             fontsize=13, fontweight="bold")
ax.set_xlabel("Chemical Type", color="white")
ax.set_ylabel("Avg Waste (Kg)", color="white")
plt.xticks(rotation=25)
plt.tight_layout()
plt.savefig("backend/eda_plots/eda_02_waste_by_chemical.png", dpi=120)
plt.close()

# ── Plot 3: Material Used by Project Type ────────────────────────────────────
fig, ax = plt.subplots(figsize=(10, 5))
fig.patch.set_facecolor("#0d1117")
ax.set_facecolor("#161b22")
sns.boxplot(data=df, x="Project_Type", y="Material_Used",
            palette="Blues_d", ax=ax)
ax.set_title("Material Used (Kg) by Project Type", color="white",
             fontsize=13, fontweight="bold")
ax.set_xlabel("Project Type", color="white")
ax.set_ylabel("Material Used (Kg)", color="white")
plt.tight_layout()
plt.savefig("backend/eda_plots/eda_03_material_by_project.png", dpi=120)
plt.close()

# ── Plot 4: Correlation Heatmap ───────────────────────────────────────────────
fig, ax = plt.subplots(figsize=(11, 8))
fig.patch.set_facecolor("#0d1117")
num_df = df.select_dtypes(include="number")
corr   = num_df.corr().round(2)
sns.heatmap(corr, annot=True, fmt=".2f", cmap="coolwarm",
            linewidths=0.4, ax=ax, annot_kws={"size":8})
ax.set_title("Correlation Heatmap — All Numeric Features", color="white",
             fontsize=13, fontweight="bold")
plt.tight_layout()
plt.savefig("backend/eda_plots/eda_04_correlation.png", dpi=120)
plt.close()

# ── Plot 5: Experiments vs Material Used ─────────────────────────────────────
fig, axes = plt.subplots(1, 2, figsize=(13, 5))
fig.patch.set_facecolor("#0d1117")
for ax in axes:
    ax.set_facecolor("#161b22")
axes[0].scatter(df["Experiments"], df["Material_Used"],
                alpha=0.45, color="#58a6ff", s=20)
axes[0].set_title("Experiments vs Material Used", color="white", fontweight="bold")
axes[0].set_xlabel("Experiments", color="white")
axes[0].set_ylabel("Material Used (Kg)", color="white")

axes[1].scatter(df["Trials"], df["Waste_Kg"],
                alpha=0.45, color="#f85149", s=20)
axes[1].set_title("Trials vs Waste (Kg)", color="white", fontweight="bold")
axes[1].set_xlabel("Trials", color="white")
axes[1].set_ylabel("Waste (Kg)", color="white")
plt.tight_layout()
plt.savefig("backend/eda_plots/eda_05_scatter.png", dpi=120)
plt.close()

# ── Plot 6: Profit by Project Type ───────────────────────────────────────────
fig, ax = plt.subplots(figsize=(10, 5))
fig.patch.set_facecolor("#0d1117")
ax.set_facecolor("#161b22")
sns.violinplot(data=df, x="Project_Type", y="Profit",
               palette="muted", ax=ax)
ax.set_title("Profit Distribution by Project Type", color="white",
             fontsize=13, fontweight="bold")
ax.set_xlabel("Project Type", color="white")
ax.set_ylabel("Profit (₹)", color="white")
plt.tight_layout()
plt.savefig("backend/eda_plots/eda_06_profit_by_project.png", dpi=120)
plt.close()

print("\nAll EDA plots saved → backend/eda_plots/")
