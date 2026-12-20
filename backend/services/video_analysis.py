
import cv2
import uuid
import tempfile
import subprocess
import shutil
from pathlib import Path

from services.fog_analysis import analyze_fog
from services.vehicle_detection import detect_vehicles
from services.lane_detection import detect_lanes
from services.distance_estimation import estimate_vehicle_distances
from services.haze_removal import dehaze_image


def get_ffmpeg_path():
    # First check whether FFmpeg is available in system PATH
    ffmpeg = shutil.which("ffmpeg")

    if ffmpeg:
        return ffmpeg

    # Windows WinGet installation fallback
    winget_dir = (
        Path.home()
        / "AppData"
        / "Local"
        / "Microsoft"
        / "WinGet"
        / "Packages"
    )

    matches = list(
        winget_dir.glob(
            "Gyan.FFmpeg.Essentials_*/ffmpeg-*/bin/ffmpeg.exe"
        )
    )

    if matches:
        return str(matches[0])

    raise FileNotFoundError(
        "FFmpeg was not found. Please install FFmpeg "
        "and make sure it is available in PATH."
    )


def convert_to_h264(video_path):
    """
    Convert an MP4 video to browser-compatible H.264.
    """

    video_path = Path(video_path)

    temp_path = video_path.with_name(
        f"{video_path.stem}_h264.mp4"
    )

    try:
        subprocess.run(
            [
                get_ffmpeg_path(),
                "-y",
                "-i", str(video_path),
                "-an",
                "-c:v", "libx264",
                "-preset", "fast",
                "-crf", "23",
                "-pix_fmt", "yuv420p",
                "-movflags", "+faststart",
                str(temp_path)
            ],
            check=True,
            capture_output=True,
            text=True
        )

        if not temp_path.exists() or temp_path.stat().st_size == 0:
            raise RuntimeError(
                "H.264 conversion produced an empty file."
            )

        # Replace original video only after successful conversion
        temp_path.replace(video_path)

    except Exception:
        temp_path.unlink(missing_ok=True)
        raise


def analyze_video(video_path, output_dir, sample_fps=2):

    if sample_fps <= 0:
        raise ValueError("sample_fps must be greater than zero.")

    video_path = Path(video_path)
    output_dir = Path(output_dir)

    output_dir.mkdir(parents=True, exist_ok=True)

    cap = cv2.VideoCapture(str(video_path))

    if not cap.isOpened():
        raise ValueError("Unable to open uploaded video.")

    original_fps = cap.get(cv2.CAP_PROP_FPS)

    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))

    if original_fps <= 0 or width <= 0 or height <= 0:
        cap.release()
        raise ValueError("Invalid video properties.")

    # Process approximately sample_fps frames per second
    sample_interval = max(
        1,
        round(original_fps / sample_fps)
    )

    output_fps = original_fps / sample_interval

    video_id = uuid.uuid4().hex

    annotated_path = output_dir / f"annotated_{video_id}.mp4"
    dehazed_path = output_dir / f"dehazed_{video_id}.mp4"

    fourcc = cv2.VideoWriter_fourcc(*"mp4v")

    annotated_writer = cv2.VideoWriter(
        str(annotated_path),
        fourcc,
        output_fps,
        (width, height)
    )

    dehazed_writer = cv2.VideoWriter(
        str(dehazed_path),
        fourcc,
        output_fps,
        (width, height)
    )

    if not annotated_writer.isOpened() or not dehazed_writer.isOpened():

        cap.release()
        annotated_writer.release()
        dehazed_writer.release()

        annotated_path.unlink(missing_ok=True)
        dehazed_path.unlink(missing_ok=True)

        raise RuntimeError(
            "Could not create output video files."
        )

    frame_results = []

    processed_frames = 0
    frame_index = 0

    try:

        with tempfile.TemporaryDirectory() as temp_folder:

            temp_folder = Path(temp_folder)

            while True:

                success, frame = cap.read()

                if not success:
                    break

                # Skip frames to reduce processing time
                if frame_index % sample_interval != 0:
                    frame_index += 1
                    continue

                frame_path = (
                    temp_folder / f"frame_{processed_frames}.jpg"
                )

                dehazed_frame_path = (
                    temp_folder / f"dehazed_{processed_frames}.jpg"
                )

                if not cv2.imwrite(str(frame_path), frame):
                    raise RuntimeError(
                        "Could not save temporary frame."
                    )

                # 1. Fog analysis
                fog_result = analyze_fog(str(frame_path))

                # 2. Vehicle detection
                vehicle_result = detect_vehicles(
                    str(frame_path),
                    save_annotated=False
                )

                # 3. Lane detection
                lane_result = detect_lanes(
                    str(frame_path),
                    vehicle_boxes=vehicle_result["vehicle_boxes"]
                )

                # 4. Relative vehicle distance estimation
                distance_result = estimate_vehicle_distances(
                    str(frame_path),
                    vehicle_result["vehicle_detections"]
                )

                # 5. Independent haze removal
                dehaze_image(
                    str(frame_path),
                    str(dehazed_frame_path)
                )

                dehazed_frame = cv2.imread(
                    str(dehazed_frame_path)
                )

                if dehazed_frame is None:
                    raise RuntimeError(
                        "Could not read dehazed frame."
                    )

                if dehazed_frame.shape[:2] != (height, width):

                    dehazed_frame = cv2.resize(
                        dehazed_frame,
                        (width, height)
                    )

                # Start with lane-annotated frame
                annotated_frame = lane_result[
                    "annotated_image"
                ].copy()

                distance_by_box = {
                    tuple(item["bounding_box"]): item
                    for item in distance_result
                }

                colors = {
                    "Near": (0, 0, 255),
                    "Medium": (0, 165, 255),
                    "Far": (0, 200, 0)
                }

                # Draw vehicle boxes and distance categories
                for vehicle in vehicle_result["vehicle_detections"]:

                    box = tuple(vehicle["box"])

                    x1, y1, x2, y2 = box

                    distance = distance_by_box.get(box)

                    category = (
                        distance["distance_category"]
                        if distance else "Unknown"
                    )

                    color = colors.get(
                        category,
                        (255, 255, 255)
                    )

                    cv2.rectangle(
                        annotated_frame,
                        (x1, y1),
                        (x2, y2),
                        color,
                        2
                    )

                    label = (
                        f'{vehicle["vehicle"]} - {category}'
                    )

                    cv2.putText(
                        annotated_frame,
                        label,
                        (x1, max(y1 - 8, 20)),
                        cv2.FONT_HERSHEY_SIMPLEX,
                        0.5,
                        color,
                        2
                    )

                # Display fog classification
                cv2.putText(
                    annotated_frame,
                    f'Fog: {fog_result["fog_level"]}',
                    (15, 30),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.7,
                    (255, 255, 255),
                    2
                )

                # Write both output videos
                annotated_writer.write(annotated_frame)
                dehazed_writer.write(dehazed_frame)

                # Store analysis results
                frame_results.append({

                    "frame": processed_frames,

                    "fog_analysis": fog_result,

                    "vehicle_counts": vehicle_result[
                        "vehicle_counts"
                    ],

                    "total_vehicles": vehicle_result[
                        "total_vehicles"
                    ],

                    "lane_analysis": {

                        "lane_detected": lane_result[
                            "lane_detected"
                        ],

                        "lane_line_candidates": lane_result[
                            "lane_line_candidates"
                        ]

                    },

                    "distance_analysis": distance_result

                })

                processed_frames += 1
                frame_index += 1

    except Exception:

        annotated_writer.release()
        dehazed_writer.release()
        cap.release()

        annotated_path.unlink(missing_ok=True)
        dehazed_path.unlink(missing_ok=True)

        raise

    finally:

        cap.release()
        annotated_writer.release()
        dehazed_writer.release()

    if processed_frames == 0:

        annotated_path.unlink(missing_ok=True)
        dehazed_path.unlink(missing_ok=True)

        raise ValueError(
            "No video frames were processed."
        )

    # Automatically convert both videos to H.264
    try:

        convert_to_h264(annotated_path)

        convert_to_h264(dehazed_path)

    except Exception:

        annotated_path.unlink(missing_ok=True)
        dehazed_path.unlink(missing_ok=True)

        raise

    return {

        "status": "success",

        "processed_frames": processed_frames,

        "original_fps": original_fps,

        "analysis_fps": output_fps,

        "video_width": width,

        "video_height": height,

        "annotated_video_url": (
            f"/uploads/{annotated_path.name}"
        ),

        "dehazed_video_url": (
            f"/uploads/{dehazed_path.name}"
        ),

        "frame_results": frame_results

    }
