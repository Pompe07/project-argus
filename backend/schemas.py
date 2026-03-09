"""
Project Argus — Pydantic schemas for request/response validation.
"""

from datetime import date, datetime
from typing import Any, List, Optional
from pydantic import BaseModel, EmailStr


# ─────────────────────────────────────────────
#  Segment
# ─────────────────────────────────────────────

class SegmentBase(BaseModel):
    segment_name: str
    is_active: bool = True


class SegmentCreate(SegmentBase):
    pass


class SegmentOut(SegmentBase):
    id: int
    company_id: int
    created_at: datetime

    class Config:
        from_attributes = True


# ─────────────────────────────────────────────
#  DebtInstrument
# ─────────────────────────────────────────────

class DebtInstrumentBase(BaseModel):
    instrument_name: str
    tranche: Optional[str] = None
    maturity_date: Optional[date] = None
    currency: str = "EUR"
    interest_type: Optional[str] = None
    amortization_style: Optional[str] = None
    covenant_definition: Optional[str] = None


class DebtInstrumentCreate(DebtInstrumentBase):
    pass


class DebtInstrumentOut(DebtInstrumentBase):
    id: int
    company_id: int

    class Config:
        from_attributes = True


# ─────────────────────────────────────────────
#  Company
# ─────────────────────────────────────────────

class CompanyBase(BaseModel):
    legal_name: str
    common_name: str
    aliases: Optional[List[str]] = []
    currency: str = "EUR"
    units: str = "millions"
    gaap_basis: str = "IFRS"


class CompanyCreate(CompanyBase):
    segments: Optional[List[SegmentCreate]] = []
    debt_instruments: Optional[List[DebtInstrumentCreate]] = []


class CompanyUpdate(BaseModel):
    legal_name: Optional[str] = None
    common_name: Optional[str] = None
    aliases: Optional[List[str]] = None
    currency: Optional[str] = None
    units: Optional[str] = None
    gaap_basis: Optional[str] = None
    is_active: Optional[bool] = None


class CompanyOut(CompanyBase):
    id: int
    is_active: bool
    created_at: datetime
    segments: List[SegmentOut] = []
    debt_instruments: List[DebtInstrumentOut] = []

    class Config:
        from_attributes = True


class CompanyListOut(CompanyBase):
    id: int
    is_active: bool
    created_at: datetime
    segments: List[SegmentOut] = []
    debt_instruments: List[DebtInstrumentOut] = []

    class Config:
        from_attributes = True


# ─────────────────────────────────────────────
#  Note
# ─────────────────────────────────────────────

class NoteBase(BaseModel):
    date: date
    source_type: str = "other"
    author: Optional[str] = None
    tags: Optional[List[str]] = []
    content: str
    action_items: Optional[str] = None


class NoteCreate(NoteBase):
    pass


class NoteOut(NoteBase):
    id: int
    company_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ─────────────────────────────────────────────
#  Document
# ─────────────────────────────────────────────

class DocumentOut(BaseModel):
    id: int
    company_id: int
    filename: str
    period_quarter: Optional[str]
    period_year: Optional[int]
    status: str
    uploaded_at: datetime
    confidence_score: Optional[float]

    class Config:
        from_attributes = True


# ─────────────────────────────────────────────
#  User
# ─────────────────────────────────────────────

class UserBase(BaseModel):
    email: str
    name: str
    role: str = "analyst"


class UserCreate(UserBase):
    pass


class UserOut(UserBase):
    id: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ─────────────────────────────────────────────
#  Health
# ─────────────────────────────────────────────

class HealthOut(BaseModel):
    status: str
    database: str
    version: str
