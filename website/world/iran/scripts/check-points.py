import json

base = "website/world/iran/data/"
cities = json.load(open(base + "cities/iran-cities-candidates.geojson"))
boundary = json.load(open(base + "iran-boundary.geojson"))

def inside_ring(point, ring):
    x, y = point
    result = False
    j = len(ring) - 1
    for i in range(len(ring)):
        xi, yi = ring[i]
        xj, yj = ring[j]
        if (yi > y) != (yj > y):
            cross = (xj-xi)*(y-yi)/(yj-yi)+xi
            if x < cross:
                result = not result
        j = i
    return result

def inside_country(point):
    for feature in boundary["features"]:
        geom = feature["geometry"]
        polygons = geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]
        for polygon in polygons:
            if inside_ring(point, polygon[0]) and not any(inside_ring(point, hole) for hole in polygon[1:]):
                return True
    return False

bad = [f for f in cities["features"] if not inside_country(f["geometry"]["coordinates"])]
print("کل مکان‌ها:", len(cities["features"]))
print("داخل مرز ایران:", len(cities["features"]) - len(bad))
print("خارج از مرز:", len(bad))
for f in bad:
    print(f["properties"]["name"], f["geometry"]["coordinates"])
