
from services.fog_analysis import analyze_fog

image_path = "uploads/5c525e1675f34e8c96675c5cee15b8a8.jpg"

result = analyze_fog(image_path)

print("===== MargVision Fog Analysis =====")
print("Fog Level:", result["fog_level"])
print("Brightness:", result["brightness"])
print("Contrast:", result["contrast"])
