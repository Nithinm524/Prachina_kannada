from typing import Any, Dict, List, Tuple
import cv2
import numpy as np
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.config import Settings
from app.models.inscription import UploadedImage
from app.schemas.inscription import PreprocessRequest
from app.utils.file_storage import get_processed_file_path, get_upload_file_path


class ImageProcessorService:
    """OpenCV-based inscription enhancement pipeline preserving the original upload."""

    def __init__(self, settings: Settings) -> None:
        self.settings = settings

    @staticmethod
    def _rotate_image(img: np.ndarray, angle_degrees: float) -> np.ndarray:
        if abs(angle_degrees) < 0.01:
            return img
        normalized = angle_degrees % 360
        if abs(normalized - 90) < 0.01:
            return cv2.rotate(img, cv2.ROTATE_90_CLOCKWISE)
        if abs(normalized - 180) < 0.01:
            return cv2.rotate(img, cv2.ROTATE_180)
        if abs(normalized - 270) < 0.01:
            return cv2.rotate(img, cv2.ROTATE_90_COUNTERCLOCKWISE)

        h, w = img.shape[:2]
        center = (w / 2.0, h / 2.0)
        matrix = cv2.getRotationMatrix2D(center, -angle_degrees, 1.0)
        cos = abs(matrix[0, 0])
        sin = abs(matrix[0, 1])
        new_w = int((h * sin) + (w * cos))
        new_h = int((h * cos) + (w * sin))
        matrix[0, 2] += (new_w / 2.0) - center[0]
        matrix[1, 2] += (new_h / 2.0) - center[1]
        return cv2.warpAffine(
            img,
            matrix,
            (new_w, new_h),
            flags=cv2.INTER_CUBIC,
            borderMode=cv2.BORDER_REPLICATE,
        )

    @staticmethod
    def _deskew_gray(gray: np.ndarray) -> np.ndarray:
        edges = cv2.Canny(gray, 50, 150)
        coords = np.column_stack(np.where(edges > 0))
        if len(coords) < 25:
            return gray
        angle = cv2.minAreaRect(coords)[-1]
        if angle < -45:
            angle = -(90 + angle)
        else:
            angle = -angle
        if abs(angle) > 15 or abs(angle) < 0.3:
            return gray
        h, w = gray.shape[:2]
        m = cv2.getRotationMatrix2D((w / 2.0, h / 2.0), angle, 1.0)
        return cv2.warpAffine(gray, m, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)

    @staticmethod
    def _enhance_stone_illumination(gray: np.ndarray) -> np.ndarray:
        """Flatten uneven raking stone lighting and boost recessed engraved grooves."""
        h, w = gray.shape[:2]
        bg_k = max(31, (min(h, w) // 14) | 1)
        bg = cv2.GaussianBlur(gray, (bg_k, bg_k), 0)
        bg_safe = np.maximum(bg, 1).astype(np.float32)
        normalized = np.clip((gray.astype(np.float32) / bg_safe) * 205.0, 0, 255).astype(np.uint8)

        # Morphological black-hat brings out dark carved chisel grooves on weathered rock
        bh_k = max(7, (min(h, w) // 60) | 1)
        kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (bh_k, bh_k))
        blackhat = cv2.morphologyEx(normalized, cv2.MORPH_BLACKHAT, kernel)
        groove_boosted = cv2.subtract(normalized, cv2.convertScaleAbs(blackhat, alpha=0.55))

        clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
        enhanced = clahe.apply(groove_boosted)

        # Gentle unsharp mask preserving strokes without amplifying sandstone noise
        blur = cv2.GaussianBlur(enhanced, (0, 0), sigmaX=1.2)
        return cv2.addWeighted(enhanced, 1.35, blur, -0.35, 0)

    @staticmethod
    def _detect_and_draw_line_bands(gray: np.ndarray, binary: np.ndarray) -> Tuple[np.ndarray, int]:
        """Detect horizontal inscription text bands via projection profile for visual inspection."""
        h, w = gray.shape[:2]
        # Dark ink/carved grooves in binary (THRESH_BINARY -> foreground is 0)
        ink = (binary == 0).astype(np.uint8)
        row_density = ink.mean(axis=1)
        threshold = max(0.025, float(row_density.mean()) * 0.65)
        active_rows = row_density > threshold

        bands: List[Tuple[int, int]] = []
        in_band = False
        start_y = 0
        min_band_h = max(6, h // 90)
        merge_gap = max(3, h // 120)

        for y, active in enumerate(active_rows):
            if active and not in_band:
                start_y = y
                in_band = True
            elif not active and in_band:
                if y - start_y >= min_band_h:
                    if bands and start_y - bands[-1][1] <= merge_gap:
                        bands[-1] = (bands[-1][0], y)
                    else:
                        bands.append((start_y, y))
                in_band = False
        if in_band and h - start_y >= min_band_h:
            if bands and start_y - bands[-1][1] <= merge_gap:
                bands[-1] = (bands[-1][0], h - 1)
            else:
                bands.append((start_y, h - 1))

        overlay = cv2.cvtColor(gray, cv2.COLOR_GRAY2BGR)
        for idx, (y1, y2) in enumerate(bands[:40], start=1):
            cv2.rectangle(overlay, (4, max(0, y1 - 2)), (w - 5, min(h - 1, y2 + 2)), (173, 217, 37), 1)
            cv2.putText(
                overlay,
                f"L{idx}",
                (8, min(h - 4, y1 + 14)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.42,
                (98, 173, 217),
                1,
                cv2.LINE_AA,
            )
        return overlay, len(bands)

    @staticmethod
    def analyze_image_source_heuristics(mat: np.ndarray, filename: str = "") -> Dict[str, Any]:
        """Deterministic pre-check for screenshots or clean digital/printed transcriptions."""
        h, w = mat.shape[:2]
        gray = cv2.cvtColor(mat, cv2.COLOR_BGR2GRAY) if len(mat.shape) == 3 else mat
        lower_name = (filename or "").lower()

        # Check near-uniform flat background regions (common in UI screenshots and white paper prints)
        hist = cv2.calcHist([gray], [0], None, [256], [0, 256]).flatten()
        total_px = float(max(1, h * w))
        top3_ratio = float(np.sort(hist)[-3:].sum() / total_px)

        # High-frequency local texture noise (carved stone has micro-grain across surfaces; screenshots have 0 noise)
        lap_abs = np.abs(cv2.Laplacian(gray, cv2.CV_32F))
        zero_grad_ratio = float((lap_abs < 1.5).sum() / total_px)

        # Detect crisp horizontal/vertical UI bars spanning wide spans
        edges = cv2.Canny(gray, 80, 180)
        horiz_span_rows = int((edges.mean(axis=1) > 120).sum())

        filename_screenshot = any(
            token in lower_name for token in ("screenshot", "screen_shot", "snip", "capture_", "scrn")
        )

        warnings: List[str] = []
        suspected_type = "stone_inscription"
        reason = "Natural stone texture and continuous tonal variance observed."

        if filename_screenshot or (zero_grad_ratio > 0.72 and top3_ratio > 0.45) or (
            horiz_span_rows >= 2 and zero_grad_ratio > 0.62
        ):
            suspected_type = "screenshot"
            reason = (
                "Filename or high flat-region uniformity / sharp UI borders indicate a digital screen capture."
            )
            warnings.append(
                "Detected characteristics of a digital screenshot rather than an original inscription photograph."
            )
        elif top3_ratio > 0.58 and zero_grad_ratio > 0.55:
            suspected_type = "printed_transcription"
            reason = "Dominant uniform page background with sharp dark typography suggests a printed transcription."
            warnings.append(
                "Image resembles a printed page or already-transcribed text image rather than a carved stone photograph."
            )

        return {
            "suspected_type": suspected_type,
            "reason": reason,
            "warnings": warnings,
            "metrics": {
                "flat_tone_ratio": round(top3_ratio, 3),
                "zero_texture_ratio": round(zero_grad_ratio, 3),
                "ui_line_rows": horiz_span_rows,
            },
        }

    def _save_variant(self, image_id: str, variant_name: str, mat: np.ndarray) -> str:
        self.settings.ensure_directories()
        filename = f"{image_id}_{variant_name}.png"
        out_path = get_processed_file_path(self.settings, filename)
        success = cv2.imwrite(str(out_path), mat)
        if not success:
            raise RuntimeError(f"Failed to encode processed image variant '{variant_name}'.")
        return filename

    def preprocess_image(
        self,
        db: Session,
        image: UploadedImage,
        options: PreprocessRequest,
    ) -> Dict[str, str]:
        orig_path = get_upload_file_path(self.settings, image.file_identifier)
        if not orig_path.exists():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Original uploaded image file could not be located on storage.",
            )

        mat = cv2.imread(str(orig_path), cv2.IMREAD_COLOR)
        if mat is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Unable to decode uploaded image for preprocessing.",
            )

        variants: Dict[str, str] = {}
        working = mat.copy()

        # Optional cropping before resizing
        if (
            options.crop_x is not None
            and options.crop_y is not None
            and options.crop_width is not None
            and options.crop_height is not None
        ):
            h, w = working.shape[:2]
            x1 = max(0, min(options.crop_x, w - 1))
            y1 = max(0, min(options.crop_y, h - 1))
            x2 = max(x1 + 1, min(x1 + options.crop_width, w))
            y2 = max(y1 + 1, min(y1 + options.crop_height, h))
            working = working[y1:y2, x1:x2]
            variants["cropped"] = self._save_variant(image.id, "cropped", working)

        # Optional rotation
        if abs(options.rotation_degrees) >= 0.01:
            working = self._rotate_image(working, options.rotation_degrees)
            variants["rotated"] = self._save_variant(image.id, "rotated", working)

        # Resize preserving aspect ratio
        h, w = working.shape[:2]
        max_dim = max(h, w)
        if max_dim > options.resize_max_dim:
            scale = options.resize_max_dim / float(max_dim)
            new_w = max(1, int(w * scale))
            new_h = max(1, int(h * scale))
            working = cv2.resize(working, (new_w, new_h), interpolation=cv2.INTER_AREA)
        variants["resized"] = self._save_variant(image.id, "resized", working)

        # Grayscale conversion
        gray = cv2.cvtColor(working, cv2.COLOR_BGR2GRAY)
        variants["grayscale"] = self._save_variant(image.id, "grayscale", gray)

        current_gray = gray

        # Noise reduction (edge-preserving bilateral filter suited to carved stone textures)
        if options.apply_denoise:
            current_gray = cv2.bilateralFilter(current_gray, d=7, sigmaColor=50, sigmaSpace=50)
            variants["denoised"] = self._save_variant(image.id, "denoised", current_gray)

        # Optional deskewing
        if options.apply_deskew:
            current_gray = self._deskew_gray(current_gray)
            variants["deskewed"] = self._save_variant(image.id, "deskewed", current_gray)

        # Stone inscription illumination & groove enhancement
        stone_enhanced = self._enhance_stone_illumination(current_gray)
        variants["stone_enhanced"] = self._save_variant(image.id, "stone_enhanced", stone_enhanced)

        # Contrast enhancement (CLAHE)
        if options.apply_clahe:
            clahe = cv2.createCLAHE(clipLimit=2.8, tileGridSize=(8, 8))
            current_gray = clahe.apply(current_gray)
            variants["contrast_enhanced"] = self._save_variant(image.id, "contrast_enhanced", current_gray)

        # Stone inscription sharpening
        if options.apply_sharpen:
            blur = cv2.GaussianBlur(current_gray, (0, 0), sigmaX=1.1)
            sharpened = cv2.addWeighted(current_gray, 1.45, blur, -0.45, 0)
            variants["sharpened"] = self._save_variant(image.id, "sharpened", sharpened)
            current_gray = sharpened

        # Adaptive thresholding + light speckle cleanup for carved glyph separation
        thresholded_for_lines = stone_enhanced
        if options.apply_threshold:
            sh, sw = stone_enhanced.shape[:2]
            block_size = max(25, min(75, (min(sh, sw) // 24) | 1))
            thresholded = cv2.adaptiveThreshold(
                stone_enhanced,
                255,
                cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
                cv2.THRESH_BINARY,
                block_size,
                10,
            )
            # Clean tiny 1-2px sandstone speckles without eroding thin Kannada vowel strokes
            thresholded = cv2.medianBlur(thresholded, 3)
            variants["thresholded"] = self._save_variant(image.id, "thresholded", thresholded)
            thresholded_for_lines = thresholded
        else:
            _, thresholded_for_lines = cv2.threshold(
                stone_enhanced, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU
            )

        line_overlay, _ = self._detect_and_draw_line_bands(stone_enhanced, thresholded_for_lines)
        variants["line_segments"] = self._save_variant(image.id, "line_segments", line_overlay)

        image.processed_variants = {**(image.processed_variants or {}), **variants}
        db.commit()
        db.refresh(image)
        return image.processed_variants
