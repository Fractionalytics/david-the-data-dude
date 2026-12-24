"""Write video/src/data.json for the coffee Reel's cards: chart series and pre-projected map outlines. No network.
Series: data/coffee_value_chain.csv (percent change since Dec 2019), Census duty per roasted pound (cents),
USDA world ending stocks in weeks of use. Maps: same sources and extents as chart_coffee_maps.py.
Run:  python export_video_data.py
"""
import json

import geopandas as gpd
import pandas as pd
from shapely.geometry import Point, box

from chart_coffee import stock, t, use
from chart_coffee_build import d
from chart_coffee_maps import ASIA, BRAZIL, COLOMBIA, FOUR, S, SA, W, region
from cpi_categories import HERE

yr = lambda k: round(k.year + (k.month - 0.5) / 12, 4)
out = {c: [[yr(k), round(v, 2)] for k, v in d[c].dropna().items()] for c in ("shelf", "all_items", "factory", "beans")}
out["tariffPoints"] = [[yr(k), round(d.beans[k], 2), round(v, 2)] for k, v in d.tariff_points.dropna().items() if v > 0.5]
duty = 100 * t.duty["2025-01":"2026-10"]
out["tariffCents"] = [[k.strftime("%Y-%m"), round(v, 1)] for k, v in duty.items()]
out["tariffAvg"] = round(duty["2025-05":"2025-11"].mean(), 1)
s = pd.DataFrame({"ending_stocks_million_bags": stock.round(1), "consumption_million_bags": use.round(1), "weeks_of_use": (stock / use * 52).round(1)}).loc[2019:2026]
s.index = [f"{y}/{(y + 1) % 100}" for y in s.index]  # the cards label a crop year by its second half
s.to_csv(HERE.parent / "data/coffee_stockpiles.csv", index_label="crop_year")
out["weeks"] = [[int(y) + 1, round(v, 1)] for y, v in (stock / use * 52)[list(range(2019, 2027))].items()]


def paths(g, x0, y1, k):
    """SVG path string for a geometry, in pixels, dropping specks."""
    polys = [p for p in getattr(g, "geoms", [g]) if p.geom_type == "Polygon" and p.area * k * k > 3]
    return "".join("M" + "L".join(f"{(x - x0) * k:.1f},{(y1 - y) * k:.1f}" for x, y in p.exterior.coords) + "Z" for p in polys)


def make(crs, ext, wd, ht, lit, regions=(), labels=(), wide=False):
    """Fit lon/lat extent `ext` inside wd x ht pixels, centered; draw land out to the box edges."""
    x0, y0, x1, y1 = gpd.GeoSeries([box(*ext).segmentize(1)], crs=4326).to_crs(crs).total_bounds
    k = min(wd / (x1 - x0), ht / (y1 - y0))
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    x0, x1, y0, y1 = cx - wd / k / 2, cx + wd / k / 2, cy - ht / k / 2, cy + ht / k / 2
    pad = box(-159, -58, 179, 84) if "robin" in crs else box(ext[0] - 25, max(ext[1] - 25, -85), ext[2] + 25, ext[3] + 25)
    view = box(x0, y0, x1, y1).buffer((x1 - x0) if wide else 0)  # wide: keep land outside the frame, for zooming
    fine = 0.1 if wide else 0.5
    m = gpd.clip(W, pad).to_crs(crs)
    m["geometry"] = m.geometry.make_valid().intersection(view).simplify(fine / k)
    m = m[~m.is_empty]
    rs = [g for r in regions for g in r.to_crs(crs).intersection(view).simplify(fine / k)]
    pt = lambda x, y: gpd.GeoSeries([Point(x, y)], crs=4326).to_crs(crs).iloc[0]
    return {"w": wd, "h": ht, "land": [paths(g, x0, y1, k) for n, g in zip(m.ADMIN, m.geometry) if n not in lit],
            "lit": {n: paths(g, x0, y1, k) for n, g in zip(m.ADMIN, m.geometry) if n in lit},
            "regions": [paths(g, x0, y1, k) for g in rs],
            "labels": [[s, round((pt(x, y).x - x0) * k, 1), round((y1 - pt(x, y).y) * k, 1)] for s, x, y in labels]}


br, co = region(BRAZIL, "Brazil"), region(COLOMBIA, "Colombia")
H = 540
out["maps"] = {
    "world": make("+proj=robin +lon_0=20", (-118, -42, 150, 45), 840, 660, FOUR),
    # Regions: Brazil's three states first, then Colombia's seven departments.
    "south": make(SA, (-76, -34, -33, 8), 840, H, {"Brazil", "Colombia"}, [br, co], [("Brazil", -53, -7), ("Colombia", -71, 4), ("center", -73, 4.3)], wide=True),
    "asia": make(ASIA, (94, -11, 128, 24), 840, H, {"Vietnam", "Indonesia"}, [], [("Vietnam", 114.6, 15), ("Indonesia", 97.6, -8.6)]),
}
p = HERE.parent / "video/src/data.json"
p.write_text(json.dumps(out, separators=(",", ":")), encoding="utf-8")
print(p.stat().st_size, {c: out[c][-1] for c in ("shelf", "all_items", "factory", "beans")}, out["tariffAvg"], out["tariffCents"], out["weeks"])
