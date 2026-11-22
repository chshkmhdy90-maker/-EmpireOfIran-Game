import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const CENTER_LON = 53.3575;
const CENTER_LAT = 32.47;
const EARTH_RADIUS = 6371.0088;
const MAP_SCALE = 0.01;

function geoToWorld(lon, lat) {
    const lat1 = CENTER_LAT * Math.PI / 180;
    const lat2 = lat * Math.PI / 180;
    const deltaLon = (lon - CENTER_LON) * Math.PI / 180;
    const deltaLat = (lat - CENTER_LAT) * Math.PI / 180;

    return {
        x: EARTH_RADIUS * deltaLon * Math.cos((lat1 + lat2) / 2) * MAP_SCALE,
        z: -EARTH_RADIUS * deltaLat * MAP_SCALE
    };
}

function getRoadWidth(properties) {
    const type = properties.highway || "residential";
    const lanes = Math.max(1, Math.min(8, Number(properties.lanes) || 2));

    const typeFactor = {
        motorway: 1.5,
        trunk: 1.4,
        primary: 1.3,
        secondary: 1.15,
        tertiary: 1,
        residential: 0.9,
        service: 0.7
    };

    // عرض بصری کمی بزرگ‌تر شده تا در مقیاس فعلی نقشه دیده شود.
    return lanes * 0.000035 * (typeFactor[type] || 1);
}

export async function addIranRoads(scene) {
    const response = await fetch(
        "../iran/data/roads/tiles/tehran-tile-01-lines.geojson"
    );

    if (!response.ok) {
        throw new Error("فایل جاده‌های تهران بارگذاری نشد");
    }

    const data = await response.json();
    const positions = [];
    const indices = [];

    function addLine(coordinates, width) {
        for (let i = 0; i < coordinates.length - 1; i++) {
            const a = geoToWorld(coordinates[i][0], coordinates[i][1]);
            const b = geoToWorld(coordinates[i + 1][0], coordinates[i + 1][1]);

            const dx = b.x - a.x;
            const dz = b.z - a.z;
            const length = Math.hypot(dx, dz);

            if (length < 0.000001) continue;

            const ox = -dz / length * width / 2;
            const oz = dx / length * width / 2;
            const start = positions.length / 3;

            positions.push(
                a.x + ox, 0.025, a.z + oz,
                a.x - ox, 0.025, a.z - oz,
                b.x + ox, 0.025, b.z + oz,
                b.x - ox, 0.025, b.z - oz
            );

            indices.push(
                start, start + 1, start + 2,
                start + 2, start + 1, start + 3
            );
        }
    }

    for (const feature of data.features) {
        const geometry = feature.geometry;
        if (!geometry) continue;

        const width = getRoadWidth(feature.properties || {});

        if (geometry.type === "LineString") {
            addLine(geometry.coordinates, width);
        } else if (geometry.type === "MultiLineString") {
            for (const line of geometry.coordinates) {
                addLine(line, width);
            }
        }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(positions, 3)
    );
    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    const material = new THREE.MeshStandardMaterial({
        color: 0x333333,
        roughness: 0.95,
        side: THREE.DoubleSide
    });

    const roads = new THREE.Mesh(geometry, material);
    roads.name = "IranRoadNetwork";
    scene.add(roads);

    console.log("مسیرهای جاده‌ای بارگذاری‌شده:", data.features.length);

    return roads;
}
