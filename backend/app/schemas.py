from datetime import datetime

from pydantic import BaseModel, ConfigDict

from .models import Category


class WorkOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    category: Category
    title: str
    description: str | None = None
    price: str | None = None
    file_path: str
    thumbnail_path: str | None = None
    preview_path: str | None = None
    width: int | None = None
    height: int | None = None
    bot_link: str | None = None
    sort_order: int
    views: int
    created_at: datetime


class WorkUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    price: str | None = None
    bot_link: str | None = None
