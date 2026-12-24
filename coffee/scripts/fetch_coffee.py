"""Fetch coffee prices along the chain into ../data/raw/coffee/.

BLS API v2 (BLS_API_KEY from the environment or .env, never printed), 1990-2026:
  APU0000717311  ground roast coffee, average price, $/lb
  CUUR0000SEFP01 coffee CPI; CUUR0000SA0 all-items CPI
FRED single files: PCOFFOTMUSDM, IMF global price of "other mild" arabica, US cents/lb, monthly.

Run:  python fetch_coffee.py
"""
import csv
import json
import urllib.request

from cpi_categories import API, HERE, UA, api_key

RAW = HERE.parent / "data" / "raw" / "coffee"
BLS = ["APU0000717311", "CUUR0000SEFP01", "CUUR0000SA0"]
FRED = ["PCOFFOTMUSDM"]


def main():
    rows = []
    for a, b in [(1990, 2008), (2009, 2026)]:  # API limit: 20 years a call
        body = json.dumps({"seriesid": BLS, "startyear": str(a), "endyear": str(b),
                           "registrationkey": api_key()}).encode()
        req = urllib.request.Request(API, data=body, headers={"Content-type": "application/json", "User-Agent": UA})
        with urllib.request.urlopen(req, timeout=60) as r:
            res = json.load(r)
        if res.get("status") != "REQUEST_SUCCEEDED":
            raise SystemExit(f"BLS API refused: {res.get('status')} {res.get('message')}")
        for s in res["Results"]["series"]:
            for d in s["data"]:
                if d["period"].startswith("M") and d["period"] != "M13":
                    rows.append((s["seriesID"], f"{d['year']}-{d['period'][1:]}", d["value"]))
    with (RAW / "bls_coffee.csv").open("w", newline="") as fh:
        csv.writer(fh).writerows([("series", "month", "value")] + sorted(rows))
    for s in BLS:
        v = sorted(m for i, m, x in rows if i == s and x not in ("-", ""))
        print(s, len(v), v[:1], v[-1:])
    for s in FRED:
        req = urllib.request.Request(f"https://fred.stlouisfed.org/graph/fredgraph.csv?id={s}", headers={"User-Agent": UA})
        with urllib.request.urlopen(req, timeout=60) as r:
            text = r.read().decode()
        (RAW / f"fred_{s}.csv").write_text(text)
        ls = text.strip().splitlines()
        print(s, len(ls) - 1, ls[1], ls[-1])


if __name__ == "__main__":
    main()
