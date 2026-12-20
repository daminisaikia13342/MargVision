
import {
  Clock,
  Eye,
  Trash2,
  Image as ImageIcon,
  Video,
  FileVideo
} from "lucide-react";

import { getImageUrl, getVideoUrl } from "../api";

function AnalysisHistory({ history, onView, onClear }) {
  return (
    <section className="history-section">
      <div className="section-header history-header">
        <div>
          <span className="section-label">PREVIOUS REPORTS</span>
          <h2>Analysis History</h2>
          <p>View your previously analyzed road images and videos.</p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            className="clear-history-button"
            onClick={onClear}
          >
            <Trash2 size={16} />
            Clear History
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="history-empty">
          <ImageIcon size={34} />
          <h3>No analysis history yet</h3>
          <p>Your completed image and video analyses will appear here.</p>
        </div>
      ) : (
        <div className="history-grid">
          {history.map((item) => {
            const isVideo = item.historyType === "video";

            return (
              <div className="history-card" key={item.historyId}>

                {/* IMAGE OR VIDEO PREVIEW */}
                {isVideo ? (
                  <div className="history-video-wrapper">
                    {item.annotated_video_url ? (
                      <video
                        className="history-image"
                        src={getVideoUrl(item.annotated_video_url)}
                        controls
                        preload="metadata"
                        playsInline
                      />
                    ) : (
                      <div className="history-image history-image-empty">
                        <FileVideo size={30} />
                      </div>
                    )}

                    <span className="history-type-label">
                      <Video size={13} />
                      VIDEO ANALYSIS
                    </span>
                  </div>
                ) : (
                  <>
                    {item.image_url ? (
                      <img
                        src={getImageUrl(item.image_url)}
                        alt="Previously analyzed road"
                        className="history-image"
                      />
                    ) : (
                      <div className="history-image history-image-empty">
                        <ImageIcon size={30} />
                      </div>
                    )}
                  </>
                )}

                {/* HISTORY DETAILS */}
                <div className="history-card-content">

                  <h3>
                    {item.filename ||
                      (isVideo ? "Road Video" : "Road Image")}
                  </h3>

                  <p>
                    <Clock size={14} />
                    {new Date(item.analyzedAt).toLocaleString()}
                  </p>

                  {isVideo ? (
                    <div className="history-details">
                      <span>
                        Frames: {item.processed_frames ??
                          item.video_analysis?.processed_frames ??
                          item.frame_results?.length ??
                          0}
                      </span>

                      <span>
                        Type: Video
                      </span>
                    </div>
                  ) : (
                    <div className="history-details">
                      <span>
                        Fog: {item.fog_analysis?.fog_level || "N/A"}
                      </span>

                      <span>
                        Vehicles: {item.vehicle_analysis?.total_vehicles ?? 0}
                      </span>
                    </div>
                  )}

                  <button
                    type="button"
                    className="history-view-button"
                    onClick={() => onView(item)}
                  >
                    <Eye size={16} />
                    View Results
                  </button>

                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default AnalysisHistory;
