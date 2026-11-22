const EARTH_RADIUS = 6371.0088;
const MAP_SCALE = 0.01;

export function geoToWorld(longitude, latitude, centerLongitude, centerLatitude) {
  const lat1 = centerLatitude * Math.PI / 180;
  const lat2 = latitude * Math.PI / 180;
  const deltaLon = (longitude - centerLongitude) * Math.PI / 180;
  const deltaLat = (latitude - centerLatitude) * Math.PI / 180;

  const x = EARTH_RADIUS * deltaLon * Math.cos((lat1 + lat2) / 2) * MAP_SCALE;
  const z = -EARTH_RADIUS * deltaLat * MAP_SCALE;

  return { x, z };
}
