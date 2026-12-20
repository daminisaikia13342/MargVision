
import { useState, useEffect } from "react";
import {
  X,
  CloudFog,
  CarFront,
  Route,
  Scan,
  Video,
  Layers,
  Gauge
} from "lucide-react";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import ImageUpload from "./components/ImageUpload";
import AnalysisResults from "./components/AnalysisResults";
import ProcessedImages from "./components/ProcessedImages";
import AnalysisHistory from "./components/AnalysisHistory";

import {
  uploadRoadImage,
  uploadRoadVideo,
  getVideoUrl
} from "./api";

import "./App.css";

function App() {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [videoAnalysis, setVideoAnalysis] = useState(null);
  const [error, setError] = useState("");

  const [activeSection, setActiveSection] = useState("dashboard");
  const [resetSignal, setResetSignal] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // LOAD ANALYSIS HISTORY
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("margvisionHistory") || "[]"
      );
    } catch {
      return [];
    }
  });

  // SAVE HISTORY
  useEffect(() => {
    localStorage.setItem(
      "margvisionHistory",
      JSON.stringify(history)
    );
  }, [history]);

  // IMAGE ANALYSIS
  const handleAnalyze = async (file) => {
    setLoading(true);
    setError("");
    setAnalysis(null);
    setVideoAnalysis(null);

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

  // VIDEO ANALYSIS
  const handleAnalyzeVideo = async (file) => {
    setLoading(true);
    setError("");
    setAnalysis(null);
    setVideoAnalysis(null);

    try {
      const result = await uploadRoadVideo(file);

      setVideoAnalysis(result);

      const historyEntry = {
        ...result,
        historyType: "video",
        filename: file.name,
        historyId: `${Date.now()}-${file.name}`,
        analyzedAt: new Date().toISOString(),
      };

      setHistory((previousHistory) =>
        [historyEntry, ...previousHistory].slice(0, 20)
      );

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to analyze video. Please check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  // CLEAR CURRENT ANALYSIS
  const handleReset = () => {
    setAnalysis(null);
    setVideoAnalysis(null);
    setError("");
    setResetSignal((previous) => previous + 1);
  };

  // NAVIGATION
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

  // VIEW PREVIOUS ANALYSIS
  const handleViewHistory = (item) => {
    setError("");

    if (item.historyType === "video") {
      setVideoAnalysis(item);
      setAnalysis(null);
    } else {
      setAnalysis(item);
      setVideoAnalysis(null);
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // CLEAR HISTORY
  const handleClearHistory = () => {
    setHistory([]);
  };

  // VIDEO RESPONSE DATA
  const videoDetails =
    videoAnalysis?.video_analysis || videoAnalysis;

  const frameResults =
    videoAnalysis?.frame_results ||
    videoDetails?.frame_results ||
    [];

  const latestFrame =
    frameResults.length > 0
      ? frameResults[frameResults.length - 1]
      : null;

  // DASHBOARD VALUES
  const fogLevel =
    analysis?.fog_analysis?.fog_level ||
    latestFrame?.fog_analysis?.fog_level ||
    "Awaiting scan";

  const vehicleCount =
    analysis?.vehicle_analysis?.total_vehicles ??
    latestFrame?.total_vehicles ??
    "--";

  const laneStatus = analysis
    ? analysis.lane_analysis?.lane_detected
      ? "Detected"
      : "Not detected"
    : latestFrame
      ? latestFrame.lane_analysis?.lane_detected
        ? "Detected"
        : "Not detected"
      : "Awaiting scan";

  const distanceCount =
    analysis?.distance_analysis?.total_vehicles_analyzed ??
    latestFrame?.distance_analysis?.length ??
    "--";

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
          videoAnalysis={videoAnalysis}
          loading={loading}
          error={error}
          onMenuClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        />

        <section className="dashboard-content">

          {/* DASHBOARD WELCOME */}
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
              {loading
                ? "Analysis in progress"
                : "Analysis System Ready"}
            </div>

          </div>

          {/* DASHBOARD OVERVIEW */}
          <div className="dashboard-overview">

            <div className="overview-heading">
              <div>
                <span className="section-label">
                  LIVE OVERVIEW
                </span>

                <h2>Road Condition Summary</h2>
              </div>

              <span className="overview-caption">
                {analysis || videoAnalysis
                  ? "Latest analysis"
                  : "No analysis yet"}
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

          {/* IMAGE AND VIDEO UPLOAD */}
          <div id="image-analysis">

            <ImageUpload
              onAnalyze={handleAnalyze}
              onAnalyzeVideo={handleAnalyzeVideo}
              loading={loading}
              resetSignal={resetSignal}
            />

          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="upload-error" role="alert">
              {error}
            </div>
          )}

          {/* IMAGE ANALYSIS RESULTS */}
          {analysis && (
            <>
              <div className="reset-section">
                <button
                  type="button"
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

          {/* VIDEO ANALYSIS RESULTS */}
          {videoAnalysis && (
            <section className="video-results-section">

              <div className="reset-section">
                <button
                  type="button"
                  className="reset-button"
                  onClick={handleReset}
                >
                  <X size={17} />
                  Clear Analysis
                </button>
              </div>

              <div className="section-header">
                <div>
                  <span className="section-label">
                    VIDEO INTELLIGENCE
                  </span>

                  <h2>Video Analysis Results</h2>

                  <p>
                    Frame-by-frame road condition and safety analysis.
                  </p>
                </div>
              </div>

              {/* VIDEO STATISTICS */}
              <div className="overview-grid video-overview-grid">

                <div className="overview-card">
                  <div className="overview-card-top">
                    <div className="overview-icon">
                      <Layers size={21} />
                    </div>
                  </div>

                  <p>Processed Frames</p>
                  <h3>
                    {videoAnalysis.processed_frames ??
                      videoDetails?.processed_frames ??
                      frameResults.length}
                  </h3>

                  <span className="overview-description">
                    Frames analyzed by the system
                  </span>
                </div>

                <div className="overview-card">
                  <div className="overview-card-top">
                    <div className="overview-icon">
                      <Gauge size={21} />
                    </div>
                  </div>

                  <p>Original FPS</p>
                  <h3>
                    {videoDetails?.original_fps != null
                      ? Number(videoDetails.original_fps).toFixed(2)
                      : "--"}
                  </h3>

                  <span className="overview-description">
                    Original video frame rate
                  </span>
                </div>

                <div className="overview-card">
                  <div className="overview-card-top">
                    <div className="overview-icon">
                      <Video size={21} />
                    </div>
                  </div>

                  <p>Analysis FPS</p>
                  <h3>
                    {videoDetails?.analysis_fps != null
                      ? Number(videoDetails.analysis_fps).toFixed(2)
                      : "--"}
                  </h3>

                  <span className="overview-description">
                    Processed video frame rate
                  </span>
                </div>

                <div className="overview-card">
                  <div className="overview-card-top">
                    <div className="overview-icon">
                      <Scan size={21} />
                    </div>
                  </div>

                  <p>Video Resolution</p>
                  <h3>
                    {videoDetails?.video_width &&
                    videoDetails?.video_height
                      ? `${videoDetails.video_width} × ${videoDetails.video_height}`
                      : "--"}
                  </h3>

                  <span className="overview-description">
                    Original video dimensions
                  </span>
                </div>

              </div>

              {/* PROCESSED VIDEOS */}
              <div className="video-output-grid">

                <div className="video-output-card">
                  <div className="video-output-heading">
                    <h3>Annotated Road Video</h3>
                    <span>AI Detection Output</span>
                  </div>

                  {videoAnalysis.annotated_video_url && (
                    <video
                      controls
                      playsInline
                      preload="metadata"
                      className="video-result-player"
                      src={getVideoUrl(
                        videoAnalysis.annotated_video_url
                      )}
                    >
                      Your browser does not support video playback.
                    </video>
                  )}

                  <p>
                    Displays detected vehicles, fog classification,
                    lane markings and relative distance categories.
                  </p>
                </div>

                <div className="video-output-card">
                  <div className="video-output-heading">
                    <h3>Dehazed Road Video</h3>
                    <span>Visibility Enhancement</span>
                  </div>

                  {videoAnalysis.dehazed_video_url && (
                    <video
                      controls
                      playsInline
                      preload="metadata"
                      className="video-result-player"
                      src={getVideoUrl(
                        videoAnalysis.dehazed_video_url
                      )}
                    >
                      Your browser does not support video playback.
                    </video>
                  )}

                  <p>
                    Displays the processed road video after
                    haze removal.
                  </p>
                </div>

              </div>

              {/* FRAME-BY-FRAME ANALYSIS */}
              <div className="frame-results-section">

                <div className="section-header">
                  <div>
                    <span className="section-label">
                      FRAME INTELLIGENCE
                    </span>

                    <h2>Frame-by-Frame Analysis</h2>

                    <p>
                      Individual results from the sampled video frames.
                    </p>
                  </div>
                </div>

                {frameResults.length > 0 ? (
                  <div className="frame-results-grid">

                    {frameResults.map((frame, index) => (
                      <div
                        className="frame-result-card"
                        key={frame.frame ?? index}
                      >
                        <div className="frame-result-heading">
                          <h3>
                            Frame {frame.frame ?? index}
                          </h3>

                          <span>
                            {frame.fog_analysis?.fog_level ||
                              "Fog data unavailable"}
                          </span>
                        </div>

                        <div className="frame-result-details">

                          <p>
                            <strong>Vehicles:</strong>{" "}
                            {frame.total_vehicles ?? 0}
                          </p>

                          <p>
                            <strong>Lane Detection:</strong>{" "}
                            {frame.lane_analysis?.lane_detected
                              ? "Detected"
                              : "Not detected"}
                          </p>

                          <p>
                            <strong>Distance Records:</strong>{" "}
                            {Array.isArray(frame.distance_analysis)
                              ? frame.distance_analysis.length
                              : 0}
                          </p>

                        </div>
                      </div>
                    ))}

                  </div>
                ) : (
                  <p>No individual frame results were returned.</p>
                )}

              </div>

            </section>
          )}

          {/* IMAGE AND VIDEO ANALYSIS HISTORY */}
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
