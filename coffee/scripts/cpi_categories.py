"""Rank CPI categories by price change since Dec 2019 and since Dec 1999.

CPI-U, US city average, not seasonally adjusted (CUUR0000 + item code), every
item code in the BLS item list (one file: download.bls.gov/pub/time.series/cu/cu.item).
BLS public API v2 (50 series and 20 years per call) with BLS_API_KEY from the
environment or the repo's .env. The key is never printed or written.

Run:  python cpi_categories.py [path-to-cached-cu.item]
Writes ../data/cpi-categories.csv. The Dec 2019 to Dec 2025 column is a
December-to-December check that takes out seasonality and the 2026 energy spike.
"""
import csv
import json
import os
import pathlib
import sys
import time
import urllib.request

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / "data" / "cpi-categories.csv"
UA = "research-bot/1.0"
ITEM_URL = "https://download.bls.gov/pub/time.series/cu/cu.item"
API = "https://api.bls.gov/publicAPI/v2/timeseries/data/"
CALLS = 0


def api_key():
    key = os.environ.get("BLS_API_KEY")
    if not key:
        env = HERE.parents[2] / ".env"
        if env.exists():
            for line in env.read_text().splitlines():
                if line.startswith("BLS_API_KEY="):
                    key = line.split("=", 1)[1].strip()
    if not key or key == "REPLACE_ME":
        raise SystemExit("No BLS_API_KEY; v1 limits would apply. Stopping.")
    return key


def items(path):
    if path:
        text = pathlib.Path(path).read_text()
    else:
        req = urllib.request.Request(ITEM_URL, headers={"User-Agent": UA})
        text = urllib.request.urlopen(req, timeout=60).read().decode()
    rows = list(csv.DictReader(text.splitlines(), delimiter="\t"))
    return [(r["item_code"].strip(), r["item_name"].strip(), r["display_level"].strip()) for r in rows]


def fetch(ids, start, end, key):
    global CALLS
    body = json.dumps({"seriesid": ids, "startyear": str(start), "endyear": str(end), "registrationkey": key}).encode()
    req = urllib.request.Request(API, data=body, headers={"Content-type": "application/json", "User-Agent": UA})
    CALLS += 1
    with urllib.request.urlopen(req, timeout=120) as r:
        res = json.load(r)
    if res.get("status") != "REQUEST_SUCCEEDED":
        raise SystemExit(f"BLS API refused: {res.get('status')} {res.get('message')}")  # stop, do not retry
    out = {}
    for s in res["Results"]["series"]:
        for d in s["data"]:
            if d["period"].startswith("M") and d["period"] != "M13" and d["value"] not in ("-", ""):
                out.setdefault(s["seriesID"], {})[(int(d["year"]), int(d["period"][1:]))] = float(d["value"])
    return out


def kind(code):
    if code.startswith("SS"):
        return "sub-item"
    if code.startswith("SE"):
        return "item"
    if code.startswith("SA0") or code.startswith("AA"):
        return "all-items or special aggregate"
    return "group aggregate"


def main():
    key = api_key()
    its = items(sys.argv[1] if len(sys.argv) > 1 else None)
    ids = ["CUUR0000" + c for c, _, _ in its]
    data = {}
    for i in range(0, len(ids), 50):
        chunk = ids[i:i + 50]
        for start, end in ((1999, 1999), (2019, 2026)):
            for sid, vals in fetch(chunk, start, end, key).items():
                data.setdefault(sid, {}).update(vals)
            time.sleep(1)
    all_items = data["CUUR0000SA0"]
    latest = max(all_items)
    rows = []
    for code, name, level in its:
        v = data.get("CUUR0000" + code, {})
        if not v:
            rows.append([code, name, level, kind(code), "", "", "", "", "", "", "", "", "", "no data 1999 or 2019-2026"])
            continue
        last = max(v)
        d99, d19, lv = v.get((1999, 12)), v.get((2019, 12)), v[last]
        # compare with all items over the same months, so a stale series is not flattered
        a_last = all_items.get(last)
        pct19 = 100 * (lv / d19 - 1) if d19 else None
        pct99 = 100 * (lv / d99 - 1) if d99 else None
        all19 = 100 * (a_last / all_items[(2019, 12)] - 1) if a_last else None
        all99 = 100 * (a_last / all_items[(1999, 12)] - 1) if a_last else None
        d25 = v.get((2025, 12))
        pct25 = 100 * (d25 / d19 - 1) if d19 and d25 else None
        note = "" if last == latest else f"latest is {last[0]}-{last[1]:02d}, not {latest[0]}-{latest[1]:02d}"
        f = lambda x: "" if x is None else f"{x:.1f}"
        rows.append([code, name, level, kind(code), f"{last[0]}-{last[1]:02d}",
                     "" if d99 is None else d99, "" if d19 is None else d19, lv,
                     f(pct19), f(None if pct19 is None or all19 is None else pct19 - all19),
                     f(pct99), f(None if pct99 is None or all99 is None else pct99 - all99), f(pct25), note])
    rows.sort(key=lambda r: -float(r[8]) if r[8] else 1e9)
    with OUT.open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["item_code", "item_name", "display_level", "kind", "latest_month", "dec_1999", "dec_2019", "latest",
                    "pct_since_dec_2019", "points_vs_all_items_2019", "pct_since_dec_1999", "points_vs_all_items_1999",
                    "pct_dec_2019_to_dec_2025", "note"])
        w.writerows(rows)
    have = sum(1 for r in rows if r[8])
    print(f"item codes: {len(its)}; with Dec 2019 and a latest value: {have}; with Dec 1999: {sum(1 for r in rows if r[10])}; "
          f"no data: {sum(1 for r in rows if not r[4])}; stale latest month: {sum(1 for r in rows if r[13].startswith('latest'))}")
    print(f"latest all-items month: {latest}; API calls: {CALLS}")


if __name__ == "__main__":
    main()
