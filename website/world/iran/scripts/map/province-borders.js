import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import { geoToWorld } from "../coordinates.js";

const CENTER_LON = 53.3575;
const CENTER_LAT = 32.47;

export async function addProvinceBorders(scene) {
  const url = new URL("../../data/provinces/iran-provinces.geojson", import.meta.url);
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Province boundaries could not be loaded");
  }

  const data = await response.json();
  const group = new THREE.Group();

  const material = new THREE.LineBasicMaterial({
    color: 0xd6c49a,
    transparent: true,
    opacity: 0.9
  });

  let count = 0;

  for (const feature of data.features) {
    for (const polygon of feature.geometry.coordinates) {
      for (const ring of polygon) {
        const points = ring.map(([lon, lat]) => {
          const point = geoToWorld(
            lon,
            lat,
            CENTER_LON,
            CENTER_LAT
          );

          return new THREE.Vector3(point.x, 0.04, point.z);
        });

        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        group.add(new THREE.Line(geometry, material));
        count++;
      }
    }
  }

  group.name = "IranProvinceBorders";
  scene.add(group);

  console.log("مرز استان‌ها اضافه شد:", count, "حلقه");
  return group;
}
