import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export function createBuilding(scene, x, z, width, depth, floors) {
  const group = new THREE.Group();
  const height = floors * 3.2;

  const facade = new THREE.MeshStandardMaterial({
    color: 0xc9bda9,
    roughness: 0.85
  });

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    facade
  );

  body.position.y = height / 2;
  group.add(body);

  const glass = new THREE.MeshStandardMaterial({
    color: 0x42677d,
    metalness: 0.35,
    roughness: 0.2
  });

  const balcony = new THREE.MeshStandardMaterial({
    color: 0xe1d8c8
  });

  for (let floor = 0; floor < floors; floor++) {
    for (let column = 0; column < 3; column++) {
      const windowMesh = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.16, 1.35, 0.12),
        glass
      );

      windowMesh.position.set(
        (column - 1) * width * 0.29,
        floor * 3.2 + 2,
        depth / 2 + 0.07
      );

      group.add(windowMesh);

      const balconyMesh = new THREE.Mesh(
        new THREE.BoxGeometry(width * 0.22, 0.12, 1),
        balcony
      );

      balconyMesh.position.set(
        (column - 1) * width * 0.29,
        floor * 3.2 + 1.15,
        depth / 2 + 0.45
      );

      group.add(balconyMesh);
    }
  }

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.5, 0.5, depth + 0.5),
    balcony
  );

  roof.position.y = height + 0.25;
  group.add(roof);

  group.position.set(x, 0, z);
  scene.add(group);

  return group;
}
