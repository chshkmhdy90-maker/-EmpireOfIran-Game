export function createTestCar(THREE, scene) {
  const car = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.65, 4.2),
    new THREE.MeshStandardMaterial({ color: 0x1769aa, metalness: 0.35, roughness: 0.45 })
  );
  body.position.y = 0.75;
  car.add(body);

  const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 0.8, 2.1),
    new THREE.MeshStandardMaterial({ color: 0x9fc9e8, metalness: 0.2, roughness: 0.25 })
  );
  cabin.position.set(0, 1.42, -0.25);
  car.add(cabin);

  const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x202020 });
  for (const x of [-1.12, 1.12]) {
    for (const z of [-1.35, 1.35]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.42, 0.22, 20),
        wheelMaterial
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, 0.42, z);
      car.add(wheel);
    car.userData.wheels = car.userData.wheels || [];
    car.userData.wheels.push(wheel);
    }
  }

  // چراغ‌های جلو
const headlightMaterial = new THREE.MeshBasicMaterial({color: 0xffffcc});
for (const x of [-0.72, 0.72]) {
  const light = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.16, 0.08),
    headlightMaterial
  );
  light.position.set(x, 0.72, 2.05);
  car.add(light);
}

// نور واقعی چراغ‌های جلو
const headlightBeamMaterial = new THREE.SpotLight(
  0xffffff, 3, 35, Math.PI / 7, 0.35, 1
);

car.userData.headlights = [];

for (const x of [-0.72, 0.72]) {
  const beam = new THREE.SpotLight(
    0xffffff, 3, 35, Math.PI / 7, 0.35, 1
  );
  beam.position.set(x, 0.75, 2.0);
  beam.target.position.set(x, 0.1, 18);
  car.add(beam);
  car.add(beam.target);
  beam.visible = false;
  car.userData.headlights.push(beam);
}

// چراغ‌های عقب
const taillightMaterial = new THREE.MeshBasicMaterial({color: 0xff2222});
for (const x of [-0.72, 0.72]) {
  const light = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.16, 0.08),
    taillightMaterial
  );
  light.position.set(x, 0.72, -2.05);
  light.material.color.setHex(0x661111);
  car.add(light);
  car.userData.brakeLights = car.userData.brakeLights || [];
  car.userData.brakeLights.push(light);
}

const indicatorMaterial = new THREE.MeshBasicMaterial({color: 0x552200});
car.userData.indicators = [];

for (const x of [-0.95, 0.95]) {
  const indicator = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.14, 0.09),
    indicatorMaterial.clone()
  );
  indicator.position.set(x, 0.72, -2.12);
  indicator.material.color.setHex(0x552200);
  car.add(indicator);
  car.userData.indicators.push(indicator);

car.userData.indicatorMode = "off";
car.userData.setIndicator = function(mode) {
  if (!["off", "left", "right"].includes(mode)) return false;
  this.indicatorMode = mode;
  return true;
};

}

car.userData.headlightsOn = false;

car.userData.toggleHeadlights = function() {
  this.headlightsOn = !this.headlightsOn;
  for (const light of this.headlights || []) {
    light.visible = this.headlightsOn;
  }
  return this.headlightsOn;
};

car.position.set(4, 0, 15);
  scene.add(car);
  return car;
}
