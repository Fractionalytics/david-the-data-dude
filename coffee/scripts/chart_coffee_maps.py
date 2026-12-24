"""Draft maps for cards 16-23 of Script v2 (static mockups). No network.
Outlines: Natural Earth 1:50m countries (public domain), in data/raw/naturalearth/.
State borders: Natural Earth 1:10m states and provinces v5.1.1 (public domain), downloaded 2026-12-22 from
naturalearthdata.com; Brazil and Colombia only, simplified to 0.01 degree, in data/raw/naturalearth/.
Highlighted states are whole states, not the farmland inside them:
- Brazil, arabica, 2026 crop (Conab, 3rd survey, Sept 2026, PDF p. 41, Tabela 2, thousand 60-kg bags): Minas Gerais
  34,962.7 (72.5%), Sao Paulo 6,192.0 (12.8%), Espirito Santo 4,376.0 (9.1%) of 48,213.0; together 94.4%.
- Colombia, all coffee (Coffee Growers Federation via StoneX, 26 Nov 2025): Huila 19.65%, Antioquia 14.20,
  Tolima 12.46, Cauca 10.43, Caldas 7.57, Risaralda 4.86, Quindio 2.06; together 71.2%.
Run:  python chart_coffee_maps.py
"""
import warnings

import geopandas as gpd
import matplotlib.pyplot as plt
from shapely.geometry import Point, box

from chart_coffee import INK, OUT
from cpi_categories import HERE

warnings.filterwarnings("ignore")
LAND, EDGE, SEA, LIT, REGION = "#dcdcdc", "#ffffff", "#ffffff", "#9cc5f2", "#1259a8"
W = gpd.read_file(HERE.parent / "data/raw/naturalearth/ne_50m_admin_0_countries.geojson")[["ADMIN", "geometry"]]
W = W[W.ADMIN != "Antarctica"]
S = gpd.read_file(HERE.parent / "data/raw/naturalearth/ne_10m_admin_1_brazil_colombia.geojson")
BRAZIL = ["Minas Gerais", "São Paulo", "Espírito Santo"]
COLOMBIA = ["Huila", "Antioquia", "Tolima", "Cauca", "Caldas", "Risaralda", "Quindío"]
SA, ASIA = "+proj=laea +lat_0=-15 +lon_0=-60", "+proj=merc +lat_ts=5"


def region(names, country):
    g = S[(S.admin == country) & S.name.isin(names)]
    assert len(g) == len(names), set(names) - set(g.name)
    return g.geometry


def draw(a, crs, ext, lit, regions=(), labels=()):
    m = gpd.clip(W, box(-159, -60, 179, 84)).to_crs(crs) if "robin" in crs else gpd.clip(W, box(ext[0] - 25, max(ext[1] - 25, -85), ext[2] + 25, min(ext[3] + 25, 85))).to_crs(crs)
    x0, y0, x1, y1 = gpd.GeoSeries([box(*ext).segmentize(1)], crs=4326).to_crs(crs).total_bounds
    m.plot(ax=a, color=[LIT if n in lit else LAND for n in m.ADMIN], edgecolor=EDGE, lw=0.8)
    for r in regions:
        r.to_crs(crs).plot(ax=a, color=REGION, edgecolor=LIT, lw=0.8)
    for s, x, y, size in labels:
        p = gpd.GeoSeries([Point(x, y)], crs=4326).to_crs(crs).iloc[0]
        a.text(p.x, p.y, s, ha="center", va="center", color=INK, fontsize=size, fontweight="bold")
    a.set_axis_off()
    a.set_aspect("equal")
    a.set_xlim(x0, x1)
    a.set_ylim(y0, y1)


def save(fig, name, head=""):
    if head:
        fig.text(0.04, 0.955, head, color=INK, fontsize=24, fontweight="bold", va="center")
    fig.savefig(OUT / name, dpi=150, facecolor=SEA)
    plt.close(fig)


def one(name, head, *args, rect=(0.02, 0.02, 0.96, 0.87)):
    fig = plt.figure(figsize=(8.4, 9.1))
    draw(fig.add_axes(rect), *args)
    save(fig, name, head)


br, co = region(BRAZIL, "Brazil"), region(COLOMBIA, "Colombia")
SAX, ASX = (-80, -34, -32, 15), (94, -12, 128, 25)
BL, CL = ("Brazil", -53, -8, 22), ("Colombia", -73.5, 14.2, 22)
AL = (("Vietnam", 113.6, 14.5, 22), ("Indonesia", 104.5, -9.6, 22))
FOUR = {"Brazil", "Colombia", "Vietnam", "Indonesia"}

if __name__ == "__main__":
    one("coffee_map_16_world.png", "", "+proj=robin +lon_0=20", (-118, -50, 150, 62), FOUR)
    one("coffee_map_17_brazil.png", "South America", SA, SAX, {"Brazil"}, [br], [BL])
    one("coffee_map_20_colombia.png", "South America", SA, SAX, {"Brazil", "Colombia"}, [br, co], [BL, CL])
    one("coffee_map_21_asia.png", "Asia", ASIA, ASX, {"Vietnam", "Indonesia"}, [], AL)
    fig = plt.figure(figsize=(8.4, 9.1))
    draw(fig.add_axes((0.0, 0.12, 0.48, 0.76)), SA, SAX, {"Brazil", "Colombia"}, [br, co], [(BL[0], BL[1], BL[2], 14), (CL[0], -73, 14.6, 13)])
    draw(fig.add_axes((0.5, 0.12, 0.5, 0.76)), ASIA, ASX, {"Vietnam", "Indonesia"}, [], [("Vietnam", 115, 15.5, 13), ("Indonesia", 103.5, -9.8, 13)])
    save(fig, "coffee_map_22_both.png", "South America, Asia")
