#!/usr/bin/env python3
"""Validate the bundled ALJAME_QURAN JavaScript payload without external packages."""
from __future__ import annotations
import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "assets/js/data/quran-data.js"
PAGES = ROOT / "assets/js/data/mushaf-pages.js"
EXPECTED_SURAH_COUNTS = [
7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,
112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,
89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,
12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,
19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6
]

def main() -> int:
    raw = DATA.read_text(encoding="utf-8")
    prefix = "window.ALJAME_QURAN="
    if not raw.startswith(prefix) or not raw.rstrip().endswith(";"):
        raise SystemExit("FAIL: unexpected JavaScript wrapper")
    payload = json.loads(raw[len(prefix):].rstrip()[:-1])
    surahs = payload.get("surahs", [])
    ayahs = payload.get("ayahs", [])
    refs = [(int(x[1]), int(x[2])) for x in ayahs]
    errors = []
    if len(surahs) != 114: errors.append(f"surahs={len(surahs)}")
    if len(ayahs) != 6236: errors.append(f"ayahs={len(ayahs)}")
    if len(set(refs)) != len(refs): errors.append("duplicate references")
    if any(not str(x[3]).strip() for x in ayahs): errors.append("empty Quran text")
    if any(not str(x[4]).strip() for x in ayahs): errors.append("empty search text")
    for s, expected in enumerate(EXPECTED_SURAH_COUNTS, 1):
        got = sum(1 for ref in refs if ref[0] == s)
        if got != expected: errors.append(f"surah {s}: {got} != {expected}")
    if refs and (refs[0] != (1,1) or refs[-1] != (114,6)):
        errors.append("first/last reference mismatch")
    page_raw = PAGES.read_text(encoding="utf-8")
    page_prefix = "window.ALJAME_MUSHAF_PAGES="
    if not page_raw.startswith(page_prefix) or not page_raw.rstrip().endswith(";"):
        errors.append("unexpected Mushaf page wrapper")
        page_ranges = []
    else:
        page_payload = json.loads(page_raw[len(page_prefix):].rstrip()[:-1])
        page_ranges = page_payload.get("ranges", [])
        if len(page_ranges) != 604:
            errors.append(f"mushaf pages={len(page_ranges)}")
        expected_start = 1
        for i, pair in enumerate(page_ranges, 1):
            if not isinstance(pair, list) or len(pair) != 2:
                errors.append(f"page {i}: invalid range")
                continue
            start, end = map(int, pair)
            if start != expected_start:
                errors.append(f"page {i}: starts {start}, expected {expected_start}")
            if end < start:
                errors.append(f"page {i}: reversed range")
            expected_start = end + 1
        if page_ranges and page_ranges[-1][1] != 6236:
            errors.append(f"mushaf ends at {page_ranges[-1][1]}")
    print("File:", DATA)
    print("File SHA-256:", hashlib.sha256(DATA.read_bytes()).hexdigest())
    print("Source payload SHA-256:", payload.get("meta", {}).get("sha256"))
    print("Surahs:", len(surahs))
    print("Ayahs:", len(ayahs))
    print("Unique references:", len(set(refs)))
    print("Mushaf pages:", len(page_ranges))
    if errors:
        print("FAIL")
        for error in errors: print(" -", error)
        return 1
    print("PASS: bundled Quran structure and 604-page map are internally consistent")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
