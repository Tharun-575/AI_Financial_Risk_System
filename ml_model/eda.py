
import pandas as pd
import matplotlib.pyplot as plt
from pathlib import Path

# Project paths
BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_PATH = BASE_DIR / "dataset" / "creditcard.csv"

# Load dataset
df = pd.read_csv(DATASET_PATH)

# Create output folder
OUTPUT_DIR = BASE_DIR / "documentation" / "eda_plots"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# 1. Fraud vs Genuine Transactions
class_counts = df["Class"].value_counts()

plt.figure(figsize=(7, 5))
plt.bar(
    ["Genuine", "Fraud"],
    [class_counts[0], class_counts[1]]
)
plt.title("Genuine vs Fraud Transactions")
plt.ylabel("Number of Transactions")
plt.savefig(OUTPUT_DIR / "transaction_distribution.png")
plt.show()

# 2. Transaction Amount Distribution
plt.figure(figsize=(8, 5))
plt.hist(df["Amount"], bins=50)
plt.title("Transaction Amount Distribution")
plt.xlabel("Transaction Amount")
plt.ylabel("Frequency")
plt.savefig(OUTPUT_DIR / "amount_distribution.png")
plt.show()

# 3. Fraud Transaction Amounts
fraud = df[df["Class"] == 1]

plt.figure(figsize=(8, 5))
plt.hist(fraud["Amount"], bins=30)
plt.title("Fraud Transaction Amount Distribution")
plt.xlabel("Transaction Amount")
plt.ylabel("Frequency")
plt.savefig(OUTPUT_DIR / "fraud_amounts.png")
plt.show()

# 4. Transaction Time Analysis
plt.figure(figsize=(8, 5))
plt.hist(df["Time"], bins=50)
plt.title("Transaction Time Distribution")
plt.xlabel("Time (seconds)")
plt.ylabel("Number of Transactions")
plt.savefig(OUTPUT_DIR / "time_distribution.png")
plt.show()

# 5. Statistical Analysis
print("\nTransaction Amount Statistics:")
print(df["Amount"].describe())

print("\nFraud Transaction Statistics:")
print(fraud["Amount"].describe())

print("\nAverage Genuine Transaction Amount:")
print(df[df["Class"] == 0]["Amount"].mean())

print("\nAverage Fraud Transaction Amount:")
print(fraud["Amount"].mean())

print("\nEDA Completed Successfully!")
