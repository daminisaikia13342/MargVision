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

**Cloud & Deployment:** Amazon Web Services (AWS), Amazon EC2, AWS Amplify

**Server & Security:** Ubuntu Server, Nginx, Let's Encrypt, Certbot

**Version Control:** GitHub

## AWS Cloud Deployment

MargVision uses Amazon Web Services (AWS) to host its frontend and backend components separately.

### AWS Infrastructure

| Component | Technology / Service |
|---|---|
| Cloud Provider | Amazon Web Services (AWS) |
| Frontend Hosting | AWS Amplify |
| Backend Hosting | Amazon EC2 |
| AWS Region | Asia Pacific (Mumbai – ap-south-1) |
| Operating System | Ubuntu Server 24.04 LTS |
| EC2 Instance Type | m7i-flex.large |
| Backend Framework | FastAPI |
| Application Server | Uvicorn |
| Reverse Proxy | Nginx |
| HTTPS Certificate | Let's Encrypt |
| SSL Configuration | Certbot |
| Process Management | systemd |

### Backend Deployment on AWS EC2

The MargVision FastAPI backend is deployed on an Amazon EC2 instance running Ubuntu Server 24.04 LTS.

The deployment process includes:

1. Provisioning an EC2 instance on AWS.
2. Installing Python, Git, FFmpeg and the required dependencies.
3. Cloning the MargVision GitHub repository.
4. Setting up a Python virtual environment.
5. Installing backend dependencies using `requirements.txt`.
6. Configuring Uvicorn to serve the FastAPI application.
7. Creating a systemd service to manage the backend process and enable automatic startup.
8. Installing and configuring Nginx as a reverse proxy.
9. Configuring a DuckDNS subdomain to point to the EC2 public IP address.
10. Enabling HTTPS using a Let's Encrypt SSL certificate through Certbot.

The FastAPI backend runs on port 8000 internally, while Nginx handles incoming HTTPS requests and forwards them to the application.

The systemd service ensures that the backend runs in the background and automatically starts when the EC2 instance boots.

### Frontend and Backend Integration

The React frontend is hosted using AWS Amplify, while the FastAPI backend runs on AWS EC2.

The frontend communicates with the backend through a public HTTPS API endpoint.

The frontend API configuration uses the `VITE_API_BASE_URL` environment variable to specify the production backend URL.

CORS is configured in FastAPI to allow requests from the deployed frontend and the local development environment.

### Live Application and Backend URLs

**Frontend Application:**

https://margvision.amplify.app

**Backend API:**

https://margvision-api.duckdns.org

**Swagger API Documentation:**

https://margvision-api.duckdns.org/docs

**Backend Health Check:**

https://margvision-api.duckdns.org/health

### Backend Health Monitoring

MargVision includes a health-check endpoint to verify backend availability.

**Endpoint:** `GET /health`

Example response:

```json
{
  "status": "healthy",
  "backend": "Working"
}
```

### AWS Deployment Architecture

```text
                   USER
                     |
                     v
             AWS AMPLIFY HOSTING
                React + Vite
                     |
                  HTTPS
                     |
                     v
              DUCKDNS DOMAIN
                     |
                     v
                NGINX SERVER
                     |
                     v
              AWS EC2 INSTANCE
               Ubuntu 24.04
                     |
                     v
             FASTAPI + UVICORN
                Port 8000
                     |
                     v
          AI & COMPUTER VISION
             OpenCV + YOLO
              PyTorch + ML
                     |
                     v
             ANALYSIS RESULTS
                     |
                     v
              REACT FRONTEND
```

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

### Backend Setup (Local Development)

Clone the repository:

```bash
git clone https://github.com/daminisaikia13342/MargVision.git
cd MargVision/backend
```

Create and activate a Python virtual environment.

**Windows:**

```bash
python -m venv .venv
.venv\Scripts\activate
```

**Linux / macOS:**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI backend:

```bash
uvicorn main:app --reload
```

Local backend:

`http://127.0.0.1:8000`

Local API Documentation:

`http://127.0.0.1:8000/docs`

### Frontend Setup (Local Development)

Open a new terminal:

```bash
cd MargVision/frontend
npm install
npm run dev
```

Local frontend:

`http://localhost:5173`

For local development, the frontend uses the local backend URL unless `VITE_API_BASE_URL` is configured.

### Production Deployment

The production backend is hosted on AWS EC2 and is accessible through:

https://margvision-api.duckdns.org

The production frontend is hosted using AWS Amplify:

https://margvision.amplify.app

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Backend health check |
| POST | `/api/upload` | Image analysis |
| POST | `/api/video-upload` | Video analysis |
| GET | `/uploads/{filename}` | Access processed files |

## Project Objective

To develop an intelligent road visibility assistance system that combines computer vision, vehicle detection, lane detection, relative distance estimation, and haze removal to improve road-condition awareness.

## Limitations

- Distance estimation provides relative categories rather than actual physical measurements.
- Analysis accuracy may vary depending on lighting, fog density, video quality and environmental conditions.
- MargVision is a prototype and is not a certified driver-assistance system.

## Contributors

Developed collaboratively by the MargVision project team.

---

**MargVision – See Beyond the Fog. Drive Safer.**
