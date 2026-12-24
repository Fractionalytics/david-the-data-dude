"""Fetch US monthly imports of green coffee (HS 0901.11) by country from the Census API.

HS10 detail (the HS6 level has no weights), one call a year, 2018-2026, 3 at a time. Key CENSUS_DATA_API_KEY from .env, never printed.
Writes ../data/raw/coffee/census_imports_090111.csv.   Run:  python fetch_coffee_imports.py
"""
import csv
import json
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

from cpi_categories import HERE, UA

FIELDS = "CTY_CODE,CTY_NAME,CON_VAL_MO,CON_CIF_MO,CON_QY1_MO,CAL_DUT_MO,UNIT_QY1,I_COMMODITY_LDESC"
OUT = HERE.parent / "data/raw/coffee/census_imports_090111.csv"


def census_key():
    for line in (HERE.parents[2] / ".env").read_text().splitlines():
        if line.startswith("CENSUS_DATA_API_KEY="):
            return line.split("=", 1)[1].strip()
    raise SystemExit("No CENSUS_DATA_API_KEY")


def year(y):
    u = (f"https://api.census.gov/data/timeseries/intltrade/imports/hs?get={FIELDS}"
         f"&I_COMMODITY=090111*&COMM_LVL=HS10&time=from+{y}-01+to+{y}-12&key={census_key()}")
    try:
        with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": UA}), timeout=100) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        raise SystemExit(f"Census refused {y}: {e.code} {e.read()[:300]}")


def main():
    with ThreadPoolExecutor(3) as ex:
        got = list(ex.map(year, range(2018, 2027)))
    with OUT.open("w", newline="", encoding="utf-8") as fh:
        csv.writer(fh).writerows([got[0][0]] + [r for j in got for r in j[1:]])
    print([len(j) - 1 for j in got])


if __name__ == "__main__":
    main()
