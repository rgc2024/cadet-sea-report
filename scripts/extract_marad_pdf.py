#!/usr/bin/env python3
"""Extract the MARAD U.S.-flag fleet list PDF into a clean JSON file.

Usage:
    pip install pdfplumber
    python3 scripts/extract_marad_pdf.py data/US_FLAG_FLEET_LIST_2026.pdf data/marad_fleet.json

The output JSON is the intermediate source-of-truth committed to the repo and
consumed by scripts/import-marad.mjs, which upserts vessels into Supabase.
Rerun both scripts with a newer MARAD PDF to refresh the catalog.
"""

import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

import pdfplumber

EXPECTED_HEADER = [
    "IMO NUMBER",
    "Vessel Name",
    "Ship Type",
    "Gross Tons",
    "Deadweight Tons",
    "Build Location",
    "Year of Build",
    "Operator",
    "Document of Compliance Holder",
    "MSP",
    "TSP",
    "VISA",
    "VTA",
    "MSC Charter",
    "Jones Act Eligible",
    "Militarily Useful",
]


def clean(cell):
    if cell is None:
        return None
    text = re.sub(r"\s+", " ", str(cell)).strip()
    return text or None


def to_int(cell):
    text = clean(cell)
    if text is None:
        return None
    digits = re.sub(r"[^\d]", "", text)
    return int(digits) if digits else None


def to_bool(cell):
    text = clean(cell)
    if text is None:
        return None
    if text.upper() == "Y":
        return True
    if text.upper() == "N":
        return False
    return None


def valid_imo(text):
    """IMO numbers are 7 digits; validate the standard check digit."""
    if text is None or not re.fullmatch(r"\d{7}", text):
        return False
    digits = [int(c) for c in text]
    checksum = sum(d * w for d, w in zip(digits[:6], range(7, 1, -1)))
    return checksum % 10 == digits[6]


def main():
    if len(sys.argv) != 3:
        print(__doc__)
        sys.exit(1)
    pdf_path, out_path = Path(sys.argv[1]), Path(sys.argv[2])

    vessels, skipped = [], []
    with pdfplumber.open(pdf_path) as pdf:
        for page_no, page in enumerate(pdf.pages, start=1):
            for table in page.extract_tables():
                for row in table:
                    cells = [clean(c) for c in row]
                    if not cells or len(cells) != len(EXPECTED_HEADER):
                        continue
                    if cells[0] and "IMO" in cells[0].upper():
                        continue  # header row
                    name = cells[1]
                    if not name:
                        skipped.append({"page": page_no, "row": row})
                        continue
                    imo = clean(cells[0])
                    vessels.append(
                        {
                            "imo_number": imo if valid_imo(imo) else None,
                            "imo_raw": imo,
                            "vessel_name": name,
                            "ship_type": cells[2],
                            "gross_tons": to_int(cells[3]),
                            "deadweight_tons": to_int(cells[4]),
                            "build_location": cells[5],
                            "year_built": to_int(cells[6]),
                            "operator": cells[7],
                            "document_of_compliance_holder": cells[8],
                            "msp": to_bool(cells[9]),
                            "tsp": to_bool(cells[10]),
                            "visa": to_bool(cells[11]),
                            "vta": to_bool(cells[12]),
                            "msc_charter": to_bool(cells[13]),
                            "jones_act_eligible": to_bool(cells[14]),
                            "militarily_useful": to_bool(cells[15]),
                        }
                    )

    # Deduplicate within the PDF itself (IMO first, then name+operator).
    seen, unique = set(), []
    for v in vessels:
        key = v["imo_number"] or f"{(v['vessel_name'] or '').upper()}|{(v['operator'] or '').upper()}"
        if key in seen:
            skipped.append({"duplicate": key})
            continue
        seen.add(key)
        unique.append(v)

    out = {
        "source_file_name": pdf_path.name,
        "extracted_at": datetime.now(timezone.utc).isoformat(),
        "vessel_count": len(unique),
        "skipped_count": len(skipped),
        "vessels": unique,
    }
    out_path.write_text(json.dumps(out, indent=2) + "\n")
    invalid_imo = sum(1 for v in unique if v["imo_number"] is None)
    print(f"Extracted {len(unique)} vessels ({invalid_imo} without a valid IMO), skipped {len(skipped)} rows -> {out_path}")


if __name__ == "__main__":
    main()
