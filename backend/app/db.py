from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from .config import settings

engine = create_engine(settings.database_url)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


class Base(DeclarativeBase):
    pass


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def run_migrations() -> None:
    """Idempotent lightweight migrations for columns added after initial create_all."""
    from sqlalchemy import inspect, text

    insp = inspect(engine)
    if "works" in insp.get_table_names():
        cols = [c["name"] for c in insp.get_columns("works")]
        if "views" not in cols:
            with engine.begin() as conn:
                conn.execute(text("ALTER TABLE works ADD COLUMN views INTEGER NOT NULL DEFAULT 0"))
        if "preview_path" not in cols:
            with engine.begin() as conn:
                conn.execute(text("ALTER TABLE works ADD COLUMN preview_path VARCHAR(500)"))
        if "width" not in cols:
            with engine.begin() as conn:
                conn.execute(text("ALTER TABLE works ADD COLUMN width INTEGER"))
        if "height" not in cols:
            with engine.begin() as conn:
                conn.execute(text("ALTER TABLE works ADD COLUMN height INTEGER"))
