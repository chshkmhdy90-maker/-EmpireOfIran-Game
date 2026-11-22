import json

base = "website/world/iran/data/"
old = json.load(open(base + "provinces/iran-provinces.geojson"))
new = json.load(open(base + "provinces/iran-provinces-geoboundaries.geojson"))
cities = json.load(open(base + "cities/iran-cities-candidates.geojson"))

def inside_ring(point, ring):
    x, y = point
    inside = False
    j = len(ring) - 1
    for i in range(len(ring)):
        x1, y1 = ring[i]
        x2, y2 = ring[j]
        if (y1 > y) != (y2 > y):
            if x < (x2-x1)*(y-y1)/(y2-y1)+x1:
                inside = not inside
        j = i
    return inside

def contains(geometry, point):
    if geometry["type"] == "Polygon":
        polygons = [geometry["coordinates"]]
    else:
        polygons = geometry["coordinates"]
    for polygon in polygons:
        if not inside_ring(point, polygon[0]):
            continue
        if not any(inside_ring(point, hole) for hole in polygon[1:]):
            return True
    return False

def find_provinces(features, point, name_key):
    return sorted({
        f["properties"].get(name_key)
        for f in features
        if contains(f["geometry"], point)
    })

differences = []
for f in cities["features"]:
    p = f["geometry"]["coordinates"]
    a = find_provinces(old["features"], p, "name:en")
    b = find_provinces(new["features"], p, "shapeName")
    if a != b:
        differences.append((f["properties"].get("name_ascii"), a, b))

print("تعداد مکان‌های بررسی‌شده:", len(cities["features"]))
print("تعداد اختلاف بین دو منبع:", len(differences))
for name, a, b in differences[:30]:
    print(name, "| فایل اصلی:", a, "| فایل جدید:", b)
