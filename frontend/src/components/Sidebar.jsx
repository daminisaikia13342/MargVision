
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
  History,
  X,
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

function Sidebar({ activeSection, onNavigate, isOpen, onClose }) {
  const handleNavigation = (target) => {
    onNavigate(target);
    onClose?.();
  };

  return (
    <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
      {/* Brand */}
      <div className="brand">
        <div className="brand-icon">
          <Eye size={25} />
        </div>

        <div>
          <h2>MargVision</h2>
          <span>ROAD INTELLIGENCE</span>
        </div>

        <button
          type="button"
          className="sidebar-close"
          onClick={onClose}
          aria-label="Close menu"
        >
          <X size={21} />
        </button>
      </div>

      {/* Main Navigation */}
      <div className="menu-heading">MAIN MENU</div>

      <nav className="sidebar-menu" aria-label="Main navigation">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.target;

          return (
            <button
              type="button"
              key={item.target}
              className={`menu-item ${isActive ? "active" : ""}`}
              onClick={() => handleNavigation(item.target)}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Section */}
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
          type="button"
          className="menu-item"
          onClick={() => handleNavigation("dashboard")}
        >
          <Settings size={19} strokeWidth={1.8} />
          <span>Settings</span>
        </button>
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        MargVision © 2026
      </div>
    </aside>
  );
}

export default Sidebar;
