
from ultralytics import YOLO

# Load pretrained YOLO model
print("Loading YOLO model...")

model = YOLO("yolo26n.pt")

# Test on uploaded clear highway photograph
image_path = "uploads/6962a37fb0f24208bf2e3b702bff4839.webp"

print("Detecting road objects...")

results = model.predict(
    source=image_path,
    conf=0.25,
    save=True
)

# COCO vehicle classes
vehicle_classes = {
    2: "Car",
    3: "Motorcycle",
    5: "Bus",
    7: "Truck"
}

print("\n===== MargVision Vehicle Detection =====")

for result in results:
    vehicle_count = 0

    for box in result.boxes:
        class_id = int(box.cls[0])

        if class_id in vehicle_classes:
            vehicle_count += 1
            print("Detected:", vehicle_classes[class_id])

    print("\nTotal vehicles detected:", vehicle_count)

print("\nDetection completed!")
