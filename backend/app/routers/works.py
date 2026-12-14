import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, Response, UploadFile, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from ..config import settings
from ..db import get_db
from ..deps import require_admin
from ..image_processing import process_image_upload
from ..models import Category, Work, WorkView
from ..schemas import WorkOut, WorkUpdate

router = APIRouter(prefix="/api/works", tags=["works"])


def serialize_work(work: Work, views: int) -> WorkOut:
    return WorkOut.model_validate(work).model_copy(update={"views": views})


def count_work_views(db: Session, work_id: int) -> int:
    return db.scalar(
        select(func.count())
        .select_from(WorkView)
        .where(WorkView.work_id == work_id)
    ) or 0


def save_upload(file: UploadFile, subdir: str) -> str:
    ext = Path(file.filename or "").suffix.lower() or ".bin"
    name = f"{uuid.uuid4().hex}{ext}"
    target = Path(settings.media_dir) / subdir
    target.mkdir(parents=True, exist_ok=True)
    dest = target / name
    with dest.open("wb") as f:
        f.write(file.file.read())
    return f"/media/{subdir}/{name}"


def save_webp(data: bytes, subdir: str) -> str:
    name = f"{uuid.uuid4().hex}.webp"
    target = Path(settings.media_dir) / subdir
    target.mkdir(parents=True, exist_ok=True)
    (target / name).write_bytes(data)
    return f"/media/{subdir}/{name}"


def remove_file(url_path: str | None) -> None:
    if not url_path:
        return
    rel = Path(url_path).relative_to("/media")
    fs_path = Path(settings.media_dir) / rel
    if fs_path.exists():
        fs_path.unlink()


@router.get("", response_model=list[WorkOut])
def list_works(category: Category | None = None, db: Session = Depends(get_db)):
    view_count = (
        select(func.count(WorkView.visitor_id))
        .where(WorkView.work_id == Work.id)
        .scalar_subquery()
    )
    stmt = select(Work, view_count).order_by(Work.sort_order, Work.created_at.desc())
    if category:
        stmt = stmt.where(Work.category == category)
    return [serialize_work(work, views) for work, views in db.execute(stmt).all()]


@router.get("/{work_id}", response_model=WorkOut)
def get_work(work_id: int, db: Session = Depends(get_db)):
    work = db.get(Work, work_id)
    if not work:
        raise HTTPException(status_code=404, detail="Not found")
    return serialize_work(work, count_work_views(db, work_id))


@router.post("", response_model=WorkOut, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin)])
def create_work(
    category: Category = Form(...),
    title: str = Form(...),
    description: str | None = Form(None),
    price: str | None = Form(None),
    bot_link: str | None = Form(None),
    file: UploadFile = File(...),
    thumbnail: UploadFile | None = File(None),
    db: Session = Depends(get_db),
):
    file_path = thumbnail_path = preview_path = None
    width = height = None
    if category == Category.video:
        # Validate and convert the poster before persisting the original video.
        poster = process_image_upload(thumbnail) if thumbnail else None
        file_path = save_upload(file, category.value)
        if poster:
            thumbnail_path = save_webp(poster[0], category.value)
            preview_path = save_webp(poster[1], category.value)
            width, height = poster[2], poster[3]
    else:
        main_image, preview_image, width, height = process_image_upload(file)
        file_path = save_webp(main_image, category.value)
        preview_path = save_webp(preview_image, category.value)
    max_order = db.scalar(select(func.max(Work.sort_order)).where(Work.category == category)) or 0

    work = Work(
        category=category,
        title=title,
        description=description,
        price=price,
        bot_link=bot_link,
        file_path=file_path,
        thumbnail_path=thumbnail_path,
        preview_path=preview_path,
        width=width,
        height=height,
        sort_order=max_order + 1,
    )
    db.add(work)
    try:
        db.commit()
    except Exception:
        db.rollback()
        remove_file(file_path)
        remove_file(thumbnail_path)
        remove_file(preview_path)
        raise
    db.refresh(work)
    return serialize_work(work, count_work_views(db, work.id))


@router.post("/{work_id}/move", status_code=status.HTTP_200_OK, dependencies=[Depends(require_admin)])
def move_work(work_id: int, direction: str = "up", db: Session = Depends(get_db)):
    work = db.get(Work, work_id)
    if not work:
        raise HTTPException(status_code=404, detail="Not found")

    if direction == "up":
        neighbor = db.scalar(
            select(Work)
            .where(Work.category == work.category, Work.sort_order < work.sort_order)
            .order_by(Work.sort_order.desc())
            .limit(1)
        )
    else:
        neighbor = db.scalar(
            select(Work)
            .where(Work.category == work.category, Work.sort_order > work.sort_order)
            .order_by(Work.sort_order.asc())
            .limit(1)
        )

    if neighbor:
        work.sort_order, neighbor.sort_order = neighbor.sort_order, work.sort_order
        db.commit()
    return {"ok": True}


@router.patch("/{work_id}", response_model=WorkOut, dependencies=[Depends(require_admin)])
def update_work(work_id: int, payload: WorkUpdate, db: Session = Depends(get_db)):
    work = db.get(Work, work_id)
    if not work:
        raise HTTPException(status_code=404, detail="Not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(work, field, value)
    db.commit()
    db.refresh(work)
    return serialize_work(work, count_work_views(db, work.id))


@router.delete("/{work_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_admin)])
def delete_work(work_id: int, db: Session = Depends(get_db)):
    work = db.get(Work, work_id)
    if not work:
        raise HTTPException(status_code=404, detail="Not found")
    remove_file(work.file_path)
    remove_file(work.thumbnail_path)
    remove_file(work.preview_path)
    db.delete(work)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
