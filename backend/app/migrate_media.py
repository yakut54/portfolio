"""One-off migration of existing work images to WebP.

Run without arguments for a dry run. Pass --apply to write converted files and
update database paths. Original files are deliberately retained for review.
"""

import argparse
from pathlib import Path, PurePosixPath
import uuid

from PIL import Image, UnidentifiedImageError

from sqlalchemy import select

from .config import settings
from .db import SessionLocal
from .image_processing import process_image_bytes
from .models import Category, Work


def media_file(url_path: str) -> Path:
    path = PurePosixPath(url_path)
    if path.is_absolute() is False or not path.is_relative_to("/media"):
        raise ValueError(f"Путь не находится в /media: {url_path}")
    root = Path(settings.media_dir).resolve()
    target = (root / Path(*path.relative_to("/media").parts)).resolve()
    target.relative_to(root)
    return target


def save_webp(data: bytes, category: Category) -> str:
    name = f"{uuid.uuid4().hex}.webp"
    folder = Path(settings.media_dir) / category.value
    folder.mkdir(parents=True, exist_ok=True)
    target = folder / name
    target.write_bytes(data)
    return f"/media/{category.value}/{name}"


def webp_dimensions(path: Path) -> tuple[int, int] | None:
    try:
        if path.suffix.lower() != ".webp":
            return None
        with Image.open(path) as image:
            if image.format != "WEBP":
                return None
            size = image.size
            image.verify()
        return size
    except (OSError, SyntaxError, UnidentifiedImageError, ValueError):
        return None


def valid_webp(path: Path, max_bytes: int) -> bool:
    if path.suffix.lower() != ".webp" or path.stat().st_size > max_bytes:
        return False
    with Image.open(path) as image:
        if image.format != "WEBP":
            return False
        image.verify()
    return True


def main() -> int:
    parser = argparse.ArgumentParser(description="Миграция существующих изображений в WebP")
    parser.add_argument("--apply", action="store_true", help="Записать WebP файлы и обновить БД")
    args = parser.parse_args()

    pending: list[tuple[Work, str, bytes, bytes, bool, int, int]] = []
    dimension_updates: list[tuple[Work, int, int]] = []
    created_paths: list[str] = []
    committed = False
    with SessionLocal() as db:
        works = db.scalars(select(Work).order_by(Work.id)).all()
        try:
            for work in works:
                is_video = work.category == Category.video
                source_url = work.thumbnail_path if is_video else work.file_path
                if not source_url:
                    continue
                source_path = media_file(source_url)
                dimensions = webp_dimensions(source_path)
                if dimensions:
                    width, height = dimensions
                    if (work.width, work.height) != (width, height):
                        dimension_updates.append((work, width, height))
                    continue
                main_bytes, preview_bytes, width, height = process_image_bytes(source_path.read_bytes())
                pending.append((work, source_url, main_bytes, preview_bytes, is_video, width, height))

            print(f"Работ в БД: {len(works)}; изображений требуют миграции: {len(pending)}")
            for work, source_url, _, _, _, _, _ in pending:
                print(f"  work_id={work.id}: {source_url}")
            print(f"Dimensions requiring update: {len(dimension_updates)}")
            if not args.apply:
                print("Режим просмотра: изменений на диске и в БД не сделано. Для применения передайте --apply.")
                return 0

            for work, source_url, main_bytes, preview_bytes, is_video, width, height in pending:
                new_main = save_webp(main_bytes, work.category)
                created_paths.append(new_main)
                if not valid_webp(media_file(new_main), settings.image_max_bytes):
                    raise RuntimeError(f"Некорректный основной WebP: {new_main}")
                new_preview = save_webp(preview_bytes, work.category)
                created_paths.append(new_preview)
                if not valid_webp(media_file(new_preview), settings.image_preview_max_bytes):
                    raise RuntimeError(f"Некорректное превью WebP: {new_preview}")
                if is_video:
                    work.thumbnail_path = new_main
                else:
                    work.file_path = new_main
                work.preview_path = new_preview
                work.width, work.height = width, height
                print(f"  work_id={work.id}: {source_url} -> {new_main}; preview -> {new_preview}")

            for work, width, height in dimension_updates:
                work.width, work.height = width, height

            db.commit()
            committed = True
            for work, _, _, _, is_video, _, _ in pending:
                main_url = work.thumbnail_path if is_video else work.file_path
                if not main_url or not media_file(main_url).is_file():
                    raise RuntimeError(f"Файл после миграции не найден у работы {work.id}")
                if not work.preview_path or not media_file(work.preview_path).is_file():
                    raise RuntimeError(f"Превью после миграции не найдено у работы {work.id}")
            print(f"Мигрировано изображений: {len(pending)}; созданных WebP-файлов: {len(created_paths)}")
            print("Оригиналы сохранены для проверки и не удалялись.")
            return 0
        except Exception:
            db.rollback()
            if not committed:
                for url_path in created_paths:
                    try:
                        media_file(url_path).unlink(missing_ok=True)
                    except (OSError, ValueError):
                        pass
            raise


if __name__ == "__main__":
    raise SystemExit(main())
