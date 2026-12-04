export async function loadIranCityHouses() {
  const response = await fetch("./data/cities/iran-city-houses.json");

  if (!response.ok) {
    throw new Error("بارگذاری اطلاعات خانه‌های شهرها ناموفق بود");
  }

  const data = await response.json();

  window.iranCityHouses = data.cities || [];

  console.log(
    "کاتالوگ خانه‌های شهرهای ایران بارگذاری شد:",
    window.iranCityHouses.length
  );

  return window.iranCityHouses;
}

export function getCityHouses(cityName) {
  return (window.iranCityHouses || []).find(
    city => city.city === cityName
  )?.houses || [];
}
