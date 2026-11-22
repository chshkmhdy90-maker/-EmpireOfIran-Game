import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import { geoToWorld } from "../coordinates.js";

const CENTER_LON = 53.3575;
const CENTER_LAT = 32.47;

export async function addIranLand(scene) {
  const url = new URL("../../data/iran-boundary.geojson", import.meta.url);
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Iran boundary could not be loaded");
  }

  const data = await response.json();
  const group = new THREE.Group();
  for (const polygon of data.features[0].geometry.coordinates) {
    const rings = polygon;

    const shape = new THREE.Shape();

    rings[0].forEach(([lon, lat], index) => {
      const point = geoToWorld(
        lon, lat, CENTER_LON, CENTER_LAT
      );

      if (index === 0) {
        shape.moveTo(point.x, point.z);
      } else {
        shape.lineTo(point.x, point.z);
      }
    });

    shape.closePath();
    for (let i = 1; i < rings.length; i++) {
      const hole = new THREE.Path();

      rings[i].forEach(([lon, lat], index) => {
        const point = geoToWorld(
          lon, lat, CENTER_LON, CENTER_LAT
        );

        if (index === 0) {
          hole.moveTo(point.x, point.z);
        } else {
          hole.lineTo(point.x, point.z);
        }
      });

      hole.closePath();
      shape.holes.push(hole);
    }

    const geometry = new THREE.ShapeGeometry(shape);
    geometry.rotateX(Math.PI / 2);

    const material = new THREE.MeshBasicMaterial({
      color: 0x315b46,
      side: THREE.DoubleSide
    });

    const land = new THREE.Mesh(geometry, material);
    land.position.y = 0;
    group.add(land);
  }

  group.name = "IranLand";
  scene.add(group);

  console.log("سطح جغرافیایی ایران ساخته شد");
  return group;
}
0
