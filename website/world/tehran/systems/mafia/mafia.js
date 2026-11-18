// سیستم خانواده‌های مافیایی امپراتوری ایران

export const mafia = [];

export function createMafia(name, leader) {
  const family = {
    id: mafia.length + 1,
    name,
    leader,
    members: [leader],
    territory: null,
    level: 1
  };

  mafia.push(family);
  return family;
}

export function joinMafia(id, playerName) {
  const family = mafia.find(m => m.id === id);
  if (!family || family.members.includes(playerName)) return false;

  family.members.push(playerName);
  return true;
}

export function leaveMafia(id, playerName) {
  const family = mafia.find(m => m.id === id);
  if (!family) return false;

  family.members = family.members.filter(m => m !== playerName);
  return true;
}

export function setMafiaTerritory(id, territory) {
  const family = mafia.find(m => m.id === id);
  if (!family) return false;

  family.territory = territory;
  return true;
}

console.log("Mafia system loaded");
