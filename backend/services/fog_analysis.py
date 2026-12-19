
import cv2
import numpy as np


def analyze_fog(image_path):

    image = cv2.imread(str(image_path))

    if image is None:
        raise ValueError("Unable to read the uploaded image.")

    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)

    brightness = float(np.mean(gray))
    contrast = float(np.std(gray))

    # Initial fog classification thresholds
    if contrast < 25 and brightness > 150:
        fog_level = "Dense Fog"

    elif contrast < 40 and brightness > 110:
        fog_level = "Moderate Fog"

    elif contrast < 45 and brightness > 100:
        fog_level = "Light Fog"

    else:
        fog_level = "Clear"

    return {
        "fog_level": fog_level,
        "brightness": round(brightness, 2),
        "contrast": round(contrast, 2)
    }
