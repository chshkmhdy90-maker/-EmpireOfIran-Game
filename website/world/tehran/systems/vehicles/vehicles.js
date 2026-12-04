// سیستم مدیریت خودروهای امپراتوری ایران

export const vehicles = [];

const clamp = (value, min, max) =>
  Math.max(min, Math.min(max, value));

export function createVehicle(name, model, x = 0, z = 0) {
  const vehicle = {
    id: vehicles.length + 1,
    name,
    model,
    position: { x, y: 0, z },
    rotation: 0,
    speed: 0,
    maxSpeed: 120,
    fuel: 100,
    maxFuel: 100,
    health: 100,
    occupied: false,
    engineOn: false,
    headlightsOn: false,
    indicator: "off",
    brakeLightsOn: false
  };

  vehicles.push(vehicle);
  return vehicle;
}

export function getVehicle(id) {
  return vehicles.find(v => v.id === id) || null;
}

export function enterVehicle(id) {
  const vehicle = getVehicle(id);
  if (!vehicle || vehicle.occupied) return false;

  vehicle.occupied = true;
  return true;
}

export function exitVehicle(id) {
  const vehicle = getVehicle(id);
  if (!vehicle) return false;

  vehicle.occupied = false;
  vehicle.speed = 0;
  vehicle.engineOn = false;
  vehicle.brakeLightsOn = false;
  vehicle.indicator = "off";
  return true;
}

export function toggleEngine(id) {
  const vehicle = getVehicle(id);
  if (!vehicle || !vehicle.occupied) return false;

  if (!vehicle.engineOn && vehicle.fuel <= 0) return false;

  vehicle.engineOn = !vehicle.engineOn;
  return vehicle.engineOn;
}

export function accelerateVehicle(id, amount = 1) {
  const vehicle = getVehicle(id);
  if (!vehicle || !vehicle.occupied || !vehicle.engineOn) return false;
  if (vehicle.fuel <= 0 || vehicle.health <= 0) return false;

  vehicle.speed = clamp(
    vehicle.speed + amount,
    -20,
    vehicle.maxSpeed
  );

  return vehicle.speed;
}

export function brakeVehicle(id, amount = 2) {
  const vehicle = getVehicle(id);
  if (!vehicle) return false;

  vehicle.speed = Math.max(0, vehicle.speed - amount);
  vehicle.brakeLightsOn = true;
  return vehicle.speed;
}

export function updateVehicle(id, delta = 1) {
  const vehicle = getVehicle(id);
  if (!vehicle) return false;

  if (vehicle.engineOn && Math.abs(vehicle.speed) > 0) {
    vehicle.fuel = Math.max(
      0,
      vehicle.fuel - Math.abs(vehicle.speed) * 0.0005 * delta
    );
  }

  if (vehicle.fuel <= 0) {
    vehicle.engineOn = false;
    vehicle.speed = 0;
  }

  if (vehicle.health <= 0) {
    vehicle.engineOn = false;
    vehicle.speed = 0;
  }

  return vehicle;
}

export function refuelVehicle(id, amount) {
  const vehicle = getVehicle(id);
  if (!vehicle || amount <= 0) return false;

  vehicle.fuel = clamp(
    vehicle.fuel + amount,
    0,
    vehicle.maxFuel
  );

  return vehicle.fuel;
}

export function repairVehicle(id, amount = 100) {
  const vehicle = getVehicle(id);
  if (!vehicle || amount <= 0) return false;

  vehicle.health = clamp(vehicle.health + amount, 0, 100);
  return vehicle.health;
}

export function applyVehicleDamage(id, damage) {
  const vehicle = getVehicle(id);
  if (!vehicle || damage <= 0) return false;

  vehicle.health = clamp(vehicle.health - damage, 0, 100);

  if (vehicle.health <= 0) {
    vehicle.engineOn = false;
    vehicle.speed = 0;
  }

  return vehicle.health;
}

export function setVehicleLights(id, enabled) {
  const vehicle = getVehicle(id);
  if (!vehicle || !vehicle.occupied) return false;

  vehicle.headlightsOn = Boolean(enabled);
  return vehicle.headlightsOn;
}

export function setIndicator(id, direction) {
  const vehicle = getVehicle(id);

  if (!vehicle || !vehicle.occupied) return false;
  if (!["off", "left", "right"].includes(direction)) return false;

  vehicle.indicator = direction;
  return true;
}



console.log("Empire of Iran vehicle system loaded");
