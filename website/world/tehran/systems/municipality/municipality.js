// سیستم شهرداری امپراتوری ایران

export const municipality = [];

export function registerBuilding(name, type, x = 0, z = 0) {
  const building = {
    id: municipality.length + 1,
    name,
    type,
    position: { x, y: 0, z },
    status: "active"
  };

  municipality.push(building);
  return building;
}

export function changeBuildingStatus(id, status) {
  const building = municipality.find(b => b.id === id);
  if (!building) return false;

  building.status = status;
  return true;
}

console.log("Municipality system loaded");
