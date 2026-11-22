import json
import unicodedata

base = "website/world/iran/data/"

provinces = json.load(open(base + "provinces/iran-provinces.geojson"))
cities = json.load(open(base + "cities/iran-cities-candidates.geojson"))

def norm(s):
    return unicodedata.normalize("NFKC", s or "").replace(" Province", "").strip().casefold()

def inside_ring(point, ring):
    x, y = point
    inside = False
    for i in range(len(ring)):
        x1, y1 = ring[i]
        x2, y2 = ring[(i + 1) % len(ring)]
        if (y1 > y) != (y2 > y):
            cross = (x2-x1)*(y-y1)/(y2-y1)+x1
            if x < cross:
                inside = not inside
    return inside

def inside_polygon(point, polygon):
    return inside_ring(point, polygon[0]) and not any(inside_ring(point, h) for h in polygon[1:])

def inside_geometry(point, geometry):
    polygons = geometry["coordinates"]
    if geometry["type"] == "Polygon":
        return inside_polygon(point, polygons)
    return any(inside_polygon(point, p) for p in polygons)

province_map = {
    norm(f["properties"].get("name:en", f["properties"].get("name"))): f
    for f in provinces["features"]
}

wrong = []
missing = []

for city in cities["features"]:
    p = city["properties"]
    province = province_map.get(norm(p.get("province_name")))
    if province is None:
        missing.append(p.get("name"))
        continue
    if not inside_geometry(tuple(city["geometry"]["coordinates"]), province["geometry"]):
        wrong.append((p.get("name"), p.get("province_name")))

print("کل مکان‌ها:", len(cities["features"]))
print("استان‌های نامشخص:", len(missing))
print("مکان‌های خارج از مرز استان ثبت‌شده:", len(wrong))
print("نمونه موارد نیازمند بررسی:", wrong[:15])
