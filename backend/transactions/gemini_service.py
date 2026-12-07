
import os
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from google.genai import types

BASE_DIR = Path(__file__).resolve().parents[1]
load_dotenv(BASE_DIR / ".env")

API_KEY = os.getenv("GEMINI_API_KEY")

if not API_KEY:
    raise ValueError("GEMINI_API_KEY is missing from backend/.env")

client = genai.Client(
    api_key=API_KEY,
    http_options=types.HttpOptions(
        timeout=15000,
        retry_options=types.HttpRetryOptions(
            attempts=1
        )
    )
)


def generate_fraud_explanation(prediction, probability, risk_level):

    prompt = f"""
    You are an AI assistant for a financial fraud detection system.

    Prediction: {prediction}
    Fraud probability: {probability * 100:.2f}%
    Risk category: {risk_level}

    Explain this prediction in simple language.
    Explain the probability and suggest a sensible next step.
    Do not invent transaction details or claim certainty.
    Mention that this is an automated model assessment,
    not a confirmed finding of fraud.
    Keep the explanation under 120 words.
    """

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt
    )

    if not response.text:
        raise ValueError("Gemini returned an empty response.")

    return response.text
