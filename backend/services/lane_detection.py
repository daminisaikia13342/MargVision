
import cv2
import numpy as np


def detect_lanes(image_path: str, vehicle_boxes=None):

    image = cv2.imread(image_path)

    if image is None:
        raise ValueError(f"Unable to read image: {image_path}")

    height, width = image.shape[:2]

    output = image.copy()

    # 1. Improve contrast, especially in foggy conditions
    lab = cv2.cvtColor(image, cv2.COLOR_BGR2LAB)

    l_channel, a_channel, b_channel = cv2.split(lab)

    clahe = cv2.createCLAHE(
        clipLimit=2.0,
        tileGridSize=(8, 8)
    )

    enhanced_l = clahe.apply(l_channel)

    enhanced_lab = cv2.merge(
        (enhanced_l, a_channel, b_channel)
    )

    enhanced_image = cv2.cvtColor(
        enhanced_lab,
        cv2.COLOR_LAB2BGR
    )

    # 2. Extract white lane markings
    hls = cv2.cvtColor(
        enhanced_image,
        cv2.COLOR_BGR2HLS
    )

    white_mask = cv2.inRange(
        hls,
        np.array([0, 130, 0]),
        np.array([180, 255, 130])
    )

    # 3. Extract yellow lane markings
    hsv = cv2.cvtColor(
        enhanced_image,
        cv2.COLOR_BGR2HSV
    )

    yellow_mask = cv2.inRange(
        hsv,
        np.array([15, 45, 70]),
        np.array([40, 255, 255])
    )

    color_mask = cv2.bitwise_or(
        white_mask,
        yellow_mask
    )

    # 4. Remove green vegetation
    green_mask = cv2.inRange(
        hsv,
        np.array([25, 35, 25]),
        np.array([95, 255, 255])
    )

    color_mask[green_mask > 0] = 0

    # 5. Remove detected vehicles from lane analysis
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

    # 6. Extract road edges
    gray = cv2.cvtColor(
        enhanced_image,
        cv2.COLOR_BGR2GRAY
    )

    blurred = cv2.GaussianBlur(
        gray,
        (5, 5),
        0
    )

    edges = cv2.Canny(
        blurred,
        40,
        120
    )

    # Combine colour markings and image edges
    combined = cv2.bitwise_or(
        edges,
        color_mask
    )

    # Reduce small noise
    kernel = np.ones((3, 3), np.uint8)

    combined = cv2.morphologyEx(
        combined,
        cv2.MORPH_CLOSE,
        kernel
    )

    # 7. Define road region dynamically
    roi_mask = np.zeros_like(combined)

    polygon = np.array([[
        (int(width * 0.05), height),
        (int(width * 0.25), int(height * 0.55)),
        (int(width * 0.75), int(height * 0.55)),
        (int(width * 0.95), height)
    ]], dtype=np.int32)

    cv2.fillPoly(
        roi_mask,
        polygon,
        255
    )

    road_edges = cv2.bitwise_and(
        combined,
        roi_mask
    )

    # 8. Detect possible lane segments
    min_line_length = max(25, int(width * 0.06))

    lines = cv2.HoughLinesP(
        road_edges,
        rho=1,
        theta=np.pi / 180,
        threshold=35,
        minLineLength=min_line_length,
        maxLineGap=max(20, int(height * 0.04))
    )

    left_points = []
    right_points = []

    candidate_count = 0

    # 9. Separate left and right lane segments
    if lines is not None:

        for line in lines:

            x1, y1, x2, y2 = map(
                int,
                np.asarray(line).reshape(-1)[:4]
            )

            dx = x2 - x1
            dy = y2 - y1

            if abs(dx) < 2:
                continue

            slope = dy / dx

            # Ignore nearly horizontal edges
            if abs(slope) < 0.35:
                continue

            midpoint_x = (x1 + x2) / 2

            candidate_count += 1

            if midpoint_x < width * 0.5 and slope < 0:
                left_points.extend([
                    (x1, y1),
                    (x2, y2)
                ])

            elif midpoint_x >= width * 0.5 and slope > 0:
                right_points.extend([
                    (x1, y1),
                    (x2, y2)
                ])

    # 10. Fit a lane boundary using polynomial fitting
    def fit_lane(points, color):

        if len(points) < 4:
            return False

        points = np.array(points)

        x_values = points[:, 0]
        y_values = points[:, 1]

        try:
            # Fit x as a function of y
            coefficients = np.polyfit(
                y_values,
                x_values,
                1
            )

            y_bottom = height - 1
            y_top = int(height * 0.55)

            x_bottom = int(
                np.polyval(coefficients, y_bottom)
            )

            x_top = int(
                np.polyval(coefficients, y_top)
            )

            # Reject unrealistic boundaries
            if not (
                -width <= x_bottom <= width * 2
                and -width <= x_top <= width * 2
            ):
                return False

            cv2.line(
                output,
                (x_bottom, y_bottom),
                (x_top, y_top),
                color,
                4
            )

            return True

        except (ValueError, np.linalg.LinAlgError):
            return False

    # 11. Draw fitted lane boundaries
    left_detected = fit_lane(
        left_points,
        (0, 255, 0)
    )

    right_detected = fit_lane(
        right_points,
        (0, 255, 0)
    )

    lane_detected = left_detected or right_detected

    # Display detection status
    status = (
        "Lane Detected"
        if lane_detected
        else "Lane Not Detected"
    )

    cv2.putText(
        output,
        status,
        (15, 35),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.8,
        (0, 255, 0) if lane_detected else (0, 0, 255),
        2
    )

    return {
        "lane_detected": lane_detected,
        "lane_line_candidates": candidate_count,
        "annotated_image": output
    }
