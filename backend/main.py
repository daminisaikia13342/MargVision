
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from uuid import uuid4
from fastapi.middleware.cors import CORSMiddleware
import cv2

from services.fog_analysis import analyze_fog
from services.vehicle_detection import detect_vehicles
from services.lane_detection import detect_lanes
from services.distance_estimation import estimate_vehicle_distances
from services.haze_removal import dehaze_image
from services.video_analysis import analyze_video


app = FastAPI(
    title="MargVision API",
    description="Intelligent Fog Detection and Road Safety System",
    version="1.2.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# UPLOAD DIRECTORY
# --------------------------------------------------

UPLOAD_DIR = Path(__file__).resolve().parent / "uploads"
UPLOAD_DIR.mkdir(exist_ok=True)

app.mount(
    "/uploads",
    StaticFiles(directory=UPLOAD_DIR),
    name="uploads"
)


# --------------------------------------------------
# UPLOAD CONFIGURATION
# --------------------------------------------------

MAX_FILE_SIZE = 10 * 1024 * 1024
MAX_VIDEO_SIZE = 100 * 1024 * 1024

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}
ALLOWED_VIDEO_EXTENSIONS = {".mp4"}


# --------------------------------------------------
# HOME
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "project": "MargVision",
        "message": "Welcome to MargVision Backend!",
        "status": "Running"
    }


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "backend": "Working"
    }


# --------------------------------------------------
# IMAGE UPLOAD AND ANALYSIS
# --------------------------------------------------

@app.post("/api/upload")
async def upload_image(file: UploadFile = File(...)):

    extension = Path(file.filename or "").suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, JPEG, PNG and WEBP images are allowed."
        )

    image_data = await file.read(MAX_FILE_SIZE + 1)

    if not image_data:
        raise HTTPException(
            status_code=400,
            detail="Uploaded image is empty."
        )

    if len(image_data) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image size must not exceed 10 MB."
        )

    # Validate image signature
    valid_image = False

    if extension in {".jpg", ".jpeg"}:
        valid_image = image_data.startswith(b"\xff\xd8\xff")

    elif extension == ".png":
        valid_image = image_data.startswith(b"\x89PNG\r\n\x1a\n")

    elif extension == ".webp":
        valid_image = (
            image_data.startswith(b"RIFF")
            and image_data[8:12] == b"WEBP"
        )

    if not valid_image:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is not a valid image."
        )

    unique_filename = f"{uuid4().hex}{extension}"

    file_path = UPLOAD_DIR / unique_filename

    file_path.write_bytes(image_data)

    lane_output_path = UPLOAD_DIR / f"lanes_{unique_filename}"
    distance_output_path = UPLOAD_DIR / f"distance_{unique_filename}"
    haze_output_path = UPLOAD_DIR / f"haze_{unique_filename}"

    try:

        # 1. Fog analysis
        fog_result = analyze_fog(str(file_path))

        # 2. Vehicle detection
        vehicle_result = detect_vehicles(str(file_path))

        # 3. Lane detection
        lane_result = detect_lanes(
            str(file_path),
            vehicle_boxes=vehicle_result["vehicle_boxes"]
        )

        # 4. Relative distance estimation
        distance_result = estimate_vehicle_distances(
            str(file_path),
            vehicle_result["vehicle_detections"]
        )

        # 5. Haze removal
        haze_result = dehaze_image(
            str(file_path),
            str(haze_output_path)
        )

        # 6. Save lane-annotated image
        saved = cv2.imwrite(
            str(lane_output_path),
            lane_result["annotated_image"]
        )

        if not saved:
            raise RuntimeError(
                "Could not save lane-annotated image."
            )

        # 7. Create distance-annotated image
        distance_image = cv2.imread(str(file_path))

        if distance_image is None:
            raise RuntimeError(
                "Could not read image for distance annotation."
            )

        distance_colors = {
            "Near": (0, 0, 255),
            "Medium": (0, 165, 255),
            "Far": (0, 200, 0)
        }

        for vehicle in distance_result:

            x1, y1, x2, y2 = vehicle["bounding_box"]

            category = vehicle["distance_category"]
            vehicle_name = vehicle["vehicle"]

            color = distance_colors.get(
                category,
                (255, 255, 255)
            )

            cv2.rectangle(
                distance_image,
                (x1, y1),
                (x2, y2),
                color,
                2
            )

            label = f"{vehicle_name} - {category}"

            (text_width, text_height), baseline = cv2.getTextSize(
                label,
                cv2.FONT_HERSHEY_SIMPLEX,
                0.5,
                2
            )

            label_y = max(y1, text_height + 10)

            cv2.rectangle(
                distance_image,
                (x1, label_y - text_height - 8),
                (x1 + text_width + 6, label_y + baseline),
                color,
                -1
            )

            cv2.putText(
                distance_image,
                label,
                (x1 + 3, label_y - 4),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.5,
                (255, 255, 255),
                2
            )

        saved = cv2.imwrite(
            str(distance_output_path),
            distance_image
        )

        if not saved:
            raise RuntimeError(
                "Could not save distance-annotated image."
            )

    except Exception as error:

        for output_path in [
            file_path,
            lane_output_path,
            distance_output_path,
            haze_output_path
        ]:
            output_path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=500,
            detail=f"Image analysis failed: {str(error)}"
        )

    return {
        "project": "MargVision",
        "message": "Image uploaded and analysed successfully!",
        "filename": unique_filename,
        "size_bytes": len(image_data),
        "status": "success",

        "image_url": f"/uploads/{unique_filename}",

        "fog_analysis": fog_result,

        "vehicle_analysis": {
            "vehicle_counts": vehicle_result["vehicle_counts"],
            "total_vehicles": vehicle_result["total_vehicles"]
        },

        "lane_analysis": {
            "lane_detected": lane_result["lane_detected"],
            "lane_line_candidates": lane_result["lane_line_candidates"]
        },

        "distance_analysis": {
            "distance_type": "Relative",
            "total_vehicles_analyzed": len(distance_result),
            "vehicles": distance_result
        },

        "haze_removal": {
            "status": haze_result["status"],
            "method": haze_result["method"],
            "original_image_url": f"/uploads/{unique_filename}",
            "dehazed_image_url": f"/uploads/haze_{unique_filename}"
        },

        "annotated_image_url": vehicle_result["annotated_image"],

        "lane_annotated_image_url": (
            f"/uploads/lanes_{unique_filename}"
        ),

        "distance_annotated_image_url": (
            f"/uploads/distance_{unique_filename}"
        )
    }


# --------------------------------------------------
# VIDEO UPLOAD AND ANALYSIS
# --------------------------------------------------

@app.post("/api/video-upload")
def upload_video(file: UploadFile = File(...)):

    extension = Path(file.filename or "").suffix.lower()

    if extension not in ALLOWED_VIDEO_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Only MP4 video files are allowed."
        )

    video_data = file.file.read(MAX_VIDEO_SIZE + 1)

    if not video_data:
        raise HTTPException(
            status_code=400,
            detail="Uploaded video is empty."
        )

    if len(video_data) > MAX_VIDEO_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Video size must not exceed 100 MB."
        )

    # Validate MP4 container signature
    if len(video_data) < 12 or video_data[4:8] != b"ftyp":
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is not a valid MP4 video."
        )

    unique_filename = f"input_{uuid4().hex}.mp4"
    video_path = UPLOAD_DIR / unique_filename

    try:

        video_path.write_bytes(video_data)

        # Run video analysis
        video_result = analyze_video(
            video_path=video_path,
            output_dir=UPLOAD_DIR,
            sample_fps=2
        )

        return {
            "project": "MargVision",
            "message": "Video uploaded and analysed successfully!",
            "filename": unique_filename,
            "size_bytes": len(video_data),
            "status": "success",

            "video_analysis": video_result,

            "annotated_video_url": (
                video_result["annotated_video_url"]
            ),

            "dehazed_video_url": (
                video_result["dehazed_video_url"]
            ),

            "processed_frames": (
                video_result["processed_frames"]
            ),

            "frame_results": (
                video_result["frame_results"]
            )
        }

    except HTTPException:
        raise

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Video analysis failed: {str(error)}"
        )

    finally:

        # Remove original input video after processing
        video_path.unlink(missing_ok=True)
