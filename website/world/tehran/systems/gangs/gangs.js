// سیستم گروه‌های امپراتوری ایران

export const gangs = [];

export function createGang(name, leader) {
  const gang = {
    id: gangs.length + 1,
    name,
    leader,
    members: [leader],
    level: 1
  };

  gangs.push(gang);
  return gang;
}

export function joinGang(id, playerName) {
  const gang = gangs.find(g => g.id === id);
  if (!gang || gang.members.includes(playerName)) return false;

  gang.members.push(playerName);
  return true;
}

export function leaveGang(id, playerName) {
  const gang = gangs.find(g => g.id === id);
  if (!gang) return false;

  gang.members = gang.members.filter(m => m !== playerName);
  return true;
}

console.log("Gang system loaded");
