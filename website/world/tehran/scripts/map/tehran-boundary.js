import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export async function addTehranBoundary(scene) {
  const response = await fetch("./data/tehran-boundary.geojson");
  if (!response.ok) throw new Error("Boundary file could not be loaded");

  const data = await response.json();
  const ring = data.features[0].geometry.coordinates[0];
  const lons = ring.map(p => p[0]);
  const lats = ring.map(p => p[1]);
  const centerLon = (Math.min(...lons) + Math.max(...lons)) / 2;
  const centerLat = (Math.min(...lats) + Math.max(...lats)) / 2;
  const metersLon = 111320 * Math.cos(centerLat * Math.PI / 180);
  const scale = 300 / 46500;

  const points = ring.map(([lon, lat]) =>
    new THREE.Vector3(
      (lon - centerLon) * metersLon * scale,
      0.12,
      -(lat - centerLat) * 111320 * scale
    )
  );

  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({ color: 0xffd54f });
  const boundary = new THREE.Line(geometry, material);
  boundary.name = "TehranAdministrativeBoundary";
  scene.add(boundary);
  return boundary;
}
