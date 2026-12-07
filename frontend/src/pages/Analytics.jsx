
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

import "./Analytics.css";

function Analytics() {

  const transactionData = [
    { name: "Genuine", value: 284315 },
    { name: "Fraud", value: 492 }
  ];

  const COLORS = ["#16a34a", "#dc2626"];

  return (
    <div className="analytics-page">

      <h2>Financial Risk Analytics</h2>
      <p className="analytics-subtitle">
        Visual insights into transaction fraud patterns.
      </p>

      <div className="analytics-grid">

        <div className="analytics-card">
          <h3>Transaction Distribution</h3>

          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={transactionData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={95}
                label
              >
                {transactionData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index]}
                  />
                ))}
              </Pie>

              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="analytics-card">
          <h3>Transaction Comparison</h3>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={transactionData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#2563eb" />
            </BarChart>
          </ResponsiveContainer>
        </div>

      </div>

    </div>
  );
}

export default Analytics;
