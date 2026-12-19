
import cv2
import numpy as np
from pathlib import Path


def dark_channel(image, size=15):
    minimum_channel = np.min(image, axis=2)

    kernel = cv2.getStructuringElement(
        cv2.MORPH_RECT,
        (size, size)
    )

    return cv2.erode(minimum_channel, kernel)


def estimate_atmospheric_light(image, dark):
    height, width = dark.shape

    pixel_count = max(
        int(height * width * 0.001), 1
    )

    dark_flat = dark.reshape(-1)
    image_flat = image.reshape(-1, 3)

    indices = np.argpartition(
        dark_flat,
        -pixel_count
    )[-pixel_count:]

    atmospheric_light = np.mean(
        image_flat[indices],
        axis=0
    )

    # Avoid unstable atmospheric-light estimates
    atmospheric_light = np.clip(
        atmospheric_light, 0.65, 0.95
    )

    return atmospheric_light


def refine_transmission(image, transmission):
    gray = cv2.cvtColor(
        image,
        cv2.COLOR_BGR2GRAY
    )

    if hasattr(cv2, "ximgproc") and hasattr(
        cv2.ximgproc, "guidedFilter"
    ):
        refined = cv2.ximgproc.guidedFilter(
            guide=gray,
            src=transmission.astype(np.float32),
            radius=40,
            eps=1e-3
        )
    else:
        refined = cv2.bilateralFilter(
            transmission.astype(np.float32),
            9,
            0.1,
            15
        )

    return refined


def dehaze_image(image_path, output_path):
    image = cv2.imread(str(image_path))

    if image is None:
        raise ValueError(
            f"Unable to read image: {image_path}"
        )

    image_float = image.astype(np.float32) / 255.0

    # Step 1: Estimate dark channel
    dark = dark_channel(image_float)

    # Step 2: Estimate atmospheric light
    atmospheric_light = estimate_atmospheric_light(
        image_float,
        dark
    )

    # Step 3: Estimate transmission
    normalized_image = image_float / np.maximum(
        atmospheric_light, 1e-6
    )

    normalized_dark = dark_channel(
        normalized_image
    )

    omega = 0.85

    transmission = (
        1.0 - omega * normalized_dark
    )

    # Step 4: Refine transmission
    transmission = refine_transmission(
        image,
        transmission
    )

    # Step 5: Recover image with conservative transmission
    transmission = np.maximum(
        transmission, 0.30
    )

    restored = np.empty_like(image_float)

    for channel in range(3):
        restored[:, :, channel] = (
            image_float[:, :, channel]
            - atmospheric_light[channel]
        ) / transmission + atmospheric_light[channel]

    restored = np.clip(restored, 0, 1)

    # Step 6: Blend with original to preserve natural appearance
    blend_ratio = 0.70

    final_image = (
        blend_ratio * restored
        + (1.0 - blend_ratio) * image_float
    )

    final_image = np.clip(
        final_image, 0, 1
    )

    dehazed_image = (
        final_image * 255
    ).astype(np.uint8)

    # Step 7: Save output
    output_path = Path(output_path)

    output_path.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    saved = cv2.imwrite(
        str(output_path),
        dehazed_image
    )

    if not saved:
        raise RuntimeError(
            "Could not save dehazed image."
        )

    return {
        "status": "success",
        "method": "Improved Dark Channel Prior",
        "output_path": str(output_path),
        "image_width": int(image.shape[1]),
        "image_height": int(image.shape[0])
    }
