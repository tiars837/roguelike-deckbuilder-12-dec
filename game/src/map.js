// The tower map: seven floors of branching rooms under the Director's office.
// Each node knows its children on the floor above; the run walks one path up.

export const NODE_TYPES = {
  fight:    { glyph: '⚔️', label: 'Fight' },
  elite:    { glyph: '💀', label: 'Elite' },
  rest:     { glyph: '🔥', label: 'Rest site' },
  shop:     { glyph: '⚖️', label: 'Merchant' },
  event:    { glyph: '❓', label: 'Unknown' },
  treasure: { glyph: '🎁', label: 'Treasure' },
  boss:     { glyph: '👁️', label: 'The Drowned Director' },
};

const FLOORS = 7;

export function generateMap(rng) {
  const rows = [];
  for (let floor = 0; floor < FLOORS; floor++) {
    const count = floor === 0 ? 3 : rng.int(3, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({
        id: `f${floor}n${i}`, floor, index: i,
        x: count === 1 ? 0.5 : 0.14 + (0.72 * i) / (count - 1) + (rng.next() - 0.5) * 0.05,
        type: 'fight', children: [], parents: [], done: false,
      });
    }
    rows.push(row);
  }
  const boss = { id: 'boss', floor: FLOORS, index: 0, x: 0.5, type: 'boss', children: [], parents: [], done: false };
  rows.push([boss]);

  // Wire edges upward: each node reaches the nearest node(s) above it.
  for (let floor = 0; floor < FLOORS; floor++) {
    const row = rows[floor];
    const above = rows[floor + 1];
    for (const node of row) {
      const sorted = above.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      const links = floor === FLOORS - 1 ? 1 : (rng.chance(0.55) ? 2 : 1);
      for (let i = 0; i < Math.min(links, sorted.length); i++) {
        if (Math.abs(sorted[i].x - node.x) > 0.42 && i > 0) continue;
        node.children.push(sorted[i].id);
        sorted[i].parents.push(node.id);
      }
    }
    // No orphan rooms above: give every unreached node a parent below.
    for (const up of above) {
      if (up.parents.length === 0) {
        const parent = row.slice().sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        parent.children.push(up.id);
        up.parents.push(parent.id);
      }
    }
  }

  assignTypes(rng, rows);
  return { rows, bossId: 'boss', floors: FLOORS };
}

function assignTypes(rng, rows) {
  for (let floor = 1; floor < FLOORS; floor++) {
    for (const node of rows[floor]) {
      if (floor === FLOORS - 1) { node.type = 'rest'; continue; }
      const roll = rng.next();
      if (floor >= 2 && roll < 0.16) node.type = 'elite';
      else if (roll < 0.30) node.type = 'event';
      else if (roll < 0.42) node.type = 'rest';
      else if (roll < 0.53) node.type = 'shop';
      else if (roll < 0.60) node.type = 'treasure';
      else node.type = 'fight';
    }
  }
  // Guarantee at least one elite and one shop on the climb.
  const mid = rows.slice(2, FLOORS - 1).flat();
  if (!mid.some((n) => n.type === 'elite')) rng.pick(mid).type = 'elite';
  if (!mid.some((n) => n.type === 'shop')) rng.pick(mid.filter((n) => n.type !== 'elite')).type = 'shop';
}

export function nodeById(map, id) {
  for (const row of map.rows) {
    const found = row.find((n) => n.id === id);
    if (found) return found;
  }
  return null;
}
