
import { useState } from "react";
import {
  Bell,
  Menu,
  Search,
  X,
  CheckCircle,
  AlertCircle,
  LoaderCircle
} from "lucide-react";

function Navbar({
  analysis,
  videoAnalysis,
  loading,
  error,
  onMenuClick
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const sections = [
    { label: "Dashboard", id: "dashboard" },
    { label: "Image Analysis", id: "image-analysis" },
    { label: "Analysis History", id: "analysis-history" },

    ...(analysis
      ? [
          { label: "Fog Analysis", id: "fog-analysis" },
          { label: "Vehicle Detection", id: "vehicle-detection" },
          { label: "Lane Detection", id: "lane-detection" },
          { label: "Distance Estimation", id: "distance-estimation" },
        ]
      : []),

    ...(videoAnalysis
      ? [
          { label: "Video Analysis", id: "video-analysis" },
          { label: "Processed Videos", id: "video-results" },
          { label: "Frame Analysis", id: "frame-analysis" },
        ]
      : []),
  ];

  const filteredSections = sections.filter((section) =>
    section.label.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleSearch = (sectionId) => {
    const element = document.getElementById(sectionId);

    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }

    setSearchOpen(false);
    setSearchText("");
  };

  const notifications = [];

  if (loading) {
    notifications.push({
      message: "Road analysis is currently in progress.",
      type: "loading",
    });
  }

  if (analysis) {
    notifications.push({
      message: "Road image analysis completed successfully.",
      type: "success",
    });
  }

  if (videoAnalysis) {
    notifications.push({
      message: "Road video analysis completed successfully.",
      type: "success",
    });
  }

  if (error) {
    notifications.push({
      message: error,
      type: "error",
    });
  }

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="mobile-menu"
          aria-label="Open menu"
          onClick={onMenuClick}
        >
          <Menu size={22} />
        </button>

        <div>
          <h2>Dashboard</h2>
          <p>Welcome to MargVision Road Intelligence</p>
        </div>
      </div>

      <div className="navbar-right">
        {/* Search */}
        <div className="navbar-action">
          <button
            type="button"
            className={`nav-icon ${searchOpen ? "nav-icon-active" : ""}`}
            aria-label="Search"
            title="Search dashboard"
            aria-expanded={searchOpen}
            onClick={() => {
              setSearchOpen(!searchOpen);
              setNotificationsOpen(false);
            }}
          >
            {searchOpen ? <X size={19} /> : <Search size={19} />}
          </button>

          {searchOpen && (
            <div className="navbar-popup search-popup">
              <div className="popup-heading">
                <strong>Search Dashboard</strong>
              </div>

              <div className="search-input-wrapper">
                <Search size={17} />
                <input
                  type="text"
                  placeholder="Search sections..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && filteredSections.length > 0) {
                      handleSearch(filteredSections[0].id);
                    }
                  }}
                />
              </div>

              <div className="search-results">
                {filteredSections.length > 0 ? (
                  filteredSections.map((section) => (
                    <button
                      type="button"
                      key={section.id}
                      onClick={() => handleSearch(section.id)}
                    >
                      <Search size={14} />
                      {section.label}
                    </button>
                  ))
                ) : (
                  <p className="popup-empty">
                    No matching sections found.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="navbar-action">
          <button
            type="button"
            className={`nav-icon ${notificationsOpen ? "nav-icon-active" : ""}`}
            aria-label="Notifications"
            title="Notifications"
            aria-expanded={notificationsOpen}
            onClick={() => {
              setNotificationsOpen(!notificationsOpen);
              setSearchOpen(false);
            }}
          >
            <Bell size={19} />

            {notifications.length > 0 && (
              <span className="notification-badge">
                {notifications.length}
              </span>
            )}
          </button>

          {notificationsOpen && (
            <div className="navbar-popup notification-popup">
              <div className="popup-heading">
                <strong>Notifications</strong>
                <span>{notifications.length} updates</span>
              </div>

              {notifications.length > 0 ? (
                notifications.map((notification, index) => (
                  <div className="notification-item" key={index}>
                    {notification.type === "success" && (
                      <CheckCircle
                        size={18}
                        className="notification-success"
                      />
                    )}

                    {notification.type === "loading" && (
                      <LoaderCircle
                        size={18}
                        className="notification-loading"
                      />
                    )}

                    {notification.type === "error" && (
                      <AlertCircle
                        size={18}
                        className="notification-error"
                      />
                    )}

                    <p>{notification.message}</p>
                  </div>
                ))
              ) : (
                <p className="popup-empty">
                  No notifications yet. Upload a road image or video to get
                  started.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Profile */}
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
