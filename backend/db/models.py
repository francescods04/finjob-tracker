from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Text, Boolean, DateTime, ForeignKey, JSON, Float,
)
from sqlalchemy.orm import relationship
from db import Base


class JobListing(Base):
    __tablename__ = "job_listings"

    id = Column(Integer, primary_key=True, autoincrement=True)
    title = Column(String(512), nullable=False)
    company = Column(String(256), nullable=False)
    location = Column(String(256), nullable=True)
    description = Column(Text, nullable=True)
    url = Column(String(1024), nullable=False, unique=True)
    source_site = Column(String(128), nullable=False)
    posted_date = Column(DateTime, nullable=True)
    scraped_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    is_active = Column(Boolean, default=True, nullable=False)
    raw_data = Column(JSON, nullable=True)
    requirements = Column(JSON, nullable=True)
    salary_range = Column(String(256), nullable=True)
    internship = Column(Boolean, default=False, nullable=False)


class ScrapeSource(Base):
    __tablename__ = "scrape_sources"

    id = Column(Integer, primary_key=True, autoincrement=True)
    name = Column(String(256), nullable=False, unique=True)
    url = Column(String(1024), nullable=False)
    scraper_engine = Column(String(128), nullable=False)
    last_scraped_at = Column(DateTime, nullable=True)
    status = Column(String(64), default="active", nullable=False)

    logs = relationship("ScrapeLog", back_populates="source", cascade="all, delete-orphan")


class ScrapeLog(Base):
    __tablename__ = "scrape_logs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    source_id = Column(Integer, ForeignKey("scrape_sources.id"), nullable=False)
    jobs_found = Column(Integer, default=0, nullable=False)
    new_jobs = Column(Integer, default=0, nullable=False)
    errors = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False)

    source = relationship("ScrapeSource", back_populates="logs")
