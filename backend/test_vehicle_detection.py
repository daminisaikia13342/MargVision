
from services.vehicle_detection import detect_vehicles

image_path = "uploads/6962a37fb0f24208bf2e3b702bff4839.webp"

result = detect_vehicles(image_path)

print("===== MargVision Vehicle Analysis =====")
print("Vehicle Counts:", result["vehicle_counts"])
print("Total Vehicles:", result["total_vehicles"])

print("\nVehicle detection completed successfully!")
