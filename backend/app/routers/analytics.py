from fastapi import APIRouter, Depends, HTTPException, Response, status
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.orm import Session

from ..db import get_db
from ..deps import require_admin
from ..models import Visit, Work, WorkView

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


class VisitRequest(BaseModel):
    visitor_id: str = Field(min_length=1, max_length=64)


class ViewRequest(BaseModel):
    visitor_id: str = Field(min_length=1, max_length=64)
    work_id: int


class Summary(BaseModel):
    total_visits: int


class ViewResponse(BaseModel):
    work_id: int
    views: int


@router.post("/visit", status_code=status.HTTP_204_NO_CONTENT)
def record_visit(payload: VisitRequest, db: Session = Depends(get_db)):
    db.execute(
        pg_insert(Visit)
        .values(visitor_id=payload.visitor_id)
        .on_conflict_do_nothing(index_elements=["visitor_id"])
    )
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/view", response_model=ViewResponse)
def record_view(payload: ViewRequest, db: Session = Depends(get_db)):
    if db.get(Work, payload.work_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Work not found")

    db.execute(
        pg_insert(WorkView)
        .values(visitor_id=payload.visitor_id, work_id=payload.work_id)
        .on_conflict_do_nothing(index_elements=["visitor_id", "work_id"])
    )

    views = db.scalar(
        select(func.count())
        .select_from(WorkView)
        .where(WorkView.work_id == payload.work_id)
    ) or 0

    db.commit()
    return ViewResponse(work_id=payload.work_id, views=views)


@router.get("", response_model=Summary, dependencies=[Depends(require_admin)])
def get_summary(db: Session = Depends(get_db)):
    total = db.scalar(select(func.count()).select_from(Visit)) or 0
    return Summary(total_visits=total)
