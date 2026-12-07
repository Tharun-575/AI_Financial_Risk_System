
import pandas as pd

# Load the dataset
df = pd.read_csv("dataset/creditcard.csv")

# 1. Display first five records
print("\nFirst 5 Records:")
print(df.head())

# 2. Dataset dimensions
print("\nDataset Shape:")
print(df.shape)

# 3. Column information
print("\nDataset Information:")
print(df.info())

# 4. Check missing values
print("\nMissing Values:")
print(df.isnull().sum().sum())

# 5. Fraud vs Genuine transactions
print("\nTransaction Distribution:")
print(df["Class"].value_counts())

# 6. Percentage distribution
print("\nTransaction Percentages:")
print(df["Class"].value_counts(normalize=True) * 100)
