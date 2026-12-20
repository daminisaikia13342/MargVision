# MargVision

## AI-Powered Road Visibility and Assistance System

**MargVision – See Beyond the Fog. Drive Safer.**

MargVision is an AI-powered road visibility monitoring system designed to analyse road images and videos in foggy and low-visibility conditions using computer vision and deep learning.

## Features

- **Fog Analysis:** Classifies road visibility as Clear, Light Fog, Moderate Fog, or Dense Fog.
- **Vehicle Detection:** Detects cars, motorcycles, buses, and trucks using YOLO.
- **Lane Detection:** Identifies visible road lane markings using OpenCV.
- **Distance Estimation:** Categorises relative vehicle distances as Near, Medium, or Far.
- **Haze Removal:** Enhances hazy road images and video frames.
- **Video Analysis:** Processes uploaded MP4 videos and generates annotated and dehazed outputs.
- **Interactive Dashboard:** Provides a user-friendly interface to upload images and videos and view analysis results.

## Technology Stack

**Frontend:** React.js, Vite, JavaScript, CSS, Axios

**Backend:** Python, FastAPI, Uvicorn

**AI & Computer Vision:** OpenCV, PyTorch, YOLO26n, Transformers, Depth Anything V2, NumPy

**Video Processing:** FFmpeg, H.264

## Project Structure

```text
MargVision/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── services/
│       ├── fog_analysis.py
│       ├── vehicle_detection.py
│       ├── lane_detection.py
│       ├── distance_estimation.py
│       ├── haze_removal.py
│       └── video_analysis.py
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## Getting Started

### Backend Setup

```bash
git clone https://github.com/daminisaikia13342/MargVision.git
cd MargVision/backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Backend: `http://127.0.0.1:8000`

API Documentation: `http://127.0.0.1:8000/docs`

### Frontend Setup

Open a new terminal:

```bash
cd MargVision/frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Backend health check |
| POST | `/api/upload` | Image analysis |
| POST | `/api/video-upload` | Video analysis |
| GET | `/uploads/{filename}` | Access processed files |

## Project Objective

To develop an intelligent road visibility assistance system that combines computer vision, vehicle detection, lane detection, relative distance estimation, and haze removal to improve road-condition awareness.

**Note:** Distance estimation provides relative categories rather than actual measurements. MargVision is a prototype and is not a certified driver-assistance system.

## Contributors

Developed collaboratively by the MargVision project team.

---

**MargVision – See Beyond the Fog. Drive Safer.**
