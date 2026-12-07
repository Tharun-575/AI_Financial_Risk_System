
import { useState } from "react";
import axios from "axios";

import {
  ShieldAlert,
  ShieldCheck,
  Activity,
  Send,
  RotateCcw
} from "lucide-react";

import "./FraudDetection.css";

const createEmptyForm = () => {
  const values = {
    Time: "0",
    Amount: "100"
  };

  for (let i = 1; i <= 28; i++) {
    values[`V${i}`] = "0";
  }

  return values;
};

function FraudDetection() {

  const [formData, setFormData] = useState(createEmptyForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [aiExplanation, setAiExplanation] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setResult(null);
    setError("");
  };

  const loadSample = () => {
    setFormData(createEmptyForm());
    setResult(null);
    setError("");
  };


  // Machine Learning prediction
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);
    setAiExplanation("");

    try {
      const transaction = {};

      Object.entries(formData).forEach(([key, value]) => {
        transaction[key] = Number(value);
      });

      const response = await axios.post(
        "http://127.0.0.1:8000/api/predict/",
        transaction
      );

      setResult(response.data.result);

    } catch (err) {
      console.error("Prediction error:", err);

      if (err.response?.data) {
        setError(JSON.stringify(err.response.data));
      } else {
        setError(
          "Unable to connect to the prediction API. Check whether Django is running."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // Gemini AI explanation
  const handleExplain = async () => {
    if (!result) return;

    setAiLoading(true);
    setAiExplanation("");
    setError("");

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/explain/",
        {
          prediction: result.prediction,
          fraud_probability: result.fraud_probability,
          risk_level: result.risk_level
        }
      );

      setAiExplanation(response.data.explanation);

    } catch (err) {
      console.error("Gemini explanation error:", err);

      setError(
        err.response?.data?.error ||
        "Failed to generate AI explanation."
      );
    } finally {
      setAiLoading(false);
    }
  };

  const featureNames = Array.from(
  { length: 28 },
  (_, index) => `V${index + 1}`
);

  return (
    <div className="fraud-page">

      <div className="fraud-heading">
        <div>
          <h2>AI Fraud Detection</h2>
          <p>
            Analyse financial transactions using Machine Learning.
          </p>
        </div>

        <div className="model-indicator">
          <Activity size={17} />
          Random Forest Model
        </div>
      </div>

      <form onSubmit={handleSubmit}>

        <div className="fraud-form-card">

          <div className="form-title">
            <div className="form-icon">
              <ShieldAlert size={21} />
            </div>

            <div>
              <h3>Transaction Information</h3>
              <p>Enter the transaction details for analysis.</p>
            </div>
          </div>

          <div className="basic-fields">

            <div className="field-group">
              <label>Transaction Amount</label>

              <input
                type="number"
                name="Amount"
                min="0"
                step="any"
                value={formData.Amount}
                onChange={handleChange}
                required
              />
            </div>

            <div className="field-group">
              <label>Transaction Time (seconds)</label>

              <input
                type="number"
                name="Time"
                min="0"
                step="any"
                value={formData.Time}
                onChange={handleChange}
                required
              />
            </div>

          </div>

          <div className="feature-heading">
            <div>
              <h3>Machine Learning Features</h3>
              <p>Enter the 28 anonymized PCA feature values.</p>
            </div>

            <span>28 FEATURES</span>
          </div>

          <div className="feature-grid">

            {featureNames.map((feature) => (

              <div className="field-group" key={feature}>

                <label>{feature}</label>

                <input
                  type="number"
                  step="any"
                  name={feature}
                  value={formData[feature]}
                  onChange={handleChange}
                  required
                />

              </div>

            ))}

          </div>

          <div className="form-actions">

            <button
              type="button"
              className="sample-button"
              onClick={loadSample}
            >
              <RotateCcw size={17} />
              Load Demo Values
            </button>

            <button
              type="submit"
              className="predict-button"
              disabled={loading}
            >
              <Send size={17} />
              {loading ? "Analysing..." : "Predict Fraud"}
            </button>

          </div>

          <p className="demo-note">
            Demo values are synthetic placeholders, not actual
            transaction data. Use correctly prepared dataset features
            for meaningful predictions.
          </p>

        </div>

      </form>

      {error && (
        <div className="prediction-error">
          <strong>Prediction failed</strong>
          <p>{error}</p>
        </div>
      )}

      {result && (

        <div className="prediction-result">

          <div className="result-heading">
            {result.prediction === 1
              ? <ShieldAlert size={30} />
              : <ShieldCheck size={30} />
            }

            <div>
              <h3>Prediction Completed</h3>
              <p>Model analysis result</p>
            </div>
          </div>

          <div className="result-grid">

            <div>
              <span>Transaction Status</span>
              <h2>{result.transaction_status}</h2>
            </div>

            <div>
              <span>Fraud Probability</span>
              <h2>
                {(result.fraud_probability * 100).toFixed(2)}%
              </h2>
            </div>

            <div>
              <span>Risk Level</span>
              <h2>{result.risk_level}</h2>
            </div>

          </div>

          <p className="saved-message">
            Prediction saved successfully in the database.
          </p>

          <button
          type="button"
  className="predict-button"
  onClick={handleExplain}
  disabled={aiLoading}
>
  {aiLoading ? "Generating Explanation..." : "Explain with AI"}
</button>

        </div>
      )}

      {aiExplanation && (
        <div className="prediction-result ai-explanation">
          <h3>Gemini AI Explanation</h3>
          <p>{aiExplanation}</p>
        </div>
      )}



    </div>
  );
}

export default FraudDetection;
