
import {
  Eye,
  LayoutDashboard,
  Image,
  CloudFog,
  CarFront,
  Route,
  Scan,
  Settings,
  ShieldCheck,
  History
} from "lucide-react";

const menuItems = [
  { label: "Dashboard", icon: LayoutDashboard, target: "dashboard" },
  { label: "Image Analysis", icon: Image, target: "image-analysis" },
  { label: "Fog Analysis", icon: CloudFog, target: "fog-analysis" },
  { label: "Vehicle Detection", icon: CarFront, target: "vehicle-detection" },
  { label: "Lane Detection", icon: Route, target: "lane-detection" },
  { label: "Distance Estimation", icon: Scan, target: "distance-estimation" },
  { label: "Analysis History", icon: History, target: "analysis-history" },
];

function Sidebar({ activeSection, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <Eye size={25} />
        </div>

        <div>
          <h2>MargVision</h2>
          <span>ROAD INTELLIGENCE</span>
        </div>
      </div>

      <div className="menu-heading">MAIN MENU</div>

      <nav className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.target}
              className={`menu-item ${
                activeSection === item.target ? "active" : ""
              }`}
              onClick={() => onNavigate(item.target)}
            >
              <Icon size={19} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="system-status">
          <ShieldCheck size={19} />
          <div>
            <strong>System Status</strong>
            <span>Ready for analysis</span>
          </div>
          <span className="status-dot"></span>
        </div>

        <button
          className="menu-item"
          onClick={() => onNavigate("dashboard")}
        >
          <Settings size={19} />
          <span>Settings</span>
        </button>
      </div>

      <div className="sidebar-footer">
        MargVision © 2026
      </div>
    </aside>
  );
}

export default Sidebar;
