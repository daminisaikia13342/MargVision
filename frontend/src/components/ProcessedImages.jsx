
import { getImageUrl } from "../api";
import {
  CarFront,
  Route,
  Scan,
  Eye,
  ImageIcon,
  Download
} from "lucide-react";

function ProcessedImages({ analysis }) {
  if (!analysis) return null;

  const processedImages = [
    {
      title: "Vehicle Detection",
      description: "Vehicles identified using YOLO.",
      url: analysis.annotated_image_url,
      icon: CarFront,
      tag: "OBJECT DETECTION",
      filename: "vehicle-detection.jpeg",
    },
    {
      title: "Lane Detection",
      description: "Detected road lane markings.",
      url: analysis.lane_annotated_image_url,
      icon: Route,
      tag: "ROAD ANALYSIS",
      filename: "lane-detection.jpeg",
    },
    {
      title: "Distance Estimation",
      description: "Relative distance of detected vehicles.",
      url: analysis.distance_annotated_image_url,
      icon: Scan,
      tag: "DEPTH ANALYSIS",
      filename: "distance-estimation.jpeg",
    },
  ];

  const haze = analysis.haze_removal;

  const downloadImage = async (url, filename) => {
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
    }
  };

  return (
    <section className="processed-section" id="lane-detection">

      <div className="section-header">
        <span className="section-label">COMPUTER VISION</span>
        <h2>Visual Analysis</h2>
        <p>AI-generated road analysis and image processing results.</p>
      </div>

      <div className="processed-grid">
        {processedImages.map((item) => {
          const Icon = item.icon;

          return (
            <div className="visual-card" key={item.title}>
              <div className="visual-card-header">
                <div className="visual-icon">
                  <Icon size={20} />
                </div>
                <span className="visual-tag">{item.tag}</span>
              </div>

              <h3>{item.title}</h3>
              <p className="visual-description">
                {item.description}
              </p>

              {item.url ? (
                <>
                  <img
                    className="visual-image"
                    src={getImageUrl(item.url)}
                    alt={item.title}
                  />

                  <button
                    className="download-button"
                    onClick={() =>
                      downloadImage(item.url, item.filename)
                    }
                  >
                    <Download size={16} />
                    Download Image
                  </button>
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

      <div className="haze-panel">
        <div className="haze-heading">
          <div className="visual-icon">
            <Eye size={20} />
          </div>
          <div>
            <h3>Haze Removal</h3>
            <p>Compare the original image with the enhanced image.</p>
          </div>
        </div>

        <div className="haze-comparison">
          <div className="haze-image-card">
            <div className="comparison-label">
              <span>01</span>
              Original Image
            </div>

            {haze?.original_image_url ? (
              <>
                <img
                  src={getImageUrl(haze.original_image_url)}
                  alt="Original road image"
                />
                <button
                  className="download-button"
                  onClick={() =>
                    downloadImage(
                      haze.original_image_url,
                      "original-road-image.jpeg"
                    )
                  }
                >
                  <Download size={16} />
                  Download Original
                </button>
              </>
            ) : (
              <p>Original image unavailable.</p>
            )}
          </div>

          <div className="haze-image-card">
            <div className="comparison-label">
              <span>02</span>
              Dehazed Image
            </div>

            {haze?.dehazed_image_url ? (
              <>
                <img
                  src={getImageUrl(haze.dehazed_image_url)}
                  alt="Dehazed road image"
                />
                <button
                  className="download-button"
                  onClick={() =>
                    downloadImage(
                      haze.dehazed_image_url,
                      "dehazed-road-image.jpeg"
                    )
                  }
                >
                  <Download size={16} />
                  Download Dehazed Image
                </button>
              </>
            ) : (
              <p>Dehazed image unavailable.</p>
            )}
          </div>
        </div>

        {haze?.method && (
          <div className="processing-info">
            <span>PROCESSING METHOD</span>
            <strong>{haze.method}</strong>
          </div>
        )}
      </div>

    </section>
  );
}

export default ProcessedImages;
