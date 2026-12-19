
from ultralytics import YOLO
from pathlib import Path
import cv2

model = YOLO("yolo26n.pt")

VEHICLE_CLASSES = {
    2: "Car",
    3: "Motorcycle",
    5: "Bus",
    7: "Truck"
}


def detect_vehicles(image_path):

    results = model.predict(
        source=str(image_path),
        conf=0.25,
        save=False
    )

    vehicle_counts = {
        "cars": 0,
        "motorcycles": 0,
        "buses": 0,
        "trucks": 0
    }

    # Existing format: required by lane detection
    vehicle_boxes = []

    # New format: required by distance estimation
    vehicle_detections = []

    annotated_image = None

    for result in results:

        annotated_image = result.plot()

        for box in result.boxes:

            class_id = int(box.cls[0])

            if class_id in VEHICLE_CLASSES:

                name = VEHICLE_CLASSES[class_id]

                coordinates = box.xyxy[0].cpu().tolist()

                bounding_box = tuple(
                    int(value) for value in coordinates
                )

                vehicle_boxes.append(bounding_box)

                vehicle_detections.append({
                    "vehicle": name,
                    "box": bounding_box
                })

                if name == "Car":
                    vehicle_counts["cars"] += 1
                elif name == "Motorcycle":
                    vehicle_counts["motorcycles"] += 1
                elif name == "Bus":
                    vehicle_counts["buses"] += 1
                elif name == "Truck":
                    vehicle_counts["trucks"] += 1

    output_dir = Path(__file__).resolve().parent.parent / "uploads"
    output_dir.mkdir(exist_ok=True)

    output_path = output_dir / f"annotated_{Path(image_path).name}"

    if annotated_image is not None:
        cv2.imwrite(str(output_path), annotated_image)

    return {
        "vehicle_counts": vehicle_counts,
        "total_vehicles": sum(vehicle_counts.values()),
        "vehicle_boxes": vehicle_boxes,
        "vehicle_detections": vehicle_detections,
        "annotated_image": f"/uploads/{output_path.name}"
    }
