
import cv2
import numpy as np


def detect_lanes(image_path: str, vehicle_boxes=None):

    image = cv2.imread(image_path)

    if image is None:
        raise ValueError(f"Unable to read image: {image_path}")

    height, width = image.shape[:2]

    hls = cv2.cvtColor(image, cv2.COLOR_BGR2HLS)
    hsv = cv2.cvtColor(image, cv2.COLOR_BGR2HSV)

    # White and yellow road markings
    white_mask = cv2.inRange(
        hls,
        np.array([0, 180, 0]),
        np.array([180, 255, 100])
    )

    yellow_mask = cv2.inRange(
        hls,
        np.array([15, 30, 80]),
        np.array([40, 220, 255])
    )

    color_mask = cv2.bitwise_or(white_mask, yellow_mask)

    # Remove green vegetation
    green_mask = cv2.inRange(
        hsv,
        np.array([25, 35, 25]),
        np.array([95, 255, 255])
    )

    color_mask[green_mask > 0] = 0

    # Mask YOLO vehicle bounding boxes
    if vehicle_boxes:
        for box in vehicle_boxes:
            x1, y1, x2, y2 = map(int, box)

            x1 = max(0, min(width, x1))
            x2 = max(0, min(width, x2))
            y1 = max(0, min(height, y1))
            y2 = max(0, min(height, y2))

            if x2 > x1 and y2 > y1:
                cv2.rectangle(
                    color_mask,
                    (x1, y1),
                    (x2, y2),
                    0,
                    -1
                )

    # Reduce small noisy regions
    kernel = np.ones((3, 3), np.uint8)
    color_mask = cv2.morphologyEx(
        color_mask,
        cv2.MORPH_OPEN,
        kernel
    )

    blurred = cv2.GaussianBlur(color_mask, (5, 5), 0)
    edges = cv2.Canny(blurred, 50, 150)

    # Road region
    roi_mask = np.zeros_like(edges)

    polygon = np.array([[
        (int(width * 0.03), height),
        (int(width * 0.25), int(height * 0.58)),
        (int(width * 0.75), int(height * 0.58)),
        (int(width * 0.97), height)
    ]], dtype=np.int32)

    cv2.fillPoly(roi_mask, polygon, 255)
    road_edges = cv2.bitwise_and(edges, roi_mask)

    # Hough detection with stricter thresholds
    lines = cv2.HoughLinesP(
        road_edges,
        rho=1,
        theta=np.pi / 180,
        threshold=75,
        minLineLength=85,
        maxLineGap=30
    )

    output = image.copy()
    lane_count = 0

    if lines is not None:
        for line in lines:
            x1, y1, x2, y2 = map(
                int, np.asarray(line).reshape(-1)[:4]
            )

            dx = x2 - x1
            dy = y2 - y1

            if dx == 0:
                continue

            slope = dy / dx

            if abs(slope) < 0.8:
                continue

            length = np.hypot(dx, dy)

            if length < 85:
                continue

            cv2.line(
                output,
                (x1, y1),
                (x2, y2),
                (0, 255, 0),
                3
            )

            lane_count += 1

    return {
        "lane_detected": lane_count > 0,
        "lane_line_candidates": lane_count,
        "annotated_image": output
    }
