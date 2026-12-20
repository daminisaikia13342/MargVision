
import { useState, useEffect } from "react";
import { X, CloudFog, CarFront, Route, Scan } from "lucide-react";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import ImageUpload from "./components/ImageUpload";
import AnalysisResults from "./components/AnalysisResults";
import ProcessedImages from "./components/ProcessedImages";
import AnalysisHistory from "./components/AnalysisHistory";

import { uploadRoadImage } from "./api";
import "./App.css";

function App() {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState("");
  const [activeSection, setActiveSection] = useState("dashboard");
  const [resetSignal, setResetSignal] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Load previous history from browser storage
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("margvisionHistory") || "[]"
      );
    } catch {
      return [];
    }
  });

  // Save history whenever it changes
  useEffect(() => {
    localStorage.setItem(
      "margvisionHistory",
      JSON.stringify(history)
    );
  }, [history]);

  const handleAnalyze = async (file) => {
    setLoading(true);
    setError("");
    setAnalysis(null);

    try {
      const result = await uploadRoadImage(file);
      setAnalysis(result);

      const historyEntry = {
        ...result,
        historyId: `${Date.now()}-${result.filename}`,
        analyzedAt: new Date().toISOString(),
      };

      setHistory((previousHistory) =>
        [historyEntry, ...previousHistory].slice(0, 20)
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to analyze image. Please check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  // Clear current analysis results
  const handleReset = () => {
    setAnalysis(null);
    setError("");
    setResetSignal((previous) => previous + 1);
  };

  const handleNavigate = (sectionId) => {
  setActiveSection(sectionId);
  setMobileMenuOpen(false);

  const section = document.getElementById(sectionId);

  if (section) {
    section.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }
};

  // Display a previous analysis
  const handleViewHistory = (item) => {
    setAnalysis(item);
    setError("");
  };

  // Clear all saved history
  const handleClearHistory = () => {
    setHistory([]);
  };

  // Values for the dashboard overview cards
  const fogLevel =
    analysis?.fog_analysis?.fog_level || "Awaiting scan";

  const vehicleCount =
    analysis?.vehicle_analysis?.total_vehicles ?? "--";

  const laneStatus = analysis
    ? analysis.lane_analysis?.lane_detected
      ? "Detected"
      : "Not detected"
    : "Awaiting scan";

  const distanceCount =
    analysis?.distance_analysis?.total_vehicles_analyzed ?? "--";

  return (
  <div className="app-layout">
    <Sidebar
      activeSection={activeSection}
      onNavigate={handleNavigate}
      isOpen={mobileMenuOpen}
      onClose={() => setMobileMenuOpen(false)}
    />

    {mobileMenuOpen && (
      <button
        type="button"
        className="sidebar-overlay"
        aria-label="Close navigation menu"
        onClick={() => setMobileMenuOpen(false)}
      />
    )}

    <main className="main-content">
      <Navbar
        analysis={analysis}
        loading={loading}
        error={error}
        onMenuClick={() => setMobileMenuOpen((previous) => !previous)}
      />

        <section className="dashboard-content">
          {/* Dashboard welcome section */}
          <div className="welcome-section" id="dashboard">
            <div>
              <span className="section-label">
                ROAD SAFETY INTELLIGENCE
              </span>

              <h1>Road Analysis Dashboard</h1>

              <p>
                Analyze road visibility, detect vehicles and
                monitor road conditions using AI-powered
                road intelligence.
              </p>
            </div>

            <div className="live-status">
              <span></span>
              {loading ? "Analysis in progress" : "Analysis System Ready"}
            </div>
          </div>

          {/* Dashboard overview cards */}
          <div className="dashboard-overview">
            <div className="overview-heading">
              <div>
                <span className="section-label">LIVE OVERVIEW</span>
                <h2>Road Condition Summary</h2>
              </div>

              <span className="overview-caption">
                {analysis ? "Latest analysis" : "No analysis yet"}
              </span>
            </div>

            <div className="overview-grid">
              <div className="overview-card fog-card">
                <div className="overview-card-top">
                  <div className="overview-icon">
                    <CloudFog size={21} />
                  </div>
                  <span className="overview-indicator"></span>
                </div>
                <p>Fog Level</p>
                <h3>{fogLevel}</h3>
                <span className="overview-description">
                  Road visibility condition
                </span>
              </div>

              <div className="overview-card vehicle-card">
                <div className="overview-card-top">
                  <div className="overview-icon">
                    <CarFront size={21} />
                  </div>
                  <span className="overview-indicator"></span>
                </div>
                <p>Vehicles Detected</p>
                <h3>{vehicleCount}</h3>
                <span className="overview-description">
                  Total detected vehicles
                </span>
              </div>

              <div className="overview-card lane-card">
                <div className="overview-card-top">
                  <div className="overview-icon">
                    <Route size={21} />
                  </div>
                  <span className="overview-indicator"></span>
                </div>
                <p>Lane Status</p>
                <h3>{laneStatus}</h3>
                <span className="overview-description">
                  Road lane detection result
                </span>
              </div>

              <div className="overview-card distance-card">
                <div className="overview-card-top">
                  <div className="overview-icon">
                    <Scan size={21} />
                  </div>
                  <span className="overview-indicator"></span>
                </div>
                <p>Distance Analysis</p>
                <h3>{distanceCount}</h3>
                <span className="overview-description">
                  Vehicles analyzed · Relative distance
                </span>
              </div>
            </div>
          </div>

          {/* Image upload */}
          <div id="image-analysis">
            <ImageUpload
              onAnalyze={handleAnalyze}
              loading={loading}
              resetSignal={resetSignal}
            />
          </div>

          {/* Error message */}
          {error && (
            <div className="upload-error">
              {error}
            </div>
          )}

          {/* Analysis results */}
          {analysis && (
            <>
              <div className="reset-section">
                <button
                  className="reset-button"
                  onClick={handleReset}
                >
                  <X size={17} />
                  Clear Analysis
                </button>
              </div>

              <AnalysisResults analysis={analysis} />

              <ProcessedImages analysis={analysis} />
            </>
          )}

          {/* Analysis history */}
          <div id="analysis-history">
            <AnalysisHistory
              history={history}
              onView={handleViewHistory}
              onClear={handleClearHistory}
            />
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
