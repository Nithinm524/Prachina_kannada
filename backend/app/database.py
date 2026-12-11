from typing import Generator
from sqlalchemy import create_engine, event
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker
from app.config import get_settings


class Base(DeclarativeBase):
    pass


def _build_engine():
    settings = get_settings()
    connect_args = {}
    if settings.database_url.startswith("sqlite"):
        connect_args = {"check_same_thread": False}
    eng = create_engine(
        settings.database_url,
        connect_args=connect_args,
        pool_pre_ping=True,
    )
    if settings.database_url.startswith("sqlite"):
        @event.listens_for(eng, "connect")
        def _set_sqlite_pragma(dbapi_connection, _connection_record):
            cursor = dbapi_connection.cursor()
            cursor.execute("PRAGMA foreign_keys=ON")
            cursor.close()
    return eng


engine = _build_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def reset_engine() -> None:
    global engine, SessionLocal
    engine.dispose()
    engine = _build_engine()
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def create_session() -> Session:
    return SessionLocal()


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    from app.models import history, inscription, recognition, translation  # noqa: F401
    Base.metadata.create_all(bind=engine)

    if engine.dialect.name == "sqlite":
        expected_columns = {
            "image_source_type": "VARCHAR(64) NOT NULL DEFAULT 'unknown'",
            "image_source_warnings": "JSON NOT NULL DEFAULT '[]'",
            "line_entries": "JSON NOT NULL DEFAULT '[]'",
            "scholarly_reference": "JSON",
        }
        with engine.begin() as conn:
            rows = conn.exec_driver_sql("PRAGMA table_info(recognition_jobs)").fetchall()
            existing_cols = {row[1] for row in rows}
            for col_name, col_def in expected_columns.items():
                if col_name not in existing_cols:
                    conn.exec_driver_sql(
                        f"ALTER TABLE recognition_jobs ADD COLUMN {col_name} {col_def}"
                    )
            legacy_columns = {
                "recognition_jobs": ("is_experimental",),
                "translations": ("is_experimental_ai",),
            }
            for table_name, columns in legacy_columns.items():
                rows = conn.exec_driver_sql(f"PRAGMA table_info({table_name})").fetchall()
                existing_cols = {row[1] for row in rows}
                for col_name in columns:
                    if col_name in existing_cols:
                        conn.exec_driver_sql(
                            f"ALTER TABLE {table_name} DROP COLUMN {col_name}"
                        )
    elif engine.dialect.name == "postgresql":
        with engine.begin() as conn:
            conn.exec_driver_sql(
                "ALTER TABLE recognition_jobs DROP COLUMN IF EXISTS is_experimental"
            )
            conn.exec_driver_sql(
                "ALTER TABLE translations DROP COLUMN IF EXISTS is_experimental_ai"
            )
