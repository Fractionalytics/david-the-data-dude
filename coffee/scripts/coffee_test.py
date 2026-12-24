"""Run the three tests fixed in ../docs/coffee-test-rules.md (committed first, bb7ce38).

Reads ../data/raw/coffee/. Writes ../data/coffee_monthly.csv, ../data/coffee_episodes.csv
and ../data/coffee_backtest.csv.   Run:  python coffee_test.py
"""
import csv

import numpy as np

from cpi_categories import HERE

D = HERE.parent / "data"
GREEN = 1.19  # lb green coffee per lb roasted (ICO)
LAGS = 12
months = [f"{y}-{m:02d}" for y in range(1992, 2027) for m in range(1, 13) if (y, m) <= (2026, 11)]
IX = {m: i for i, m in enumerate(months)}


def load():
    s = {}
    for r in csv.DictReader(open(D / "raw/coffee/bls_coffee.csv")):
        if r["value"] not in ("-", "") and r["month"] in IX:
            s.setdefault(r["series"], {})[r["month"]] = float(r["value"])
    beans = {}
    for r in csv.reader(open(D / "raw/coffee/fred_PCOFFOTMUSDM.csv")):
        if r[0][:7] in IX:
            beans[r[0][:7]] = float(r[1])
    b = np.array([beans[m] for m in months]) / 100
    interp = lambda d: np.interp(range(len(months)), [IX[m] for m in months if m in d], [d[m] for m in months if m in d])
    cpi, allitems = interp(s["CUUR0000SEFP01"]), interp(s["CUUR0000SA0"])
    apu, shelf, filled = s["APU0000717311"], [], []
    for i, m in enumerate(months):
        filled.append(m not in apu)
        shelf.append(apu[m] if m in apu else shelf[-1] * cpi[i] / cpi[i - 1])
    return b, np.array(shelf), np.array(filled), allitems


def episodes(b, shelf):
    out = []
    for p in range(24, len(b)):
        w = b[max(0, p - 12):p + 13]
        if p + 12 < len(b) and months[p] < "2024" and b[p] == w.max() and b[p] >= 1.5 * b[p - 24:p].min():
            out.append(p)
    j = IX["2024-01"]
    out.append(j + int(b[j:].argmax()))
    rows = []
    for p in out:
        low = p - 24 + int(b[p - 24:p].argmin())
        end = min(p + 19, len(b))
        top = p + int(shelf[p:end].argmax())
        rows.append(dict(p=p, low=low, top=top, run=shelf[top] - shelf[low]))
    return rows


def giveback(e, shelf, n):
    i = e["p"] + n
    return (shelf[e["top"]] - shelf[i]) / e["run"] if i < len(shelf) else float("nan")


def design(b):
    db = np.diff(b * GREEN)  # db[i] = change into month i+1
    X = np.full((len(b), 2 * (LAGS + 1) + 1), np.nan)
    for t in range(LAGS + 1, len(b)):
        lag = db[t - 1 - np.arange(LAGS + 1)]
        X[t] = np.r_[1, np.maximum(lag, 0), np.minimum(lag, 0)]
    return X


def fit(X, dy, rows):
    return np.linalg.lstsq(X[rows], dy[rows], rcond=None)[0]


def cum(beta, n):
    return beta[1:2 + n].sum(), beta[2 + LAGS:3 + LAGS + n].sum()


def main():
    b, shelf, filled, allitems = load()
    real = allitems[-1] / allitems
    with (D / "coffee_monthly.csv").open("w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["month", "beans_usd_lb_green", "bean_cost_per_lb_roasted", "shelf_usd_lb", "shelf_filled", "all_items_cpi"])
        w.writerows([m, f"{b[i]:.4f}", f"{b[i]*GREEN:.4f}", f"{shelf[i]:.3f}", int(filled[i]), f"{allitems[i]:.3f}"] for i, m in enumerate(months))

    print("TEST 1")
    out = []
    for name, bb, ss in [("nominal", b, shelf), ("real Nov 2026 $", b * real, shelf * real)]:
        eps = episodes(b, shelf) if name == "nominal" else [dict(e, top=(t := e["p"] + int(ss[e["p"]:e["p"] + 19].argmax())), run=ss[t] - ss[e["low"]]) for e in eps]
        N = len(b) - 1 - eps[-1]["p"]
        print(name, "N =", N)
        for e in eps:
            p, l, t = e["p"], e["low"], e["top"]
            i = min(p + N, len(b) - 1)
            r = [name, months[l], months[p], f"{bb[l]:.2f}", f"{bb[p]:.2f}", f"{bb[i]:.2f}", f"{(bb[p]-bb[i])/(bb[p]-bb[l]):.0%}", months[t], t - p,
                 f"{ss[l]:.2f}", f"{ss[t]:.2f}", f"{ss[i]:.2f}"] + [f"{giveback(e, ss, n):.0%}" for n in (N, 12, 18, 24, 36)]
            out.append(r); print(r)
    with (D / "coffee_episodes.csv").open("w", newline="") as fh:
        csv.writer(fh).writerows([["dollars", "bean_low", "bean_peak", "bean_at_low", "bean_at_peak", "bean_at_N", "bean_giveback_at_N", "shelf_peak", "months_shelf_after_bean",
                                   "shelf_at_low", "shelf_at_peak", "shelf_at_N", "giveback_N", "giveback_12", "giveback_18", "giveback_24", "giveback_36"]] + out)

    print("TEST 2")
    X = design(b); dy = np.r_[np.nan, np.diff(shelf)]
    rows = np.arange(LAGS + 1, IX["2023-12"] + 1)
    beta = fit(X, dy, rows)
    for n in (3, 6, 12):
        print(f"cumulative pass-through at {n} months: up {cum(beta, n)[0]:.2f}  down {cum(beta, n)[1]:.2f}")
    rng = np.random.default_rng(1); k = len(rows) // 12 + 1; diffs = []
    for _ in range(2000):
        s = rng.integers(0, len(rows) - 11, k)
        u, d = cum(fit(X, dy, np.concatenate([rows[a:a + 12] for a in s])[:len(rows)]), 6)
        diffs.append(u - d)
    print("up minus down at 6 months:", round(np.subtract(*cum(beta, 6)), 2), "90% interval", np.percentile(diffs, [5, 95]).round(2))

    print("TEST 3")
    H = len(b) - 1 - IX["2023-12"]
    res = []
    for y in range(2002, 2024):
        s = IX[f"{y}-12"]
        if y < 2023 and s + H > IX["2023-12"]:
            continue
        pred = shelf[s] + (X[s + 1:s + H + 1] @ fit(X, dy, np.arange(LAGS + 1, s + 1))).cumsum()
        res.append([months[s], months[s + H], f"{shelf[s]:.2f}", f"{pred[-1]:.2f}", f"{shelf[s+H]:.2f}", f"{shelf[s+H]-pred[-1]:+.2f}"])
        print(res[-1])
    with (D / "coffee_backtest.csv").open("w", newline="") as fh:
        csv.writer(fh).writerows([["from", "to", "start_price", "predicted", "actual", "miss"]] + res)
    print("last 26 months:")
    for i in range(len(b) - 26, len(b)):
        print(months[i], f"beans {b[i]:.2f} shelf {shelf[i]:.2f}{'*' if filled[i] else ''}")


if __name__ == "__main__":
    main()
