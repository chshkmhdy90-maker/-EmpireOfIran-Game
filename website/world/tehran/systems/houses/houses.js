// سیستم خانه‌های امپراتوری ایران

export const houses = [];

export function createHouse(name, price, x = 0, z = 0) {
  const house = {
    id: houses.length + 1,
    name,
    price,
    owner: null,
    position: { x, y: 0, z },
    locked: true
  };

  houses.push(house);
  return house;
}

export function buyHouse(id, playerName) {
  const house = houses.find(h => h.id === id);
  if (!house || house.owner !== null) return false;

  house.owner = playerName;
  return true;
}

export function setHouseLock(id, locked) {
  const house = houses.find(h => h.id === id);
  if (!house) return false;

  house.locked = locked;
  return true;
}

console.log("House system loaded");
