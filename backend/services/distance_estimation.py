
import cv2
import numpy as np
import torch

from transformers import pipeline


# Load Depth Anything V2 Small
DEVICE = 0 if torch.cuda.is_available() else -1

depth_estimator = pipeline(
    task="depth-estimation",
    model="depth-anything/Depth-Anything-V2-Small-hf",
    device=DEVICE
)


def estimate_vehicle_distances(image_path, vehicle_boxes):

    image = cv2.imread(str(image_path))

    if image is None:
        raise ValueError(f"Unable to read image: {image_path}")

    height, width = image.shape[:2]

    # Generate relative depth map
    rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)

    from PIL import Image

    pil_image = Image.fromarray(rgb_image)

    depth_result = depth_estimator(pil_image)

    depth_map = np.array(depth_result["depth"])

    # Resize depth map to original image dimensions
    if depth_map.shape != (height, width):
        depth_map = cv2.resize(
            depth_map,
            (width, height),
            interpolation=cv2.INTER_LINEAR
        )

    depth_map = depth_map.astype(np.float32)

    # Prepare results
    vehicle_results = []

    for vehicle in vehicle_boxes:

        x1, y1, x2, y2 = map(int, vehicle["box"])

        # Clamp bounding box to image dimensions
        x1 = max(0, min(width, x1))
        x2 = max(0, min(width, x2))
        y1 = max(0, min(height, y1))
        y2 = max(0, min(height, y2))

        if x2 <= x1 or y2 <= y1:
            continue

        # Use central 50% of vehicle bounding box
        box_width = x2 - x1
        box_height = y2 - y1

        cx1 = x1 + int(box_width * 0.25)
        cx2 = x2 - int(box_width * 0.25)
        cy1 = y1 + int(box_height * 0.25)
        cy2 = y2 - int(box_height * 0.25)

        region = depth_map[cy1:cy2, cx1:cx2]

        if region.size == 0:
            continue

        median_depth = float(np.median(region))

        # Higher relative depth means closer for this model
        percentile = float(
            (depth_map < median_depth).mean() * 100
        )

        if percentile >= 80:
            category = "Near"
        elif percentile >= 60:
            category = "Medium"
        else:
            category = "Far"

        vehicle_results.append({
            "vehicle": vehicle["vehicle"],
            "bounding_box": [x1, y1, x2, y2],
            "median_depth": round(median_depth, 2),
            "relative_depth_percentile": round(percentile, 2),
            "distance_category": category,
            "distance_type": "Relative"
        })

    return vehicle_results
