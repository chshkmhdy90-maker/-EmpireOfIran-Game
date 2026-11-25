import json
from pathlib import Path

base = Path("website/world/iran/data/provinces")
with open(base / "iran-shahrestan-adm2-test.geojson", encoding="utf-8") as f:
    counties = json.load(f)
with open(base / "iran-provinces-geoboundaries.geojson", encoding="utf-8") as f:
    provinces = json.load(f)
print("تعداد شهرستان‌ها:", len(counties["features"]))
print("تعداد استان‌ها:", len(provinces["features"]))
print("فایل‌ها با موفقیت بارگذاری شدند.")
