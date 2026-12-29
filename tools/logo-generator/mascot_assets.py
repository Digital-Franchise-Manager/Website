"""Safe raster mascot asset preparation for the DFM logo generator."""
from __future__ import annotations

import base64
import io
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    Image = None

MAX_FILE_BYTES = 12 * 1024 * 1024
MAX_IMAGE_PIXELS = 24_000_000
SUPPORTED_FORMATS = {"PNG", "JPEG", "WEBP"}


def load_mascot_image(path: str | Path, max_size: int = 420):
    """Load a raster mascot, reject oversized/unsupported files, and return a transparent PNG."""
    if Image is None:
        raise RuntimeError("Mascot image support requires Pillow. Install with: pip install Pillow")
    source = Path(path)
    if not source.is_file():
        raise FileNotFoundError(f"Mascot artwork not found: {source}")
    if source.stat().st_size > MAX_FILE_BYTES:
        raise ValueError("Mascot artwork exceeds the 12 MiB file-size limit")
    with Image.open(source) as opened:
        if opened.format not in SUPPORTED_FORMATS:
            raise ValueError("Mascot artwork must be PNG, JPEG, or WebP")
        if opened.width * opened.height > MAX_IMAGE_PIXELS:
            raise ValueError("Mascot artwork exceeds the 24-megapixel limit")
        opened.load()
        image = opened.convert("RGBA")
    image.thumbnail((max_size, max_size), Image.Resampling.LANCZOS)
    output = io.BytesIO()
    image.save(output, format="PNG", optimize=True)
    return image, output.getvalue()


def mascot_data_uri(path: str | Path) -> str:
    """Return a sanitized, bounded PNG data URI suitable for embedding in SVG."""
    _, payload = load_mascot_image(path)
    encoded = base64.b64encode(payload).decode("ascii")
    return "data:image/png;base64," + encoded
