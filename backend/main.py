"""
Project Argus — FastAPI Backend
Phase 1: Company management, notes, debt instruments, segments, Excel export.
"""

from datetime import datetime
from typing import List, Optional
from io import BytesIO

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from database import get_db, init_db
from models import Company, Segment, DebtInstrument, Note, AuditLog
from schemas import (
    CompanyCreate, CompanyUpdate, CompanyOut, CompanyListOut,
    SegmentCreate, SegmentOut,
    DebtInstrumentCreate, DebtInstrumentOut,
    NoteCreate, NoteOut,
    HealthOut,
)
from excel_export import generate_excel_workbook

# ─── App initialisation ───────────────────────────────────────────────────────
app = FastAPI(
    title="Project Argus API",
    description="Portfolio monitoring platform for credit fund analysts",
    version="1.0.0",
)

# Allow the React dev server (port 3000) to call the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    """Initialise the SQLite database on first run."""
    init_db()


# ─── Health ───────────────────────────────────────────────────────────────────

@app.get("/api/health", response_model=HealthOut, tags=["System"])
def health_check(db: Session = Depends(get_db)):
    try:
        db.execute(db.get_bind().connect().text("SELECT 1"))
        db_status = "ok"
    except Exception:
        db_status = "error"
    return {"status": "ok", "database": db_status, "version": "1.0.0"}


# ─── Companies ───────────────────────────────────────────────────────────────

@app.get("/api/companies", response_model=List[CompanyListOut], tags=["Companies"])
def list_companies(
    include_inactive: bool = False,
    db: Session = Depends(get_db)
):
    """Return all companies. Pass ?include_inactive=true to include soft-deleted."""
    query = db.query(Company)
    if not include_inactive:
        query = query.filter(Company.is_active == True)
    return query.order_by(Company.common_name).all()


@app.post("/api/companies", response_model=CompanyOut, status_code=status.HTTP_201_CREATED, tags=["Companies"])
def create_company(payload: CompanyCreate, db: Session = Depends(get_db)):
    """Create a new portfolio company with optional initial segments and debt instruments."""
    company = Company(
        legal_name=payload.legal_name,
        common_name=payload.common_name,
        aliases=payload.aliases or [],
        currency=payload.currency,
        units=payload.units,
        gaap_basis=payload.gaap_basis,
    )
    db.add(company)
    db.flush()  # get company.id before committing

    # Add initial segments
    for seg in payload.segments or []:
        db.add(Segment(
            company_id=company.id,
            segment_name=seg.segment_name,
            is_active=seg.is_active,
        ))

    # Add initial debt instruments
    for di in payload.debt_instruments or []:
        db.add(DebtInstrument(
            company_id=company.id,
            instrument_name=di.instrument_name,
            tranche=di.tranche,
            maturity_date=di.maturity_date,
            currency=di.currency,
            interest_type=di.interest_type,
            amortization_style=di.amortization_style,
            covenant_definition=di.covenant_definition,
        ))

    # Audit log
    db.add(AuditLog(
        company_id=company.id,
        action="CREATE",
        new_value=company.legal_name,
        timestamp=datetime.utcnow(),
    ))

    db.commit()
    db.refresh(company)
    return company


@app.get("/api/companies/{company_id}", response_model=CompanyOut, tags=["Companies"])
def get_company(company_id: int, db: Session = Depends(get_db)):
    """Retrieve a single company with its segments and debt instruments."""
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    return company


@app.put("/api/companies/{company_id}", response_model=CompanyOut, tags=["Companies"])
def update_company(company_id: int, payload: CompanyUpdate, db: Session = Depends(get_db)):
    """Update company fields. Only provided fields are updated (PATCH-style)."""
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    update_data = payload.dict(exclude_unset=True)
    for field, value in update_data.items():
        # Record audit trail for each changed field
        old_val = getattr(company, field)
        if old_val != value:
            db.add(AuditLog(
                company_id=company_id,
                action="UPDATE",
                field_changed=field,
                old_value=str(old_val),
                new_value=str(value),
                timestamp=datetime.utcnow(),
            ))
        setattr(company, field, value)

    db.commit()
    db.refresh(company)
    return company


@app.delete("/api/companies/{company_id}", tags=["Companies"])
def delete_company(company_id: int, db: Session = Depends(get_db)):
    """Soft-delete: sets is_active=False, data is preserved."""
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    company.is_active = False
    db.add(AuditLog(
        company_id=company_id,
        action="DELETE",
        field_changed="is_active",
        old_value="True",
        new_value="False",
        timestamp=datetime.utcnow(),
    ))
    db.commit()
    return {"message": f"Company {company_id} deactivated successfully"}


# ─── Segments ─────────────────────────────────────────────────────────────────

@app.post("/api/companies/{company_id}/segments",
          response_model=SegmentOut, status_code=status.HTTP_201_CREATED, tags=["Segments"])
def add_segment(company_id: int, payload: SegmentCreate, db: Session = Depends(get_db)):
    """Add a business segment to a company."""
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    segment = Segment(
        company_id=company_id,
        segment_name=payload.segment_name,
        is_active=payload.is_active,
    )
    db.add(segment)
    db.commit()
    db.refresh(segment)
    return segment


# ─── Debt Instruments ─────────────────────────────────────────────────────────

@app.post("/api/companies/{company_id}/debt-instruments",
          response_model=DebtInstrumentOut, status_code=status.HTTP_201_CREATED, tags=["Debt"])
def add_debt_instrument(company_id: int, payload: DebtInstrumentCreate, db: Session = Depends(get_db)):
    """Add a debt instrument to a company."""
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    di = DebtInstrument(
        company_id=company_id,
        instrument_name=payload.instrument_name,
        tranche=payload.tranche,
        maturity_date=payload.maturity_date,
        currency=payload.currency,
        interest_type=payload.interest_type,
        amortization_style=payload.amortization_style,
        covenant_definition=payload.covenant_definition,
    )
    db.add(di)
    db.commit()
    db.refresh(di)
    return di


# ─── Notes ────────────────────────────────────────────────────────────────────

@app.get("/api/companies/{company_id}/notes", response_model=List[NoteOut], tags=["Notes"])
def get_notes(company_id: int, db: Session = Depends(get_db)):
    """Get all intelligence notes for a company, newest first."""
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    from models import Note
    notes = (
        db.query(Note)
        .filter(Note.company_id == company_id)
        .order_by(Note.date.desc())
        .all()
    )
    return notes


@app.post("/api/companies/{company_id}/notes",
          response_model=NoteOut, status_code=status.HTTP_201_CREATED, tags=["Notes"])
def add_note(company_id: int, payload: NoteCreate, db: Session = Depends(get_db)):
    """Add an intelligence note to a company."""
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    from models import Note
    note = Note(
        company_id=company_id,
        date=payload.date,
        source_type=payload.source_type,
        author=payload.author,
        tags=payload.tags or [],
        content=payload.content,
        action_items=payload.action_items,
    )
    db.add(note)
    db.commit()
    db.refresh(note)
    return note


# ─── Excel Export ─────────────────────────────────────────────────────────────

@app.get("/api/export/excel", tags=["Export"])
def export_excel(db: Session = Depends(get_db)):
    """
    Generate and stream a professional Excel workbook with all active companies.
    Returns an .xlsx file attachment.
    """
    companies = (
        db.query(Company)
        .filter(Company.is_active == True)
        .order_by(Company.common_name)
        .all()
    )

    excel_bytes = generate_excel_workbook(companies)
    filename = f"Project_Argus_{datetime.utcnow().strftime('%Y%m%d_%H%M')}.xlsx"

    return StreamingResponse(
        BytesIO(excel_bytes),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )
