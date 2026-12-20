
import { useRef, useState, useEffect } from "react";
import {
  UploadCloud,
  Image,
  Video,
  X,
  LoaderCircle
} from "lucide-react";

function ImageUpload({
  onAnalyze,
  onAnalyzeVideo,
  loading,
  resetSignal
}) {
  const fileInputRef = useRef(null);

  const [uploadType, setUploadType] = useState("image");
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");

  // Release preview URLs to prevent memory leaks
  useEffect(() => {
    if (!preview) return;

    return () => {
      URL.revokeObjectURL(preview);
    };
  }, [preview]);

  // Reset upload when parent requests it
  useEffect(() => {
    setSelectedFile(null);
    setPreview(null);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [resetSignal]);

  // Clear selected file
  const clearFile = () => {
    setSelectedFile(null);
    setPreview(null);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Switch between image and video uploads
  const handleUploadType = (type) => {
    if (loading) return;

    setUploadType(type);
    clearFile();
  };

  // Validate and preview selected file
  const handleFile = (file) => {
    if (!file) return;

    setError("");

    if (uploadType === "image") {
      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp"
      ];

      if (!allowedTypes.includes(file.type)) {
        setError("Please select a JPG, PNG or WEBP image.");
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        setError("Image size must not exceed 10 MB.");
        return;
      }
    }

    if (uploadType === "video") {
      const isMP4 =
        file.type === "video/mp4" ||
        file.name.toLowerCase().endsWith(".mp4");

      if (!isMP4) {
        setError("Please select an MP4 video.");
        return;
      }

      if (file.size > 100 * 1024 * 1024) {
        setError("Video size must not exceed 100 MB.");
        return;
      }
    }

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  // Handle drag and drop
  const handleDrop = (event) => {
    event.preventDefault();

    if (!loading) {
      handleFile(event.dataTransfer.files[0]);
    }
  };

  // Analyze selected file
  const handleAnalyze = () => {
    if (!selectedFile || loading) return;

    if (uploadType === "image") {
      onAnalyze(selectedFile);
    } else if (onAnalyzeVideo) {
      onAnalyzeVideo(selectedFile);
    } else {
      setError("Video analysis is not connected yet.");
    }
  };

  const formatFileSize = (size) => {
    return (size / (1024 * 1024)).toFixed(2);
  };

  return (
    <section className="upload-section">

      <div className="section-header">
        <div>
          <span className="section-label">
            MEDIA PROCESSING
          </span>

          <h2>Upload Road Media</h2>

          <p>
            Upload a road image or video for
            AI-powered fog detection and road safety analysis.
          </p>
        </div>
      </div>

      {/* Image / Video Selection */}
      <div className="upload-mode-selector">

        <button
          type="button"
          className={`upload-mode-button ${
            uploadType === "image" ? "active" : ""
          }`}
          onClick={() => handleUploadType("image")}
          disabled={loading}
        >
          <Image size={18} />
          Image Upload
        </button>

        <button
          type="button"
          className={`upload-mode-button ${
            uploadType === "video" ? "active" : ""
          }`}
          onClick={() => handleUploadType("video")}
          disabled={loading}
        >
          <Video size={18} />
          Video Upload
        </button>

      </div>

      {/* Upload Area */}
      <div
        className="upload-box"
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
      >

        {preview ? (

          <div className="preview-container">

            {uploadType === "image" ? (
              <img
                src={preview}
                alt="Selected road preview"
              />
            ) : (
              <video
                src={preview}
                controls
                muted
                playsInline
                className="video-preview"
              />
            )}

            <button
              type="button"
              className="remove-image"
              onClick={clearFile}
              disabled={loading}
              aria-label="Remove uploaded file"
            >
              <X size={18} />
            </button>

          </div>

        ) : (

          <>
            <div className="upload-icon">
              {uploadType === "image" ? (
                <UploadCloud size={32} />
              ) : (
                <Video size={32} />
              )}
            </div>

            <h3>
              {uploadType === "image"
                ? "Drag and drop your road image"
                : "Drag and drop your road video"}
            </h3>

            <p>
              or choose a file from your device
            </p>

            <button
              type="button"
              className="browse-button"
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
            >
              {uploadType === "image" ? (
                <Image size={17} />
              ) : (
                <Video size={17} />
              )}

              Browse {uploadType === "image" ? "Images" : "Videos"}
            </button>
          </>

        )}

        <input
          ref={fileInputRef}
          type="file"
          accept={
            uploadType === "image"
              ? ".jpg,.jpeg,.png,.webp"
              : ".mp4,video/mp4"
          }
          hidden
          onChange={(event) => {
            handleFile(event.target.files[0]);
            event.target.value = "";
          }}
        />

      </div>

      {/* Error Message */}
      {error && (
        <p className="upload-error">
          {error}
        </p>
      )}

      {/* Selected File Details */}
      {selectedFile && (

        <div className="selected-file">

          <div>
            <strong>{selectedFile.name}</strong>

            <span>
              {formatFileSize(selectedFile.size)} MB
            </span>
          </div>

          <button
            type="button"
            className="analyze-button"
            onClick={handleAnalyze}
            disabled={
              loading ||
              (uploadType === "video" && !onAnalyzeVideo)
            }
          >

            {loading ? (
              <>
                <LoaderCircle
                  className="spin"
                  size={18}
                />
                Analyzing...
              </>
            ) : (
              uploadType === "image"
                ? "Analyze Image"
                : "Analyze Video"
            )}

          </button>

        </div>

      )}

      {/* Supported Formats */}
      <p className="upload-note">

        {uploadType === "image"
          ? "Supported formats: JPG, JPEG, PNG and WEBP · Maximum size: 10 MB"
          : "Supported format: MP4 · Maximum size: 100 MB"}

      </p>

    </section>
  );
}

export default ImageUpload;
