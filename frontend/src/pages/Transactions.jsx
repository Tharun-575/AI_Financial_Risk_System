
import { useEffect, useState } from "react";
import axios from "axios";
import { RefreshCw, Search, ShieldCheck, ShieldAlert } from "lucide-react";

import "./Transactions.css";

function Transactions() {

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        "http://127.0.0.1:8000/api/history/"
      );

      setTransactions(response.data);

    } catch (err) {
      console.error(err);
      setError("Unable to load transaction records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const filteredTransactions = transactions.filter((item) =>
    String(item.id).includes(search) ||
    item.status.toLowerCase().includes(search.toLowerCase()) ||
    item.risk_level.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="transactions-page">

      <div className="transactions-heading">
        <div>
          <h2>Transaction History</h2>
          <p>Monitor and review saved transaction predictions.</p>
        </div>

        <button
          className="refresh-button"
          onClick={fetchTransactions}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="transaction-summary">
        <div>
          <span>Total Records</span>
          <h2>{transactions.length}</h2>
        </div>

        <div>
          <span>Fraud Predictions</span>
          <h2 className="fraud-text">
            {transactions.filter(t => t.prediction === 1).length}
          </h2>
        </div>

        <div>
          <span>Genuine Predictions</span>
          <h2 className="genuine-text">
            {transactions.filter(t => t.prediction === 0).length}
          </h2>
        </div>
      </div>

      <div className="transaction-table-card">

        <div className="table-toolbar">
          <h3>Recent Transactions</h3>

          <div className="transaction-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search ID, status or risk..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <p className="table-message">Loading transactions...</p>
        ) : error ? (
          <p className="table-message error">{error}</p>
        ) : filteredTransactions.length === 0 ? (
          <p className="table-message">No transactions found.</p>
        ) : (

          <div className="table-scroll">
            <table className="transaction-table">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Amount</th>
                  <th>Prediction</th>
                  <th>Fraud Probability</th>
                  <th>Risk Level</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map((item) => (

                  <tr key={item.id}>

                    <td>#{item.id}</td>

                    <td>
                      ₹{Number(item.amount).toFixed(2)}
                    </td>

                    <td>
                      <span className={
                        item.prediction === 1
                          ? "status-badge fraud"
                          : "status-badge genuine"
                      }>
                        {item.prediction === 1
                          ? <ShieldAlert size={14} />
                          : <ShieldCheck size={14} />
                        }
                        {item.status}
                      </span>
                    </td>

                    <td>
                      {(Number(item.fraud_probability) * 100).toFixed(2)}%
                    </td>

                    <td>
                      <span className={
                        `risk-badge ${item.risk_level.toLowerCase()}`
                      }>
                        {item.risk_level}
                      </span>
                    </td>

                    <td>
                      {new Date(item.created_at).toLocaleString()}
                    </td>

                  </tr>

                ))}
              </tbody>

            </table>
          </div>

        )}

      </div>

    </div>
  );
}

export default Transactions;
