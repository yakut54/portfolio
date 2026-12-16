from datetime import datetime, timezone
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from sqlalchemy.orm import Session

from ..config import settings
from ..db import get_db
from ..deps import require_admin
from ..image_processing import process_image_upload
from ..models import SiteService
from ..schemas import ServiceCardOut

router = APIRouter(prefix="/api/services", tags=["services"])

CATEGORIES = ("banner", "video", "bot")

# Shown when the table has no row for a category (fresh database before seeding,
# or while the migration has not been applied yet).
DEFAULTS: dict[str, dict[str, str]] = {
    "banner": {
        "title": "Баннер для объявления",
        "text": "Ваш текст — в одну картинку: что предлагаете, на каких условиях, как связаться. Всё на одном экране телефона.",
        "price": "от 250 ₽",
        "link_text": "Посмотреть баннеры",
    },
    "video": {
        "title": "Рекламное видео",
        "text": "Показывает предложение в движении — для группы, канала или рекламы. Вертикальное и горизонтальное.",
        "price": "от 2 000 ₽",
        "link_text": "Посмотреть видео",
    },
    "bot": {
        "title": "Бот для MAX",
        "text": "Отвечает на частые вопросы и принимает заявки, пока вы работаете. Круглосуточно, без установки.",
        "price": "от 5 000 ₽",
        "link_text": "Посмотреть ботов",
    },
}


def _serialize(row: SiteService) -> ServiceCardOut:
    return ServiceCardOut.model_validate(row)


def _default_card(category: str) -> ServiceCardOut:
    data = DEFAULTS[category]
    return ServiceCardOut(
        category=category,
        title=data["title"],
        text=data["text"],
        price=data["price"],
        link_text=data["link_text"],
        image_path=None,
        updated_at=datetime.now(timezone.utc),
    )


def _save_image(category: str, file: UploadFile, old_path: str | None) -> str:
    main_bytes, _preview, _width, _height = process_image_upload(file)
    target_dir = Path(settings.media_dir) / "services"
    target_dir.mkdir(parents=True, exist_ok=True)
    new_path = f"/media/services/{category}.webp"
    dest = Path(settings.media_dir) / "services" / f"{category}.webp"
    dest.write_bytes(main_bytes)
    if old_path and old_path != new_path:
        old_file = Path(settings.media_dir) / old_path.removeprefix("/media/")
        if old_file.exists():
            old_file.unlink()
    return new_path


@router.get("", response_model=list[ServiceCardOut])
def list_services(db: Session = Depends(get_db)):
    rows = {row.category: row for row in db.query(SiteService).all()}
    cards: list[ServiceCardOut] = []
    for category in CATEGORIES:
        row = rows.get(category)
        cards.append(_serialize(row) if row else _default_card(category))
    return cards


@router.put("/{category}", response_model=ServiceCardOut, dependencies=[Depends(require_admin)])
def update_service(
    category: str,
    title: str = Form(...),
    text: str = Form(...),
    price: str = Form(...),
    link_text: str = Form(...),
    file: UploadFile | None = File(None),
    db: Session = Depends(get_db),
):
    if category not in CATEGORIES:
        raise HTTPException(status_code=404, detail="Unknown service")

    row = db.get(SiteService, category)
    if row is None:
        data = DEFAULTS[category]
        row = SiteService(
            category=category,
            title=data["title"],
            text=data["text"],
            price=data["price"],
            link_text=data["link_text"],
        )
        db.add(row)

    row.title = title.strip()[:200] or row.title
    row.text = text.strip() or row.text
    row.price = price.strip()[:120] or row.price
    row.link_text = link_text.strip()[:100] or row.link_text

    if file is not None and file.filename:
        try:
            row.image_path = _save_image(category, file, row.image_path)
        except HTTPException:
            raise
        except Exception:
            db.rollback()
            raise HTTPException(status_code=422, detail="Не удалось обработать изображение")

    db.commit()
    db.refresh(row)
    return _serialize(row)
