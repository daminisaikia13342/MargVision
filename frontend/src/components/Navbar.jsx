
import { Bell, Menu, Search } from "lucide-react";

function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar-left">
        <button className="mobile-menu" aria-label="Open menu">
          <Menu size={22} />
        </button>

        <div>
          <h2>Dashboard</h2>
          <p>Welcome to MargVision Road Intelligence</p>
        </div>
      </div>

      <div className="navbar-right">
        <button className="nav-icon" aria-label="Search">
          <Search size={19} />
        </button>

        <button className="nav-icon" aria-label="Notifications">
          <Bell size={19} />
        </button>

        <div className="profile">
          <div className="profile-avatar">M</div>
          <div className="profile-info">
            <strong>MargVision</strong>
            <span>Administrator</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
