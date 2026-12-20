
import { useState } from "react";
import { getImageUrl } from "../api";

import {
  CarFront,
  Route,
  Scan,
  Eye,
  ImageIcon,
  Download,
  CheckCircle,
  AlertCircle
} from "lucide-react";

function ProcessedImages({ analysis }) {
  const [failedImages, setFailedImages] = useState({});
  const [downloading, setDownloading] = useState("");

  if (!analysis) return null;

  const processedImages = [
    {
      title: "Vehicle Detection",
      description: "Vehicles identified using YOLO object detection.",
      url: analysis.annotated_image_url,
      icon: CarFront,
      tag: "OBJECT DETECTION",
      filename: "vehicle-detection.jpeg",
    },
    {
      title: "Lane Detection",
      description: "Detected road lane markings and boundaries.",
      url: analysis.lane_annotated_image_url,
      icon: Route,
      tag: "ROAD ANALYSIS",
      filename: "lane-detection.jpeg",
    },
    {
      title: "Distance Estimation",
      description: "Estimated relative distance of detected vehicles.",
      url: analysis.distance_annotated_image_url,
      icon: Scan,
      tag: "DEPTH ANALYSIS",
      filename: "distance-estimation.jpeg",
    },
  ];

  const haze = analysis.haze_removal;

  const downloadImage = async (url, filename) => {
    if (!url || downloading) return;

    setDownloading(filename);

    try {
      const response = await fetch(getImageUrl(url));

      if (!response.ok) {
        throw new Error("Unable to download image.");
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = filename;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);

    } catch (error) {
      console.error("Download failed:", error);
      alert("Unable to download image. Please try again.");
    } finally {
      setDownloading("");
    }
  };

  const renderImage = (url, alt, className = "visual-image") => {
    if (!url || failedImages[alt]) {
      return (
        <div className="visual-placeholder">
          <ImageIcon size={30} />
          <span>Image not available</span>
        </div>
      );
    }

    return (
      <img
        className={className}
        src={getImageUrl(url)}
        alt={alt}
        loading="lazy"
        onError={() =>
          setFailedImages((previous) => ({
            ...previous,
            [alt]: true,
          }))
        }
      />
    );
  };

  const renderDownloadButton = (url, filename, label) => (
    <button
      type="button"
      className="download-button"
      onClick={() => downloadImage(url, filename)}
      disabled={downloading !== "" || !url}
    >
      <Download size={16} />
      {downloading === filename ? "Downloading..." : label}
    </button>
  );

  return (
    <section className="processed-section" id="lane-detection">

      {/* SECTION HEADER */}
      <div className="section-header">
        <span className="section-label">COMPUTER VISION</span>
        <h2>Visual Analysis</h2>
        <p>
          AI-generated road analysis and image processing results.
        </p>
      </div>

      {/* PROCESSED IMAGES */}
      <div className="processed-grid">

        {processedImages.map((item) => {
          const Icon = item.icon;

          return (
            <div className="visual-card" key={item.title}>

              <div className="visual-card-header">
                <div className="visual-icon">
                  <Icon size={20} />
                </div>

                <span className="visual-tag">
                  {item.tag}
                </span>
              </div>

              <h3>{item.title}</h3>

              <p className="visual-description">
                {item.description}
              </p>

              {item.url && !failedImages[item.title] ? (
                <>
                  {renderImage(item.url, item.title)}

                  <div className="image-status">
                    <CheckCircle size={14} />
                    Processing complete
                  </div>

                  {renderDownloadButton(
                    item.url,
                    item.filename,
                    "Download Image"
                  )}
                </>
              ) : (
                <div className="visual-placeholder">
                  <ImageIcon size={30} />
                  <span>Image not available</span>
                </div>
              )}

            </div>
          );
        })}

      </div>

      {/* HAZE REMOVAL */}
      <div className="haze-panel">

        <div className="haze-heading">

          <div className="visual-icon">
            <Eye size={20} />
          </div>

          <div>
            <h3>Haze Removal</h3>
            <p>
              Compare the original road image with the enhanced image.
            </p>
          </div>

        </div>

        <div className="haze-comparison">

          {/* ORIGINAL IMAGE */}
          <div className="haze-image-card">

            <div className="comparison-label">
              <span>01</span>
              Original Image
            </div>

            {haze?.original_image_url &&
            !failedImages["Original Image"] ? (
              <>
                {renderImage(
                  haze.original_image_url,
                  "Original Image"
                )}

                {renderDownloadButton(
                  haze.original_image_url,
                  "original-road-image.jpeg",
                  "Download Original"
                )}
              </>
            ) : (
              <div className="visual-placeholder">
                <ImageIcon size={30} />
                <span>Original image unavailable</span>
              </div>
            )}

          </div>

          {/* DEHAZED IMAGE */}
          <div className="haze-image-card">

            <div className="comparison-label">
              <span>02</span>
              Dehazed Image
            </div>

            {haze?.dehazed_image_url &&
            !failedImages["Dehazed Image"] ? (
              <>
                {renderImage(
                  haze.dehazed_image_url,
                  "Dehazed Image"
                )}

                {renderDownloadButton(
                  haze.dehazed_image_url,
                  "dehazed-road-image.jpeg",
                  "Download Dehazed Image"
                )}
              </>
            ) : (
              <div className="visual-placeholder">
                <ImageIcon size={30} />
                <span>Dehazed image unavailable</span>
              </div>
            )}

          </div>

        </div>

        {/* PROCESSING INFORMATION */}
        <div className="processing-info">

          <div>
            <span>PROCESSING STATUS</span>
            <strong>
              {haze?.status || "Not available"}
            </strong>
          </div>

          {haze?.method && (
            <div>
              <span>PROCESSING METHOD</span>
              <strong>{haze.method}</strong>
            </div>
          )}

        </div>

      </div>

    </section>
  );
}

export default ProcessedImages;
