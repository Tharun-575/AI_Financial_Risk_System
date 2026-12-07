
import { useEffect, useState } from "react";
import axios from "axios";


import {
  Wallet,
  ShieldCheck,
  ShieldAlert,
  Activity,
  Bell,
  Search
} from "lucide-react";

import Sidebar from "./components/Sidebar";
import "./App.css";
import Analytics from "./pages/Analytics";
import Transactions from "./pages/Transactions";
import FraudDetection from "./pages/FraudDetection";
import CSVUpload from "./pages/CSVUpload";

function App() {

  const [activePage, setActivePage] = useState("Dashboard");

  const [stats, setStats] = useState({
    total_transactions: 0,
    fraud_transactions: 0,
    genuine_transactions: 0
  });

  const [loading, setLoading] = useState(true);

  // Fetch dashboard statistics from Django
  useEffect(() => {

    axios.get("http://127.0.0.1:8000/api/dashboard/")
      .then((response) => {
        setStats(response.data);
      })
      .catch((error) => {
        console.error("Dashboard API error:", error);
      })
      .finally(() => {
        setLoading(false);
      });

  }, []);

  const fraudPercentage = stats.total_transactions
    ? ((stats.fraud_transactions / stats.total_transactions) * 100).toFixed(2)
    : "0.00";

  const cards = [
    {
      title: "Total Transactions",
      value: stats.total_transactions,
      icon: Wallet,
      color: "blue"
    },
    {
      title: "Genuine Transactions",
      value: stats.genuine_transactions,
      icon: ShieldCheck,
      color: "green"
    },
    {
      title: "Fraudulent Predictions",
      value: stats.fraud_transactions,
      icon: ShieldAlert,
      color: "red"
    },
    {
      title: "Predicted Fraud Rate",
      value: `${fraudPercentage}%`,
      icon: Activity,
      color: "purple"
    }
  ];

  return (
    <div className="app-layout">

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="main-content">

        {/* Header */}
        <header className="top-header">

          <div>
            <h1>{activePage}</h1>
            <p>Financial Risk Intelligence Platform</p>
          </div>

          <div className="header-actions">
            <button className="header-icon">
              <Search size={20} />
            </button>

            <button className="header-icon">
              <Bell size={20} />
            </button>

            <div className="header-profile">
              <span>T</span>
            </div>
          </div>

        </header>

        {/* Dashboard */}
        {activePage === "CSV Upload" && <CSVUpload />}
        {activePage === "Fraud Detection" && <FraudDetection />}
        {activePage === "Transactions" && <Transactions />}
        {activePage === "Analytics" && <Analytics />}
        {activePage === "Dashboard" && (
          <section className="dashboard-section">

            <div className="welcome-section">
              <div>
                <h2>Welcome to RiskAI</h2>
                <p>
                  Monitor financial transactions and identify
                  potential fraud activities.
                </p>
              </div>

              <span className="live-status">
                <span className="status-dot"></span>
                System Overview
              </span>
            </div>

            <div className="stats-grid">

              {cards.map((card) => {
                const Icon = card.icon;

                return (
                  <div className="stat-card" key={card.title}>

                    <div className={`stat-icon ${card.color}`}>
                      <Icon size={23} />
                    </div>

                    <p>{card.title}</p>

                    <h2>
                      {loading ? "..." : card.value.toLocaleString()}
                    </h2>

                    <span>Based on saved model predictions</span>

                  </div>
                );
              })}

            </div>

            <div className="dashboard-bottom">

              <div className="info-panel">
                <h3>Fraud Monitoring</h3>

                <p>
                  The platform analyzes transaction data using
                  a trained Machine Learning model.
                </p>

                <div className="monitoring-status">
                  <span className="status-dot"></span>
                  Prediction API integration
                </div>
              </div>

              <div className="info-panel">
                <h3>Model Information</h3>

                <p>Current model: Random Forest Classifier</p>
                <p>Backend: Django REST Framework</p>
                <p>Database: MySQL</p>
                <p>Frontend: React.js</p>
              </div>

            </div>

          </section>

        )}

       {activePage !== "Dashboard" &&
 activePage !== "Analytics" &&
 activePage !== "Transactions" &&
 activePage !== "Fraud Detection" &&
 activePage !== "CSV Upload" && (
  <section className="coming-soon">
    <Activity size={40} />
    <h2>{activePage}</h2>
    <p>This module will be implemented in the next development step.</p>
  </section>
)}

      </main>

    </div>
  );
}

export default App;
