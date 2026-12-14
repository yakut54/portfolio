from io import BytesIO
import warnings

from PIL import Image, ImageOps, UnidentifiedImageError
from fastapi import HTTPException, UploadFile

from .config import settings


def _encode_webp(image: Image.Image, max_bytes: int) -> bytes:
    current = image.copy()
    while True:
        for quality in range(85, 24, -10):
            output = BytesIO()
            current.save(output, format="WEBP", quality=quality, method=6)
            encoded = output.getvalue()
            if len(encoded) <= max_bytes:
                return encoded

        width, height = current.size
        if width <= 64 and height <= 64:
            raise HTTPException(status_code=422, detail="Не удалось уменьшить изображение до допустимого размера")
        current = current.resize(
            (max(64, int(width * 0.8)), max(64, int(height * 0.8))),
            Image.Resampling.LANCZOS,
        )


def process_image_bytes(source: bytes) -> tuple[bytes, bytes, int, int]:
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(BytesIO(source)) as opened:
                if opened.format not in {"BMP", "GIF", "JPEG", "PNG", "TIFF", "WEBP"}:
                    raise HTTPException(status_code=415, detail="Неподдерживаемый формат изображения")
                image = ImageOps.exif_transpose(opened)
                if "A" in image.getbands() or "transparency" in image.info:
                    image = image.convert("RGBA")
                else:
                    image = image.convert("RGB")
                image.load()
    except HTTPException:
        raise
    except (
        UnidentifiedImageError,
        OSError,
        EOFError,
        SyntaxError,
        Image.DecompressionBombError,
        Image.DecompressionBombWarning,
        ValueError,
    ):
        raise HTTPException(status_code=422, detail="Файл повреждён или не является поддерживаемым изображением") from None

    if not source:
        raise HTTPException(status_code=422, detail="Загружен пустой файл изображения")

    main = _encode_webp(image, settings.image_max_bytes)
    preview = _encode_webp(image, settings.image_preview_max_bytes)
    with Image.open(BytesIO(main)) as saved_image:
        width, height = saved_image.size
    return main, preview, width, height


def process_image_upload(file: UploadFile) -> tuple[bytes, bytes, int, int]:
    return process_image_bytes(file.file.read())
