
import { useRef, useState, useEffect } from "react";
import {
  UploadCloud,
  Image,
  X,
  LoaderCircle
} from "lucide-react";

function ImageUpload({ onAnalyze, loading, resetSignal }) {
  const fileInputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");

  // Clear upload when parent requests a reset
  useEffect(() => {
    setSelectedFile(null);
    setPreview(null);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, [resetSignal]);

  const handleFile = (file) => {
    if (!file) return;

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

    setError("");
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleDrop = (event) => {
    event.preventDefault();
    if (!loading) {
      handleFile(event.dataTransfer.files[0]);
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    setPreview(null);
    setError("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <section className="upload-section">
      <div className="section-header">
        <div>
          <span className="section-label">IMAGE PROCESSING</span>
          <h2>Upload Road Image</h2>
          <p>Upload a road image to begin AI-powered analysis.</p>
        </div>
      </div>

      <div
        className="upload-box"
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
      >
        {preview ? (
          <div className="preview-container">
            <img src={preview} alt="Selected road preview" />

            <button
              className="remove-image"
              onClick={clearFile}
              disabled={loading}
              aria-label="Remove image"
            >
              <X size={18} />
            </button>
          </div>
        ) : (
          <>
            <div className="upload-icon">
              <UploadCloud size={32} />
            </div>

            <h3>Drag and drop your road image</h3>
            <p>or choose an image from your device</p>

            <button
              className="browse-button"
              onClick={() => fileInputRef.current.click()}
              disabled={loading}
            >
              <Image size={17} />
              Browse Images
            </button>
          </>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp"
          hidden
          onChange={(event) => handleFile(event.target.files[0])}
        />
      </div>

      {error && <p className="upload-error">{error}</p>}

      {selectedFile && (
        <div className="selected-file">
          <div>
            <strong>{selectedFile.name}</strong>
            <span>
              {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
            </span>
          </div>

          <button
            className="analyze-button"
            onClick={() => onAnalyze(selectedFile)}
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle className="spin" size={18} />
                Analyzing...
              </>
            ) : (
              "Analyze Image"
            )}
          </button>
        </div>
      )}

      <p className="upload-note">
        Supported formats: JPG, JPEG, PNG and WEBP · Maximum size: 10 MB
      </p>
    </section>
  );
}

export default ImageUpload;
