
import joblib
import pandas as pd

from pathlib import Path

# Locate the main project directory
BASE_DIR = Path(__file__).resolve().parents[2]

MODEL_PATH = (
    BASE_DIR
    / "ml_model"
    / "saved_models"
    / "random_forest.pkl"
)

# Load trained model
model = joblib.load(MODEL_PATH)

# Get expected feature names from the trained model
FEATURE_COLUMNS = list(model.feature_names_in_)


def predict_transaction(transaction_data):

    # Convert input into DataFrame
    data = pd.DataFrame(
        [transaction_data],
        columns=FEATURE_COLUMNS
    )

    # Generate prediction and probability
    prediction = int(model.predict(data)[0])

    fraud_probability = float(
        model.predict_proba(data)[0][1]
    )

    # Initial display categories, not calibrated risk bands
    if fraud_probability < 0.20:
        risk_level = "Low"
    elif fraud_probability < 0.50:
        risk_level = "Medium"
    else:
        risk_level = "High"

    return {
        "prediction": prediction,
        "transaction_status": (
            "Fraudulent" if prediction == 1 else "Genuine"
        ),
        "fraud_probability": round(fraud_probability, 4),
        "risk_level": risk_level
    }
