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

export async function addOfficialCities(scene) {
    const response = await fetch(
        "../iran/data/cities/iran-official-cities-mapped.geojson"
    );

    if (!response.ok) {
        throw new Error("فایل شهرهای ایران بارگذاری نشد");
    }

    const data = await response.json();
    const positions = [];

    for (const feature of data.features) {
        const [lon, lat] = feature.geometry.coordinates;
        const point = geoToWorld(lon, lat);
        positions.push(point.x, 0.08, point.z);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(positions, 3)
    );

    const material = new THREE.PointsMaterial({
        color: 0x00e5ff,
        size: 3,
        sizeAttenuation: true
    });

    const cities = new THREE.Points(geometry, material);
    cities.name = "IranOfficialCities";
    scene.add(cities);

    console.log("شهرهای رسمی اضافه‌شده:", data.features.length);
    return cities;
}
