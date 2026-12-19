
import { useState, useEffect } from "react";
import { X } from "lucide-react";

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

      // Add successful analysis to history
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
// Navigate to a dashboard section
const handleNavigate = (sectionId) => {
  setActiveSection(sectionId);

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

  return (
    <div className="app-layout">
      <Sidebar
  activeSection={activeSection}
  onNavigate={handleNavigate}
/>

      <main className="main-content">
        <Navbar />

        <section className="dashboard-content">

         <div className="welcome-section" id="dashboard">
            <div>
              <span className="section-label">
                ROAD SAFETY INTELLIGENCE
              </span>

              <h1>Road Analysis Dashboard</h1>

              <p>
                Analyze road visibility, detect vehicles and
                monitor road conditions using AI.
              </p>
            </div>

            <div className="live-status">
              <span></span>
              Analysis System Ready
            </div>
          </div>

          <div id="image-analysis">
  <ImageUpload
    onAnalyze={handleAnalyze}
    loading={loading}
    resetSignal={resetSignal}
  />
</div>

          {error && (
            <div className="upload-error">{error}</div>
          )}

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
  </>
)}

          {analysis && (
            <ProcessedImages analysis={analysis} />
          )}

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
