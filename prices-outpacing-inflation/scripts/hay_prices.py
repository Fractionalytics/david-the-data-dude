"""Monthly hay price indexes since 2017, for the beef Reel's feed-cost chart.

BLS Producer Price Index, commodity data, not seasonally adjusted (index base as BLS publishes it).
These are indexes of the price farmers receive for hay, not dollars per ton.
One BLS API v2 call with BLS_API_KEY from the environment or the repo's .env.
The key is never printed or written.

Run:  python hay_prices.py
Writes ../data/hay_prices.csv (one row per series and month) and prints each
series' peak month and its change since December 2019.
"""
import csv
import json
import urllib.request

from cpi_categories import API, HERE, UA, api_key

OUT = HERE.parent / "data" / "hay_prices.csv"
SERIES = [
    ("WPU0181", "Hay and hayseeds"),
    ("WPU01810101", "Alfalfa hay"),
    ("WPU01810102", "All other hay"),
]


def main():
    body = json.dumps({"seriesid": [c for c, _ in SERIES], "startyear": "2017",
                       "endyear": "2026", "registrationkey": api_key()}).encode()
    req = urllib.request.Request(API, data=body, headers={"Content-type": "application/json", "User-Agent": UA})
    with urllib.request.urlopen(req, timeout=120) as r:
        res = json.load(r)
    if res.get("status") != "REQUEST_SUCCEEDED":
        raise SystemExit(f"BLS API refused: {res.get('status')} {res.get('message')}")  # stop, do not retry
    names = dict(SERIES)
    rows = []
    for s in res["Results"]["series"]:
        for d in s["data"]:
            if d["period"].startswith("M") and d["period"] != "M13" and d["value"] not in ("-", ""):
                note = "; ".join(f["text"] for f in d.get("footnotes", []) if f.get("text"))
                rows.append((s["seriesID"], names[s["seriesID"]], f"{d['year']}-{d['period'][1:]}", float(d["value"]), note))
    rows.sort()
    with OUT.open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["series_id", "series_name", "month", "index", "footnote"])
        w.writerows(rows)
    for code, name in SERIES:
        v = {m: x for c, _, m, x, _ in rows if c == code}
        peak = max(v, key=v.get)
        last = max(v)
        print(f"{name:18s} months {len(v)}  Dec 2019 {v['2019-12']:.1f}  peak {peak} {v[peak]:.1f} "
              f"({100 * (v[peak] / v['2019-12'] - 1):+.0f}%)  latest {last} {v[last]:.1f} ({100 * (v[last] / v['2019-12'] - 1):+.0f}%)")


if __name__ == "__main__":
    main()
