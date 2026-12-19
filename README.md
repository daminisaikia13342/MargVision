# MargVision 

## AI-Powered Road Visibility and Assistance System

MargVision is an AI-powered road visibility monitoring and assistance system designed to improve driving awareness in foggy and low-visibility conditions. It uses computer vision and deep learning techniques to analyse road images and provide useful insights about road conditions.

## Features

- **Fog Analysis:** Analyse fog conditions and classify road visibility.
- **Vehicle Detection:** Identify vehicles in road images using AI.
- **Lane Detection:** Detect visible road lane markings.
- **Distance Estimation:** Categorise relative vehicle distances as Near, Medium, or Far.
- **Haze Removal:** Enhance hazy road images to improve visibility.
- **Interactive Dashboard:** View image analysis and results through a user-friendly interface.

## 🛠️ Technology Stack

### Frontend
- React.js
- Vite
- CSS
- Axios

### Backend
- Python
- FastAPI
- Uvicorn

### AI and Computer Vision
- OpenCV
- PyTorch
- YOLO
- Transformers
- NumPy

## Project Structure

```text
MargVision/
│
├── backend/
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

1. Navigate to the backend folder.
2. Create and activate a Python virtual environment.
3. Install the dependencies:

```bash
pip install -r requirements.txt
```

4. Start the FastAPI application using the backend's configured entry point.

### Frontend Setup

1. Navigate to the frontend folder:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

## 🔗 API Integration

The frontend communicates with the FastAPI backend through:

**Endpoint:** `POST /api/upload`

The uploaded image is sent as multipart form data using the field name `file`.

## Project Objective

To develop an intelligent road visibility assistance system that helps users understand fog conditions, identify vehicles and lanes, estimate relative vehicle distances, and enhance hazy road images.

## 👥 Contributors

Developed collaboratively by the MargVision project team.

---

### MargVision – See Beyond the Fog. Drive Safer. 🌫️🚗
