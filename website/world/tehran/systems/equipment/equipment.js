// سیستم تجهیزات امپراتوری ایران

export const equipment = [];

export function addEquipment(player, name, type) {
  const item = {
    id: equipment.length + 1,
    player,
    name,
    type,
    active: false
  };

  equipment.push(item);
  return item;
}

export function removeEquipment(id) {
  const index = equipment.findIndex(item => item.id === id);
  if (index === -1) return false;

  equipment.splice(index, 1);
  return true;
}

export function activateEquipment(id) {
  const item = equipment.find(item => item.id === id);
  if (!item) return false;

  item.active = true;
  return true;
}

console.log("Equipment system loaded");
