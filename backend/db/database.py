import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from db import Base

SYNC_DATABASE_URL = os.getenv(
    "DATABASE_URL_SYNC",
    "postgresql://finjob:finjob_secret@localhost:5432/finjob_tracker",
)

sync_engine = create_engine(SYNC_DATABASE_URL, echo=False)
SyncSession = sessionmaker(bind=sync_engine)


def get_sync_db():
    session = SyncSession()
    try:
        yield session
    finally:
        session.close()
