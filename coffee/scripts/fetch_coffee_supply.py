"""Fetch USDA's coffee supply table (Production, Supply and Distribution, one zipped CSV) into ../data/raw/coffee/.
Keeps nonzero rows of the attributes used. Units: 1,000 bags of 60 kg, green equivalent. Marketing years.   Run:  python fetch_coffee_supply.py
"""
import io
import urllib.request
import zipfile

import pandas as pd

from cpi_categories import HERE, UA

KEEP = ["Production", "Arabica Production", "Robusta Production", "Ending Stocks", "Domestic Consumption"]
U = "https://apps.fas.usda.gov/psdonline/downloads/psd_coffee_csv.zip"
with urllib.request.urlopen(urllib.request.Request(U, headers={"User-Agent": UA}), timeout=100) as r:
    z = zipfile.ZipFile(io.BytesIO(r.read()))
n = [x for x in z.namelist() if x.endswith(".csv")][0]
d = pd.read_csv(z.open(n))
d = d[(d.Value != 0) & d.Attribute_Description.isin(KEEP)][["Country_Name", "Market_Year", "Attribute_Description", "Value"]]
d.to_csv(HERE.parent / "data/raw/coffee/usda_psd_coffee.csv", index=False)
print(n, len(d), d.Market_Year.min(), d.Market_Year.max())
