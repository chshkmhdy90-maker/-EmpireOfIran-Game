import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const EARTH_RADIUS = 6371.0088;
const MAP_SCALE = 0.01;
const CENTER_LON = 53.3575;
const CENTER_LAT = 32.47;

function geoToWorld(lon, lat) {
    const x = EARTH_RADIUS * (lon - CENTER_LON) *
        Math.PI / 180 * Math.cos(CENTER_LAT * Math.PI / 180);
    const z = EARTH_RADIUS * (lat - CENTER_LAT) * Math.PI / 180;

    return new THREE.Vector3(
        x * MAP_SCALE,
        0.08,
        -z * MAP_SCALE
    );
}

export async function addCityWorld(scene) {
    const response = await fetch(
        "../iran/data/cities/iran-official-cities-mapped.geojson"
    );

    if (!response.ok) {
        throw new Error("دریافت اطلاعات شهرها ناموفق بود");
    }

    const data = await response.json();
    const group = new THREE.Group();
    group.name = "IranOfficialCityWorld";

    const geometry = new THREE.BufferGeometry();
    const positions = [];

    for (const feature of data.features) {
        const [lon, lat] = feature.geometry.coordinates;
        const position = geoToWorld(lon, lat);
        positions.push(position.x, position.y, position.z);
    }

    geometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(positions, 3)
    );

    const material = new THREE.PointsMaterial({
        color: 0x35c9ff,
        size: 0.16,
        sizeAttenuation: true
    });

    const cities = new THREE.Points(geometry, material);
    cities.name = "IranCityLocations";

    group.add(cities);
    scene.add(group);

    console.log("Iran city locations loaded:", data.features.length);

    return group;
}
