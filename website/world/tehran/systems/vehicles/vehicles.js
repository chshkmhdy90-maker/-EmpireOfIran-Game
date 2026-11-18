// سیستم ماشین‌های امپراتوری ایران

export const vehicles = [];

export function createVehicle(name, model, x = 0, z = 0) {
  const vehicle = {
    id: vehicles.length + 1,
    name,
    model,
    position: { x, y: 0, z },
    speed: 0,
    maxSpeed: 120,
    occupied: false,
    engineOn: false
  };

  vehicles.push(vehicle);
  return vehicle;
}

export function enterVehicle(id) {
  const vehicle = vehicles.find(v => v.id === id);
  if (!vehicle || vehicle.occupied) return false;

  vehicle.occupied = true;
  vehicle.engineOn = true;
  return true;
}

export function exitVehicle(id) {
  const vehicle = vehicles.find(v => v.id === id);
  if (!vehicle) return false;

  vehicle.occupied = false;
  vehicle.speed = 0;
  vehicle.engineOn = false;
  return true;
}

console.log("Vehicle system loaded");
