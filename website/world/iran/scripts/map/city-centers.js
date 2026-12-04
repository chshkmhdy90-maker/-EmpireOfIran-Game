import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import { geoToWorld } from "../coordinates.js";

const CENTER_LON = 53.3575;
const CENTER_LAT = 32.47;

export async function addIranCityCenters(scene) {
  const url = new URL("../../data/cities/iran-official-cities-mapped.geojson", import.meta.url);
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Iran city centers data could not be loaded");
  }

  const data = await response.json();
  const positions = [];

  for (const feature of data.features) {
    const [longitude, latitude] = feature.geometry.coordinates;
    const point = geoToWorld(longitude, latitude, CENTER_LON, CENTER_LAT);
    positions.push(point.x, 0.5, point.z);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  );

  const material = new THREE.PointsMaterial({
    color: 0xffc107,
    size: 0.10,
    sizeAttenuation: true
  });

  const cityPoints = new THREE.Points(geometry, material);
  cityPoints.name = "IranCityCenters";

  // نگهداری مشخصات هر شهر برای انتخاب شهر روی نقشه
  cityPoints.userData.cityFeatures = data.features.map((feature, index) => {
    const [longitude, latitude] = feature.geometry.coordinates;
    return {
      index,
      id: feature.properties.id,
      name: feature.properties.name,
      province: feature.properties.province,
      longitude,
      latitude
    };
  });

  scene.add(cityPoints);

  console.log("مراکز شهرهای رسمی اضافه‌شده:", data.features.length);
  return cityPoints;
}
