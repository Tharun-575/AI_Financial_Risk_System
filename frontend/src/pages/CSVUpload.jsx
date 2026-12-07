
import { useState } from "react";
import axios from "axios";
import Papa from "papaparse";

import {
  Upload,
  FileSpreadsheet,
  ShieldCheck,
  ShieldAlert,
  Play,
  CheckCircle,
  AlertCircle
} from "lucide-react";

import "./CSVUpload.css";

const REQUIRED_COLUMNS = [
  "Time",
  ...Array.from({ length: 28 }, (_, i) => `V${i + 1}`),
  "Amount"
];

function CSVUpload() {

  const [file, setFile] = useState(null);
  const [rows, setRows] = useState([]);
  const [results, setResults] = useState([]);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFile = (selectedFile) => {
    setError("");
    setResults([]);
    setRows([]);
    setProgress(0);

    if (!selectedFile) return;

    if (!selectedFile.name.toLowerCase().endsWith(".csv")) {
      setError("Please select a CSV file.");
      return;
    }

    setFile(selectedFile);

    Papa.parse(selectedFile, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,

      complete: (parsed) => {

        if (parsed.errors.length > 0) {
          setError("Unable to parse the CSV file. Check its format.");
          return;
        }

        const columns = parsed.meta.fields || [];

        const missing = REQUIRED_COLUMNS.filter(
          (column) => !columns.includes(column)
        );

        if (missing.length > 0) {
          setError(
            `Missing required columns: ${missing.join(", ")}`
          );
          return;
        }

        const validRows = parsed.data.filter((row) =>
          REQUIRED_COLUMNS.every(
            (column) =>
              row[column] !== undefined &&
              row[column] !== null &&
              row[column] !== "" &&
              Number.isFinite(Number(row[column]))
          )
        );

        if (validRows.length === 0) {
          setError("No valid transaction records were found.");
          return;
        }

        setRows(validRows);
      },

      error: () => {
        setError("Failed to read the CSV file.");
      }
    });
  };

  const processTransactions = async () => {

    if (rows.length === 0) return;

    // Limit each batch to protect the API and database.
    const batch = rows.slice(0, 100);

    setProcessing(true);
    setResults([]);
    setProgress(0);
    setError("");

    const completedResults = [];

    for (let i = 0; i < batch.length; i++) {

      const transaction = {};

      REQUIRED_COLUMNS.forEach((column) => {
        transaction[column] = Number(batch[i][column]);
      });

      try {
        const response = await axios.post(
          "http://127.0.0.1:8000/api/predict/",
          transaction
        );

        completedResults.push({
          id: i + 1,
          amount: transaction.Amount,
          ...response.data.result,
          success: true
        });

      } catch (err) {

        completedResults.push({
          id: i + 1,
          amount: transaction.Amount,
          success: false,
          error: err.response?.data
            ? JSON.stringify(err.response.data)
            : "API request failed"
        });

      }

      setResults([...completedResults]);
      setProgress(Math.round(((i + 1) / batch.length) * 100));
    }

    setProcessing(false);
  };

  const successfulResults = results.filter(
    (item) => item.success
  );

  const fraudCount = successfulResults.filter(
    (item) => item.prediction === 1
  ).length;

  const genuineCount = successfulResults.filter(
    (item) => item.prediction === 0
  ).length;

  return (
    <div className="csv-page">

      <div className="csv-heading">
        <div>
          <h2>Bulk Fraud Detection</h2>
          <p>
            Upload transaction datasets and analyse multiple records.
          </p>
        </div>
      </div>

      <div className="csv-upload-card">

        <div className="csv-upload-icon">
          <FileSpreadsheet size={32} />
        </div>

        <h3>Upload Transaction Dataset</h3>

        <p>
          Select a CSV containing Time, V1–V28 and Amount columns.
        </p>

        <label className="csv-file-button">
          <Upload size={18} />
          Choose CSV File

          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => handleFile(e.target.files?.[0])}
            disabled={processing}
            hidden
          />
        </label>

        {file && (
          <div className="csv-file-info">
            <FileSpreadsheet size={19} />
            <span>{file.name}</span>
          </div>
        )}

      </div>

      {error && (
        <div className="csv-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {rows.length > 0 && (

        <div className="csv-preview-card">

          <div className="csv-preview-heading">
            <div>
              <h3>Dataset Preview</h3>
              <p>{rows.length.toLocaleString()} valid records found</p>
            </div>

            <span className="csv-valid">
              <CheckCircle size={15} />
              Validated
            </span>
          </div>

          {rows.length > 100 && (
            <p className="csv-limit-note">
              This batch will process the first 100 records.
              Upload another smaller file to process additional records.
            </p>
          )}

          <div className="csv-table-scroll">
            <table className="csv-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Amount</th>
                  <th>V1</th>
                  <th>V2</th>
                  <th>V3</th>
                </tr>
              </thead>

              <tbody>
                {rows.slice(0, 5).map((row, index) => (
                  <tr key={index}>
                    <td>{row.Time}</td>
                    <td>{row.Amount}</td>
                    <td>{row.V1}</td>
                    <td>{row.V2}</td>
                    <td>{row.V3}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            className="csv-process-button"
            onClick={processTransactions}
            disabled={processing}
          >
            <Play size={17} />
            {processing ? "Processing..." : "Start Fraud Analysis"}
          </button>

          {processing && (
            <div className="csv-progress">
              <div className="csv-progress-label">
                <span>Processing transactions</span>
                <strong>{progress}%</strong>
              </div>

              <div className="csv-progress-track">
                <div
                  className="csv-progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          )}

        </div>
      )}

      {results.length > 0 && (

        <div className="csv-results">

          <h3>Analysis Results</h3>

          <div className="csv-result-grid">

            <div>
              <span>Successfully processed</span>
              <h2>{successfulResults.length}</h2>
            </div>

            <div>
              <span>Genuine predictions</span>
              <h2 className="csv-green">{genuineCount}</h2>
            </div>

            <div>
              <span>Fraud predictions</span>
              <h2 className="csv-red">{fraudCount}</h2>
            </div>

          </div>

          <div className="csv-table-scroll">
            <table className="csv-table">
              <thead>
                <tr>
                  <th>Record</th>
                  <th>Amount</th>
                  <th>Prediction</th>
                  <th>Risk Level</th>
                </tr>
              </thead>

              <tbody>
                {results.map((item) => (
                  <tr key={item.id}>
                    <td>#{item.id}</td>
                    <td>₹{Number(item.amount).toFixed(2)}</td>

                    <td>
                      {item.success ? (
                        <span className={
                          item.prediction === 1
                            ? "csv-status fraud"
                            : "csv-status genuine"
                        }>
                          {item.prediction === 1
                            ? <ShieldAlert size={14} />
                            : <ShieldCheck size={14} />
                          }
                          {item.transaction_status}
                        </span>
                      ) : (
                        <span className="csv-red">Failed</span>
                      )}
                    </td>

                    <td>
                      {item.success ? item.risk_level : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!processing && (
            <p className="csv-complete">
              {successfulResults.length} transactions saved successfully.
              {results.length - successfulResults.length} failed.
            </p>
          )}

        </div>
      )}

    </div>
  );
}

export default CSVUpload;
