
import requests
import pandas as pd

# Load one genuine transaction from the dataset
df = pd.read_csv("../dataset/creditcard.csv")

transaction = df.drop("Class", axis=1).iloc[0].to_dict()

response = requests.post(
    "http://127.0.0.1:8000/api/predict/",
    json=transaction
)

print("Status:", response.status_code)
print("Prediction:", response.json())
