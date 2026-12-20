
import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

const API = axios.create({
  baseURL: API_BASE_URL,
});

// IMAGE UPLOAD
export const uploadRoadImage = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await API.post("/api/upload", formData);
  return response.data;
};

// VIDEO UPLOAD
export const uploadRoadVideo = async (file) => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await API.post("/api/video-upload", formData);
  return response.data;
};

// IMAGE URL
export const getImageUrl = (imagePath) => {
  if (!imagePath) return null;

  if (imagePath.startsWith("http")) return imagePath;

  return `${API_BASE_URL}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
};

// VIDEO URL
export const getVideoUrl = (videoPath) => {
  if (!videoPath) return null;

  if (videoPath.startsWith("http")) return videoPath;

  return `${API_BASE_URL}${videoPath.startsWith("/") ? "" : "/"}${videoPath}`;
};

export default API;
