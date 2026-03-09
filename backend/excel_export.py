"""
Project Argus — Excel Export Module
Generates a professional openpyxl workbook with one tab per active company,
a Portfolio Summary tab, and a Data Dictionary tab.
"""

from datetime import datetime
from typing import List
from openpyxl import Workbook
from openpyxl.styles import (
    PatternFill, Font, Alignment, Border, Side, numbers
)
from openpyxl.utils import get_column_letter


# ─── Colour constants ──────────────────────────────────────────────────────────
NAVY = "0A1628"
WHITE = "FFFFFF"
LIGHT_GREY = "F2F4F7"
MID_GREY = "D9DDE6"
ACCENT_BLUE = "1E3A5F"
GREEN = "217346"    # Excel-style green for positive metrics
AMBER = "C8700A"


# ─── Border helpers ────────────────────────────────────────────────────────────
thin = Side(style="thin", color="B0B8C8")
thick = Side(style="medium", color=NAVY)
thin_border = Border(left=thin, right=thin, top=thin, bottom=thin)
header_border = Border(left=thick, right=thick, top=thick, bottom=thick)


def navy_fill():
    return PatternFill("solid", fgColor=NAVY)


def grey_fill():
    return PatternFill("solid", fgColor=LIGHT_GREY)


def mid_grey_fill():
    return PatternFill("solid", fgColor=MID_GREY)


def accent_fill():
    return PatternFill("solid", fgColor=ACCENT_BLUE)


def white_font(bold=False, size=11):
    return Font(name="Calibri", color=WHITE, bold=bold, size=size)


def dark_font(bold=False, size=11):
    return Font(name="Calibri", color="1A1A2E", bold=bold, size=size)


def apply_header_row(ws, row, labels, start_col=1):
    """Write a navy header row with white bold text."""
    for i, label in enumerate(labels):
        cell = ws.cell(row=row, column=start_col + i, value=label)
        cell.fill = navy_fill()
        cell.font = white_font(bold=True)
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = thin_border


def apply_section_header(ws, row, title, num_cols, start_col=1):
    """Merged section title in accent navy."""
    ws.merge_cells(
        start_row=row, start_column=start_col,
        end_row=row, end_column=start_col + num_cols - 1
    )
    cell = ws.cell(row=row, column=start_col, value=title)
    cell.fill = accent_fill()
    cell.font = white_font(bold=True, size=12)
    cell.alignment = Alignment(horizontal="left", vertical="center")
    cell.border = thin_border


def apply_data_row(ws, row, values, start_col=1, shade=False, bold=False):
    """Write a data row with optional alternating shading."""
    fill = grey_fill() if shade else PatternFill("solid", fgColor=WHITE)
    for i, val in enumerate(values):
        cell = ws.cell(row=row, column=start_col + i, value=val)
        cell.fill = fill
        cell.font = dark_font(bold=bold)
        cell.alignment = Alignment(horizontal="right" if i > 0 else "left", vertical="center")
        cell.border = thin_border


def set_col_widths(ws, widths: dict):
    """widths = {col_letter: width}"""
    for col, w in widths.items():
        ws.column_dimensions[col].width = w


def freeze_panes(ws, cell="B2"):
    ws.freeze_panes = cell


# ─── Period columns helper ─────────────────────────────────────────────────────
def build_period_columns():
    """Return ordered period column headers for current_year and next_year placeholders."""
    current_year = datetime.now().year
    next_year = current_year + 1
    cols = []
    for q in ["Q1", "Q2", "Q3", "Q4", "FY"]:
        cols.append(f"{q} {current_year}")
    for q in ["Q1", "Q2", "Q3", "Q4", "FY"]:
        cols.append(f"{q} {next_year}")
    return cols


# ─── IS rows ──────────────────────────────────────────────────────────────────
IS_ROWS = [
    "Revenue",
    "Gross Profit",
    "GP Margin %",
    "Staff Costs",
    "Other Operating Costs",
    "EBITDA",
    "EBITDA Margin %",
    "EBITA",
    "EBITA Margin %",
]

CF_ROWS = [
    "Tax",
    "Change in NWC",
    "Operating Cash Flow",
    "Capex Total",
    "Maintenance Capex",
    "Interest Paid",
    "Acquisitions / Disposals",
    "Net Cash Flow",
    "Opening Cash",
    "Closing Cash",
]

DEBT_ROWS = [
    "Gross Debt",
    "Cash",
    "Net Debt",
    "ND / EBITDA",
    "ND / (EBITDA - Maint. Capex)",
    "Interest Cover",
    "Debt Service Cover",
]

DATA_DICT = [
    ("Revenue", "Total reported net revenue / turnover of the company for the period."),
    ("Gross Profit", "Revenue less cost of goods sold / cost of revenue."),
    ("GP Margin %", "Gross Profit divided by Revenue, expressed as a percentage."),
    ("Staff Costs", "Total employee compensation including salaries, bonuses and benefits."),
    ("Other Operating Costs", "Overheads and SG&A excluding staff costs and D&A."),
    ("EBITDA", "Earnings Before Interest, Tax, Depreciation and Amortisation."),
    ("EBITDA Margin %", "EBITDA divided by Revenue, expressed as a percentage."),
    ("EBITA", "Earnings Before Interest, Tax and Amortisation (post depreciation)."),
    ("EBITA Margin %", "EBITA divided by Revenue, expressed as a percentage."),
    ("Tax", "Cash income taxes paid during the period."),
    ("Change in NWC", "Movement in Net Working Capital (positive = inflow)."),
    ("Operating Cash Flow", "EBITDA adjusted for tax, NWC and other non-cash items."),
    ("Capex Total", "Total capital expenditure including maintenance and growth."),
    ("Maintenance Capex", "Capex required to maintain existing asset base."),
    ("Interest Paid", "Cash interest paid on all debt instruments."),
    ("Acquisitions / Disposals", "Net cash flow from M&A activity."),
    ("Net Cash Flow", "Operating Cash Flow less Capex, Interest and Tax."),
    ("Opening Cash", "Cash and cash equivalents at start of period."),
    ("Closing Cash", "Cash and cash equivalents at end of period."),
    ("Gross Debt", "Total drawn financial debt (excluding leases unless IFRS 16 adjusted)."),
    ("Cash", "Unrestricted cash and cash equivalents."),
    ("Net Debt", "Gross Debt less Cash."),
    ("ND / EBITDA", "Net Debt divided by LTM EBITDA — primary leverage metric."),
    ("ND / (EBITDA - Maint. Capex)", "Net Debt divided by (EBITDA less Maintenance Capex) — cash leverage."),
    ("Interest Cover", "EBITDA divided by Interest Paid."),
    ("Debt Service Cover", "Operating Cash Flow divided by total debt service (interest + amortisation)."),
]


# ─── Company tab builder ───────────────────────────────────────────────────────
def build_company_tab(wb: Workbook, company, notes: list):
    """Create a full company worksheet."""
    tab_name = (company.common_name or company.legal_name)[:31]  # Excel 31-char limit
    ws = wb.create_sheet(title=tab_name)
    ws.sheet_view.showGridLines = False
    ws.row_dimensions[1].height = 40

    period_cols = build_period_columns()
    num_period_cols = len(period_cols)
    total_cols = 1 + num_period_cols  # label col + period cols

    # ── Row 1: Company title banner ──────────────────────────────────────────
    ws.merge_cells(start_row=1, start_column=1, end_row=1, end_column=total_cols)
    title_cell = ws.cell(row=1, column=1, value=f"  {company.legal_name.upper()}  —  Project Argus Portfolio Monitor")
    title_cell.fill = navy_fill()
    title_cell.font = white_font(bold=True, size=14)
    title_cell.alignment = Alignment(horizontal="left", vertical="center")

    # ── Row 2: Meta info ─────────────────────────────────────────────────────
    ws.row_dimensions[2].height = 20
    meta_labels = ["Currency", "Units", "GAAP Basis", "Last Updated"]
    meta_values = [
        company.currency,
        company.units.capitalize(),
        company.gaap_basis,
        datetime.utcnow().strftime("%d %b %Y %H:%M UTC"),
    ]
    for col_idx, (lbl, val) in enumerate(zip(meta_labels, meta_values)):
        lc = ws.cell(row=2, column=col_idx * 2 + 1, value=lbl)
        lc.font = dark_font(bold=True, size=10)
        lc.fill = mid_grey_fill()
        lc.border = thin_border
        vc = ws.cell(row=2, column=col_idx * 2 + 2, value=val)
        vc.font = dark_font(size=10)
        vc.fill = PatternFill("solid", fgColor=WHITE)
        vc.border = thin_border

    current_row = 4

    # ── Income Statement ─────────────────────────────────────────────────────
    apply_section_header(ws, current_row, "INCOME STATEMENT", total_cols)
    current_row += 1
    apply_header_row(ws, current_row, ["Line Item"] + period_cols)
    current_row += 1
    margin_rows = {"GP Margin %", "EBITDA Margin %", "EBITA Margin %"}
    subtotal_rows = {"Gross Profit", "EBITDA", "EBITA"}
    for idx, row_label in enumerate(IS_ROWS):
        is_bold = row_label in subtotal_rows or row_label in margin_rows
        apply_data_row(ws, current_row, [row_label] + [""] * num_period_cols,
                       shade=(idx % 2 == 0), bold=is_bold)
        current_row += 1

    current_row += 1  # spacer

    # ── Cash Flow ────────────────────────────────────────────────────────────
    apply_section_header(ws, current_row, "CASH FLOW STATEMENT", total_cols)
    current_row += 1
    apply_header_row(ws, current_row, ["Line Item"] + period_cols)
    current_row += 1
    cf_bold = {"Operating Cash Flow", "Net Cash Flow", "Closing Cash"}
    for idx, row_label in enumerate(CF_ROWS):
        apply_data_row(ws, current_row, [row_label] + [""] * num_period_cols,
                       shade=(idx % 2 == 0), bold=(row_label in cf_bold))
        current_row += 1

    current_row += 1  # spacer

    # ── Debt & Credit Metrics ─────────────────────────────────────────────────
    apply_section_header(ws, current_row, "DEBT & CREDIT METRICS", total_cols)
    current_row += 1
    apply_header_row(ws, current_row, ["Metric"] + period_cols)
    current_row += 1
    debt_bold = {"Net Debt", "ND / EBITDA"}
    for idx, row_label in enumerate(DEBT_ROWS):
        apply_data_row(ws, current_row, [row_label] + [""] * num_period_cols,
                       shade=(idx % 2 == 0), bold=(row_label in debt_bold))
        current_row += 1

    current_row += 1  # spacer

    # ── Debt Instruments ─────────────────────────────────────────────────────
    apply_section_header(ws, current_row, "DEBT INSTRUMENTS", total_cols)
    current_row += 1
    di_headers = ["Instrument", "Tranche", "Maturity", "Currency", "Interest Type", "Amortisation", "Covenant Definition"]
    apply_header_row(ws, current_row, di_headers)
    current_row += 1
    if company.debt_instruments:
        for idx, di in enumerate(company.debt_instruments):
            row_vals = [
                di.instrument_name,
                di.tranche or "",
                str(di.maturity_date) if di.maturity_date else "",
                di.currency or "",
                di.interest_type or "",
                di.amortization_style or "",
                di.covenant_definition or "",
            ]
            apply_data_row(ws, current_row, row_vals, shade=(idx % 2 == 0))
            current_row += 1
    else:
        ws.cell(row=current_row, column=1, value="No debt instruments recorded.")
        current_row += 1

    current_row += 1  # spacer

    # ── Segments ──────────────────────────────────────────────────────────────
    apply_section_header(ws, current_row, "BUSINESS SEGMENTS", total_cols)
    current_row += 1
    apply_header_row(ws, current_row, ["Segment Name", "Status"])
    current_row += 1
    if company.segments:
        for idx, seg in enumerate(company.segments):
            apply_data_row(ws, current_row,
                           [seg.segment_name, "Active" if seg.is_active else "Inactive"],
                           shade=(idx % 2 == 0))
            current_row += 1
    else:
        ws.cell(row=current_row, column=1, value="No segments recorded.")
        current_row += 1

    current_row += 1  # spacer

    # ── Notes ────────────────────────────────────────────────────────────────
    apply_section_header(ws, current_row, "INTELLIGENCE NOTES", total_cols)
    current_row += 1
    note_headers = ["Date", "Type", "Author", "Tags", "Commentary", "Action Items"]
    apply_header_row(ws, current_row, note_headers)
    current_row += 1
    if notes:
        for idx, note in enumerate(notes):
            tags_str = ", ".join(note.tags) if note.tags else ""
            row_vals = [
                str(note.date),
                note.source_type,
                note.author or "",
                tags_str,
                note.content,
                note.action_items or "",
            ]
            apply_data_row(ws, current_row, row_vals, shade=(idx % 2 == 0))
            # wrap text in commentary column
            ws.cell(row=current_row, column=5).alignment = Alignment(wrap_text=True, vertical="top")
            ws.row_dimensions[current_row].height = 45
            current_row += 1
    else:
        ws.cell(row=current_row, column=1, value="No notes recorded.")
        current_row += 1

    current_row += 1  # spacer

    # ── Exceptions / Flags ───────────────────────────────────────────────────
    apply_section_header(ws, current_row, "EXCEPTIONS & FLAGS", total_cols)
    current_row += 1
    apply_header_row(ws, current_row, ["Flag", "Description", "Date Raised", "Owner", "Status"])
    current_row += 1
    ws.cell(row=current_row, column=1, value="No exceptions recorded.")

    # ── Column widths ────────────────────────────────────────────────────────
    ws.column_dimensions["A"].width = 32
    for i in range(2, total_cols + 2):
        ws.column_dimensions[get_column_letter(i)].width = 14

    ws.freeze_panes = "B5"


# ─── Portfolio Summary tab ─────────────────────────────────────────────────────
def build_summary_tab(wb: Workbook, companies):
    ws = wb.active
    ws.title = "Portfolio Summary"
    ws.sheet_view.showGridLines = False

    # Title row
    ws.merge_cells("A1:J1")
    tc = ws.cell(row=1, column=1, value="PROJECT ARGUS — PORTFOLIO SUMMARY")
    tc.fill = navy_fill()
    tc.font = white_font(bold=True, size=14)
    tc.alignment = Alignment(horizontal="left", vertical="center")
    ws.row_dimensions[1].height = 36

    # Subtitle
    ws.merge_cells("A2:J2")
    sc = ws.cell(row=2, column=1,
                 value=f"Generated: {datetime.utcnow().strftime('%d %b %Y %H:%M UTC')}  |  Active Companies: {len(companies)}")
    sc.fill = mid_grey_fill()
    sc.font = dark_font(size=10)
    sc.alignment = Alignment(horizontal="left", vertical="center")
    ws.row_dimensions[2].height = 18

    headers = [
        "Company Name", "Common Name", "Currency", "Units", "GAAP Basis",
        "Segments", "Debt Instruments", "Active Notes", "Status", "Created"
    ]
    apply_header_row(ws, 4, headers)

    for idx, company in enumerate(companies):
        shade = (idx % 2 == 0)
        row_vals = [
            company.legal_name,
            company.common_name,
            company.currency,
            company.units.capitalize(),
            company.gaap_basis,
            len([s for s in company.segments if s.is_active]),
            len(company.debt_instruments),
            len(company.notes),
            "Active" if company.is_active else "Inactive",
            company.created_at.strftime("%d %b %Y") if company.created_at else "",
        ]
        apply_data_row(ws, 5 + idx, row_vals, shade=shade)

    col_widths = {
        "A": 35, "B": 25, "C": 12, "D": 12, "E": 15,
        "F": 12, "G": 18, "H": 14, "I": 12, "J": 15
    }
    set_col_widths(ws, col_widths)
    ws.freeze_panes = "A5"


# ─── Data Dictionary tab ──────────────────────────────────────────────────────
def build_data_dict_tab(wb: Workbook):
    ws = wb.create_sheet(title="Data Dictionary")
    ws.sheet_view.showGridLines = False

    ws.merge_cells("A1:C1")
    tc = ws.cell(row=1, column=1, value="PROJECT ARGUS — DATA DICTIONARY")
    tc.fill = navy_fill()
    tc.font = white_font(bold=True, size=14)
    tc.alignment = Alignment(horizontal="left", vertical="center")
    ws.row_dimensions[1].height = 36

    apply_header_row(ws, 3, ["Line Item", "Definition", "Notes"])

    for idx, (item, definition) in enumerate(DATA_DICT):
        shade = (idx % 2 == 0)
        apply_data_row(ws, 4 + idx, [item, definition, ""], shade=shade)
        ws.cell(row=4 + idx, column=2).alignment = Alignment(wrap_text=True, vertical="top")
        ws.row_dimensions[4 + idx].height = 30

    ws.column_dimensions["A"].width = 32
    ws.column_dimensions["B"].width = 80
    ws.column_dimensions["C"].width = 30
    ws.freeze_panes = "A4"


# ─── Main export function ─────────────────────────────────────────────────────
def generate_excel_workbook(companies) -> bytes:
    """
    Generate an openpyxl workbook for all active companies.
    Returns raw bytes for streaming to the client.
    """
    wb = Workbook()

    # Build Portfolio Summary as first sheet
    build_summary_tab(wb, companies)

    # Build one tab per active company
    for company in companies:
        notes = company.notes if hasattr(company, "notes") else []
        build_company_tab(wb, company, notes)

    # Data Dictionary last
    build_data_dict_tab(wb)

    # Serialise to bytes
    from io import BytesIO
    buf = BytesIO()
    wb.save(buf)
    buf.seek(0)
    return buf.read()
