
from ultralytics import YOLO
from pathlib import Path
import cv2

# Load YOLO model
model = YOLO("yolo26n.pt")

VEHICLE_CLASSES = {
    2: "Car",
    3: "Motorcycle",
    5: "Bus",
    7: "Truck"
}

# Detection settings
CONFIDENCE_THRESHOLD = 0.35
IOU_THRESHOLD = 0.45

# Maximum allowed bounding-box area
MAX_BOX_AREA_RATIO = 0.65

# Reject suspicious boxes covering almost the entire width
MAX_BOX_WIDTH_RATIO = 0.85
LARGE_BOX_AREA_RATIO = 0.30


def calculate_iou(box1, box2):
    """Calculate Intersection over Union between two boxes."""

    x1 = max(box1[0], box2[0])
    y1 = max(box1[1], box2[1])
    x2 = min(box1[2], box2[2])
    y2 = min(box1[3], box2[3])

    intersection_width = max(0, x2 - x1)
    intersection_height = max(0, y2 - y1)

    intersection = intersection_width * intersection_height

    area1 = max(0, box1[2] - box1[0]) * max(
        0, box1[3] - box1[1]
    )

    area2 = max(0, box2[2] - box2[0]) * max(
        0, box2[3] - box2[1]
    )

    union = area1 + area2 - intersection

    if union <= 0:
        return 0.0

    return intersection / union


def detect_vehicles(image_path, save_annotated=True):

    results = model.predict(
        source=str(image_path),
        conf=CONFIDENCE_THRESHOLD,
        iou=IOU_THRESHOLD,
        imgsz=640,
        max_det=100,
        classes=list(VEHICLE_CLASSES.keys()),
        save=False,
        verbose=False
    )

    vehicle_counts = {
        "cars": 0,
        "motorcycles": 0,
        "buses": 0,
        "trucks": 0
    }

    vehicle_boxes = []
    vehicle_detections = []
    annotated_image = None

    for result in results:

        original_image = result.orig_img

        image_height, image_width = original_image.shape[:2]
        image_area = image_width * image_height

        candidates = []

        # Collect and validate detections
        for box in result.boxes:

            class_id = int(box.cls[0])
            confidence = float(box.conf[0])

            if class_id not in VEHICLE_CLASSES:
                continue

            coordinates = box.xyxy[0].cpu().tolist()

            x1, y1, x2, y2 = [
                int(value) for value in coordinates
            ]

            # Clip coordinates to image boundaries
            x1 = max(0, min(x1, image_width - 1))
            y1 = max(0, min(y1, image_height - 1))
            x2 = max(0, min(x2, image_width))
            y2 = max(0, min(y2, image_height))

            box_width = x2 - x1
            box_height = y2 - y1

            if box_width <= 0 or box_height <= 0:
                continue

            box_area = box_width * box_height

            area_ratio = box_area / image_area
            width_ratio = box_width / image_width

            # Reject implausibly large detections
            if area_ratio > MAX_BOX_AREA_RATIO:
                continue

            # Reject suspicious boxes spanning almost
            # the entire image width
            if (
                width_ratio > MAX_BOX_WIDTH_RATIO
                and area_ratio > LARGE_BOX_AREA_RATIO
            ):
                continue

            # Reject extremely thin detections
            aspect_ratio = box_width / box_height

            if aspect_ratio > 5.0 or aspect_ratio < 0.15:
                continue

            candidates.append({
                "class_id": class_id,
                "vehicle": VEHICLE_CLASSES[class_id],
                "box": (x1, y1, x2, y2),
                "confidence": confidence
            })

        # Sort by confidence, highest first
        candidates.sort(
            key=lambda item: item["confidence"],
            reverse=True
        )

        # Remove duplicate detections
        selected = []

        for candidate in candidates:

            duplicate = False

            for existing in selected:

                iou = calculate_iou(
                    candidate["box"],
                    existing["box"]
                )

                if iou > 0.40:
                    duplicate = True
                    break

            if not duplicate:
                selected.append(candidate)

        # Build final vehicle detection results
        for detection in selected:

            name = detection["vehicle"]
            bounding_box = detection["box"]

            vehicle_boxes.append(bounding_box)

            vehicle_detections.append({
                "vehicle": name,
                "box": bounding_box,
                "confidence": round(
                    detection["confidence"], 3
                )
            })

            if name == "Car":
                vehicle_counts["cars"] += 1

            elif name == "Motorcycle":
                vehicle_counts["motorcycles"] += 1

            elif name == "Bus":
                vehicle_counts["buses"] += 1

            elif name == "Truck":
                vehicle_counts["trucks"] += 1

        # Draw only filtered detections
        annotated_image = original_image.copy()

        for detection in selected:

            x1, y1, x2, y2 = detection["box"]

            name = detection["vehicle"]
            confidence = detection["confidence"]

            label = f"{name} {confidence:.2f}"

            cv2.rectangle(
                annotated_image,
                (x1, y1),
                (x2, y2),
                (0, 255, 0),
                2
            )

            cv2.putText(
                annotated_image,
                label,
                (x1, max(20, y1 - 8)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.5,
                (0, 255, 0),
                2
            )

    # Save annotated image
    annotated_url = None

    if save_annotated and annotated_image is not None:

        output_dir = (
            Path(__file__).resolve().parent.parent / "uploads"
        )

        output_dir.mkdir(exist_ok=True)

        output_path = (
            output_dir / f"annotated_{Path(image_path).name}"
        )

        saved = cv2.imwrite(
            str(output_path),
            annotated_image
        )

        if not saved:
            raise RuntimeError(
                "Could not save annotated image."
            )

        annotated_url = f"/uploads/{output_path.name}"

    return {
        "vehicle_counts": vehicle_counts,
        "total_vehicles": sum(vehicle_counts.values()),
        "vehicle_boxes": vehicle_boxes,
        "vehicle_detections": vehicle_detections,
        "annotated_image": annotated_url,
        "annotated_frame": annotated_image
    }
