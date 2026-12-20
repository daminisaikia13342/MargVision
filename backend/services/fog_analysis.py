
import cv2
import numpy as np


def analyze_fog(image_path):

    image = cv2.imread(str(image_path))

    if image is None:
        raise ValueError("Unable to read the uploaded image.")

    # Convert image into different colour spaces
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    hsv = cv2.cvtColor(image, cv2.COLOR_BGR2HSV)

    # 1. Brightness
    brightness = float(np.mean(gray))

    # 2. Global contrast
    contrast = float(np.std(gray))

    # 3. Colour saturation
    saturation = float(np.mean(hsv[:, :, 1]))

    # 4. Edge density
    edges = cv2.Canny(gray, 50, 150)
    edge_density = float(np.count_nonzero(edges) / edges.size)

    # 5. Local contrast
    height, width = gray.shape
    roi = gray[int(height * 0.25):int(height * 0.85),
               int(width * 0.15):int(width * 0.85)]

    local_contrast = float(np.std(roi)) if roi.size else contrast

    # Fog scoring: lower contrast, saturation and edge density
    # can indicate reduced visibility.
    fog_score = 0

    if contrast < 35:
        fog_score += 2
    elif contrast < 50:
        fog_score += 1

    if local_contrast < 30:
        fog_score += 2
    elif local_contrast < 45:
        fog_score += 1

    if saturation < 55:
        fog_score += 2
    elif saturation < 80:
        fog_score += 1

    if edge_density < 0.025:
        fog_score += 2
    elif edge_density < 0.05:
        fog_score += 1

    # Conservative classification
    if fog_score >= 7:
        fog_level = "Dense Fog"

    elif fog_score >= 5:
        fog_level = "Moderate Fog"

    elif fog_score >= 3:
        fog_level = "Light Fog"

    else:
        fog_level = "Clear"

    return {
        "fog_level": fog_level,
        "fog_score": fog_score,
        "brightness": round(brightness, 2),
        "contrast": round(contrast, 2),
        "saturation": round(saturation, 2),
        "edge_density": round(edge_density, 4),
        "local_contrast": round(local_contrast, 2)
    }
