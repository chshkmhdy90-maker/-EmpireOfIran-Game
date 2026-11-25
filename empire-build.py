import json
from pathlib import Path
from datetime import datetime

ROOT = Path(__file__).resolve().parent

checks = {
    "نقشه اصلی": "website/world/iran/index.html",
    "مرز ایران": "website/world/iran/data/iran-boundary.geojson",
    "مرز شهرستان‌ها": "website/world/iran/data/provinces/iran-shahrestan-adm2-test.geojson",
    "مرز استان‌ها": "website/world/iran/data/provinces/iran-provinces-geoboundaries.geojson",
    "جاده‌ها": "website/world/iran/scripts/map/roads.js",
    "مراکز شهرها": "website/world/iran/scripts/map/city-centers.js",
    "سرزمین ایران": "website/world/iran/scripts/map/iran-land.js",
    "مرز استان‌ها در نقشه": "website/world/iran/scripts/map/province-borders.js",
}

print("\n=== EMPIRE OF IRAN AUTO CHECK ===\n")
results = []

for name, relative in checks.items():
    path = ROOT / relative
    ok = path.is_file() and path.stat().st_size > 0
    results.append({"name": name, "status": "OK" if ok else "MISSING"})
    print(("✓ " if ok else "✗ ") + name)

data_dir = ROOT / "website/world/iran/data/provinces"

for name, filename in [
    ("شهرستان‌ها", "iran-shahrestan-adm2-test.geojson"),
    ("استان‌ها", "iran-provinces-geoboundaries.geojson"),
]:
    try:
        with (data_dir / filename).open(encoding="utf-8") as f:
            data = json.load(f)
        count = len(data["features"])
        print(f"تعداد {name}: {count}")
        results.append({"name": f"سلامت داده {name}", "status": "OK"})
    except Exception as error:
        print(f"خطا در {name}: {error}")
        results.append({"name": f"سلامت داده {name}", "status": "ERROR"})

report = {
    "created": datetime.now().isoformat(),
    "checks": results,
    "completed": sum(x["status"] == "OK" for x in results),
    "total": len(results)
}

(ROOT / "build-report.json").write_text(
    json.dumps(report, ensure_ascii=False, indent=2),
    encoding="utf-8"
)

print(f"\nنتیجه: {report['completed']} از {report['total']} بررسی موفق")
print("گزارش ذخیره شد: build-report.json")
