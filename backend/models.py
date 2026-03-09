"""
Project Argus — SQLAlchemy ORM Models
All database table definitions live here.
"""

from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Boolean, Float,
    DateTime, ForeignKey, Text, JSON, Date
)
from sqlalchemy.orm import relationship, declarative_base

Base = declarative_base()


class Company(Base):
    __tablename__ = "companies"

    id = Column(Integer, primary_key=True, index=True)
    legal_name = Column(String(255), nullable=False)
    common_name = Column(String(255), nullable=False)
    aliases = Column(JSON, default=list)           # list of alias strings
    currency = Column(String(10), default="EUR")
    units = Column(String(20), default="millions") # "thousands" | "millions"
    gaap_basis = Column(String(50), default="IFRS")
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    segments = relationship("Segment", back_populates="company", cascade="all, delete-orphan")
    debt_instruments = relationship("DebtInstrument", back_populates="company", cascade="all, delete-orphan")
    documents = relationship("Document", back_populates="company", cascade="all, delete-orphan")
    periods = relationship("Period", back_populates="company", cascade="all, delete-orphan")
    notes = relationship("Note", back_populates="company", cascade="all, delete-orphan")
    audit_logs = relationship("AuditLog", back_populates="company", cascade="all, delete-orphan")


class DebtInstrument(Base):
    __tablename__ = "debt_instruments"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    instrument_name = Column(String(255), nullable=False)
    tranche = Column(String(100))
    maturity_date = Column(Date, nullable=True)
    currency = Column(String(10), default="EUR")
    interest_type = Column(String(50))       # e.g. "Fixed" | "Floating" | "PIK"
    amortization_style = Column(String(100)) # e.g. "Bullet" | "Amortising"
    covenant_definition = Column(Text)

    company = relationship("Company", back_populates="debt_instruments")


class Segment(Base):
    __tablename__ = "segments"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    segment_name = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    company = relationship("Company", back_populates="segments")


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, nullable=False)
    name = Column(String(255), nullable=False)
    role = Column(String(50), default="analyst")  # "admin" | "analyst" | "pm"
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    audit_logs = relationship("AuditLog", back_populates="user")


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    filename = Column(String(500), nullable=False)
    period_quarter = Column(String(10))  # Q1/Q2/Q3/Q4/FY
    period_year = Column(Integer)
    status = Column(String(50), default="pending")  # pending/processing/complete/failed
    uploaded_at = Column(DateTime, default=datetime.utcnow)
    confidence_score = Column(Float, nullable=True)

    company = relationship("Company", back_populates="documents")


class Period(Base):
    __tablename__ = "periods"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    quarter = Column(String(10), nullable=False)  # Q1/Q2/Q3/Q4/FY
    year = Column(Integer, nullable=False)
    is_locked = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    company = relationship("Company", back_populates="periods")


class Note(Base):
    __tablename__ = "notes"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    date = Column(Date, nullable=False)
    source_type = Column(String(50), default="other")  # meeting/call/report/other
    author = Column(String(255))
    tags = Column(JSON, default=list)
    content = Column(Text, nullable=False)
    action_items = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    company = relationship("Company", back_populates="notes")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String(100), nullable=False)   # e.g. "CREATE" | "UPDATE" | "DELETE"
    field_changed = Column(String(255), nullable=True)
    old_value = Column(Text, nullable=True)
    new_value = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

    company = relationship("Company", back_populates="audit_logs")
    user = relationship("User", back_populates="audit_logs")
