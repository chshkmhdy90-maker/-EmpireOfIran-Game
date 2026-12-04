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

createHouse("خانه نقلی", 5000);
createHouse("خانه کوچک", 15000);
createHouse("خانه متوسط", 40000);
createHouse("خانه بزرگ", 100000);

console.log("House system loaded");


// الگوی خانه‌ها برای تمام شهرهای ایران
export function createCityHouses(cityName, startX = 0, startZ = 0) {
  const types = [
    { name: "خانه نقلی", category: "ordinary", price: 5000, x: -18, z: 0 },
    { name: "خانه معمولی", category: "ordinary", price: 15000, x: 18, z: 0 },
    { name: "خانه لوکس", category: "luxury", price: 100000, x: -18, z: 30 },
    { name: "ویلای لوکس", category: "luxury", price: 250000, x: 18, z: 30 }
  ];

  return types.map(type => {
    const house = createHouse(
      `${type.name} - ${cityName}`,
      type.price,
      startX + type.x,
      startZ + type.z
    );

    house.city = cityName;
    house.category = type.category;
    return house;
  });
}
