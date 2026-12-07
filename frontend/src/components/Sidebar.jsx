
import {
  LayoutDashboard,
  Activity,
  ShieldAlert,
  History,
  Settings,
  Brain,
  Upload
} from "lucide-react";

import "./Sidebar.css";

function Sidebar({ activePage, setActivePage }) {

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Analytics", icon: Activity },
    { name: "Fraud Detection", icon: ShieldAlert },
    { name: "Transactions", icon: History },
    { name: "CSV Upload", icon: Upload }
  ];

  return (
    <aside className="sidebar">

      <div className="sidebar-brand">
        <div className="brand-icon">
          <Brain size={25} />
        </div>

        <div>
          <h2>RiskAI</h2>
          <span>Financial Intelligence</span>
        </div>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-label">MAIN MENU</p>

        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={`sidebar-link ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => setActivePage(item.name)}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </div>

      <div className="sidebar-bottom">
        <button className="sidebar-link">
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <div className="sidebar-footer">
          <div className="user-avatar">T</div>
          <div>
            <strong>Admin User</strong>
            <span>Risk Analyst</span>
          </div>
        </div>
      </div>

    </aside>
  );
}

export default Sidebar;
