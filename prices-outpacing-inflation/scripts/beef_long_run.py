"""Beef prices as far back as BLS publishes them.

CPI-U, US city average, not seasonally adjusted, from the BLS public API v2 in
20-year calls (BLS_API_KEY from the environment or the repo's .env; never printed
or written). Series: all items, beef and veal, the four beef cuts, pork, chicken,
and the average price of ground beef in dollars per pound.

Run:  python scripts/beef_long_run.py
Writes data/beef_long_run.csv (one row per series and month).
"""
import csv
import json
import time
import urllib.request

from cpi_categories import API, HERE, UA, api_key

OUT = HERE.parent / "data" / "beef_long_run.csv"
SERIES = [
    ("CUUR0000SA0", "All items"),
    ("CUUR0000SEFC", "Beef and veal"),
    ("CUUR0000SEFC01", "Uncooked ground beef"),
    ("CUUR0000SEFC02", "Uncooked beef roasts"),
    ("CUUR0000SEFC03", "Uncooked beef steaks"),
    ("CUUR0000SEFC04", "Uncooked other beef and veal"),
    ("CUUR0000SEFD", "Pork"),
    ("CUUR0000SEFF01", "Chicken"),
    ("APU0000703112", "Ground beef, 100%, per lb (average price, dollars)"),
]


def main():
    key = api_key()
    rows = []
    for start in range(1913, 2027, 20):
        body = json.dumps({"seriesid": [s for s, _ in SERIES], "startyear": str(start),
                           "endyear": str(min(start + 19, 2026)), "registrationkey": key}).encode()
        req = urllib.request.Request(API, data=body, headers={"Content-type": "application/json", "User-Agent": UA})
        with urllib.request.urlopen(req, timeout=120) as r:
            res = json.load(r)
        if res.get("status") != "REQUEST_SUCCEEDED":
            raise SystemExit(f"BLS API refused: {res.get('status')} {res.get('message')}")  # stop, do not retry
        for s in res["Results"]["series"]:
            for d in s["data"]:
                if d["period"].startswith("M") and d["period"] != "M13" and d["value"] not in ("-", ""):
                    rows.append((s["seriesID"], f"{d['year']}-{d['period'][1:]}", float(d["value"])))
        time.sleep(1)
    names = dict(SERIES)
    rows.sort()
    with OUT.open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["series_id", "series_name", "month", "value"])
        w.writerows((sid, names[sid], month, value) for sid, month, value in rows)
    for sid, name in SERIES:
        months = [m for s, m, _ in rows if s == sid]
        print(f"{sid:16} {name[:45]:45} {min(months)} to {max(months)}  {len(months)} months")


if __name__ == "__main__":
    main()
