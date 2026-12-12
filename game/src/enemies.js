// The drowned staff of the counting-house: enemies, their intent patterns,
// and the SVG figures drawn for them. A move is one turn of behaviour:
// attack (dmg, hits), defend (block), buff (strength), debuff (weak/vuln
// on the auditor), or ink (Ink on the auditor, ticks at their turn start).

export const ENEMIES = {
  clerk: {
    name: 'Drowned Clerk', hp: [24, 28], glyph: '🧾', size: 158,
    moves: [
      { kind: 'attack', dmg: 6 },
      { kind: 'attack', dmg: 4, hits: 2 },
      { kind: 'defend', block: 8 },
    ],
    art: `<svg viewBox="0 0 200 200"><path d="M100 22 C70 22 58 52 60 84 L52 178 L148 178 L140 84 C142 52 130 22 100 22Z" fill="#2c4a44"/><path d="M100 22 C78 22 66 44 67 72 L133 72 C134 44 122 22 100 22Z" fill="#1b332f"/><ellipse cx="100" cy="66" rx="24" ry="28" fill="#cdb894"/><circle cx="90" cy="62" r="4" fill="#14201e"/><circle cx="110" cy="62" r="4" fill="#14201e"/><path d="M90 84 Q100 78 110 84" stroke="#14201e" stroke-width="3" fill="none"/><rect x="78" y="104" width="44" height="34" rx="3" fill="#f2e3c2" transform="rotate(-6 100 121)"/><path d="M84 114 H116 M84 124 H110" stroke="#8a6414" stroke-width="3"/><path d="M60 96 Q34 120 40 152 M140 96 Q166 120 160 152" stroke="#2c4a44" stroke-width="15" fill="none" stroke-linecap="round"/></svg>`,
  },
  inkSprite: {
    name: 'Ink Sprite', hp: [20, 24], glyph: '🖤', size: 138,
    moves: [
      { kind: 'ink', n: 2 },
      { kind: 'attack', dmg: 5 },
      { kind: 'attack', dmg: 7 },
    ],
    art: `<svg viewBox="0 0 200 200"><path d="M100 26 C128 62 148 92 148 124 A48 48 0 1 1 52 124 C52 92 72 62 100 26Z" fill="#1c1c2e"/><path d="M76 96 Q86 84 96 96 M104 96 Q114 84 124 96" stroke="#e8bc55" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M84 132 Q100 144 116 132" stroke="#e8bc55" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="64" cy="150" r="7" fill="#1c1c2e"/><circle cx="140" cy="158" r="5" fill="#1c1c2e"/><circle cx="118" cy="168" r="4" fill="#1c1c2e"/></svg>`,
  },
  bailiff: {
    name: 'Brass Bailiff', hp: [38, 44], glyph: '🔔', size: 172,
    moves: [
      { kind: 'attack', dmg: 10 },
      { kind: 'defend', block: 12 },
      { kind: 'attack', dmg: 6, hits: 2 },
      { kind: 'buff', str: 2 },
    ],
    art: `<svg viewBox="0 0 200 200"><path d="M62 178 L70 92 Q72 58 100 58 Q128 58 130 92 L138 178Z" fill="#8a6414"/><path d="M70 92 Q100 108 130 92 L134 140 Q100 154 66 140Z" fill="#c9962e"/><circle cx="100" cy="44" r="24" fill="#e8bc55"/><rect x="72" y="16" width="56" height="14" rx="6" fill="#5e440e"/><circle cx="91" cy="42" r="4" fill="#241a05"/><circle cx="109" cy="42" r="4" fill="#241a05"/><path d="M88 56 H112" stroke="#241a05" stroke-width="4"/><circle cx="100" cy="122" r="13" fill="#f4d98a" stroke="#8a6414" stroke-width="3"/><path d="M68 104 Q40 126 44 158 M132 104 Q160 126 156 158" stroke="#8a6414" stroke-width="16" fill="none" stroke-linecap="round"/></svg>`,
  },
  moth: {
    name: 'Ledger Moth', hp: [26, 32], glyph: '🦋', size: 150,
    moves: [
      { kind: 'debuff', weak: 2 },
      { kind: 'attack', dmg: 8 },
      { kind: 'attack', dmg: 3, hits: 3 },
    ],
    art: `<svg viewBox="0 0 200 200"><ellipse cx="52" cy="84" rx="46" ry="30" fill="#6d4a9e" transform="rotate(-24 52 84)"/><ellipse cx="148" cy="84" rx="46" ry="30" fill="#6d4a9e" transform="rotate(24 148 84)"/><ellipse cx="60" cy="132" rx="36" ry="22" fill="#4c3378" transform="rotate(20 60 132)"/><ellipse cx="140" cy="132" rx="36" ry="22" fill="#4c3378" transform="rotate(-20 140 132)"/><ellipse cx="100" cy="108" rx="17" ry="52" fill="#2c1e44"/><circle cx="100" cy="56" r="16" fill="#2c1e44"/><circle cx="94" cy="54" r="4" fill="#e8bc55"/><circle cx="106" cy="54" r="4" fill="#e8bc55"/><path d="M92 42 Q78 22 64 18 M108 42 Q122 22 136 18" stroke="#2c1e44" stroke-width="4" fill="none"/><circle cx="52" cy="80" r="9" fill="#e8bc55" opacity=".8"/><circle cx="148" cy="80" r="9" fill="#e8bc55" opacity=".8"/></svg>`,
  },
  auditor: {
    name: 'Fallen Auditor', hp: [42, 48], glyph: '🎭', size: 168,
    moves: [
      { kind: 'attack', dmg: 8 },
      { kind: 'debuff', vuln: 2 },
      { kind: 'attack', dmg: 11 },
      { kind: 'defend', block: 10 },
    ],
    art: `<svg viewBox="0 0 200 200"><path d="M100 18 C66 18 54 54 58 92 L46 180 L154 180 L142 92 C146 54 134 18 100 18Z" fill="#3a2b52"/><path d="M100 18 C74 18 62 46 64 78 L136 78 C138 46 126 18 100 18Z" fill="#241838"/><ellipse cx="100" cy="72" rx="25" ry="30" fill="#e8dcc0"/><circle cx="90" cy="66" r="4.5" fill="#14201e"/><circle cx="110" cy="66" r="4.5" fill="#14201e"/><path d="M88 90 Q100 82 112 90" stroke="#b3442c" stroke-width="4" fill="none"/><path d="M84 118 L116 118 L108 150 L92 150Z" fill="#c9962e"/><path d="M58 100 Q28 118 34 154 M142 100 Q172 118 166 154" stroke="#3a2b52" stroke-width="15" fill="none" stroke-linecap="round"/></svg>`,
  },
  crab: {
    name: 'Strongbox Crab', hp: [34, 40], glyph: '🦀', size: 164,
    moves: [
      { kind: 'defend', block: 14 },
      { kind: 'attack', dmg: 12 },
      { kind: 'attack', dmg: 7, hits: 2 },
    ],
    art: `<svg viewBox="0 0 200 200"><rect x="48" y="66" width="104" height="84" rx="14" fill="#37524c"/><rect x="48" y="66" width="104" height="26" rx="13" fill="#24423b"/><circle cx="100" cy="112" r="17" fill="#c9962e"/><circle cx="100" cy="112" r="8" fill="#5e440e"/><path d="M100 104 V96" stroke="#5e440e" stroke-width="5"/><circle cx="80" cy="52" r="9" fill="#f2e3c2"/><circle cx="120" cy="52" r="9" fill="#f2e3c2"/><circle cx="80" cy="52" r="4" fill="#14201e"/><circle cx="120" cy="52" r="4" fill="#14201e"/><path d="M84 66 L80 58 M116 66 L120 58" stroke="#37524c" stroke-width="6"/><path d="M48 96 Q14 84 16 52 Q34 44 44 66 Q52 82 48 96Z" fill="#b3442c"/><path d="M152 96 Q186 84 184 52 Q166 44 156 66 Q148 82 152 96Z" fill="#b3442c"/><path d="M58 150 L40 176 M84 152 L76 180 M116 152 L124 180 M142 150 L160 176" stroke="#37524c" stroke-width="9" stroke-linecap="round"/></svg>`,
  },
  // ---- elites ----
  warden: {
    name: 'Vault Warden', hp: [76, 84], glyph: '🗝️', size: 196, elite: true,
    moves: [
      { kind: 'attack', dmg: 14 },
      { kind: 'buff', str: 2 },
      { kind: 'attack', dmg: 7, hits: 3 },
      { kind: 'defend', block: 16 },
    ],
    art: `<svg viewBox="0 0 200 200"><path d="M54 182 L62 78 Q64 40 100 40 Q136 40 138 78 L146 182Z" fill="#4a3b22"/><rect x="66" y="84" width="68" height="66" rx="10" fill="#6e5626"/><circle cx="100" cy="117" r="21" fill="#c9962e"/><circle cx="100" cy="117" r="10" fill="#3a2c10"/><path d="M100 108 V96 M92 117 H80 M108 117 H120 M100 126 V138" stroke="#3a2c10" stroke-width="5"/><circle cx="100" cy="34" r="22" fill="#e8bc55"/><path d="M78 30 Q100 8 122 30 L122 40 L78 40Z" fill="#8a6414"/><circle cx="92" cy="34" r="4" fill="#241a05"/><circle cx="108" cy="34" r="4" fill="#241a05"/><path d="M60 96 Q26 112 30 150 M140 96 Q174 112 170 150" stroke="#4a3b22" stroke-width="17" fill="none" stroke-linecap="round"/></svg>`,
  },
  twins: {
    name: 'The Twin Ledgers', hp: [66, 74], glyph: '📚', size: 190, elite: true,
    moves: [
      { kind: 'attack', dmg: 6, hits: 3 },
      { kind: 'debuff', weak: 2, vuln: 1 },
      { kind: 'attack', dmg: 16 },
      { kind: 'defend', block: 18 },
    ],
    art: `<svg viewBox="0 0 200 200"><rect x="30" y="52" width="62" height="122" rx="7" fill="#7a2d1a" transform="rotate(-7 61 113)"/><rect x="108" y="52" width="62" height="122" rx="7" fill="#26544c" transform="rotate(7 139 113)"/><rect x="42" y="66" width="38" height="8" fill="#f2e3c2" transform="rotate(-7 61 70)"/><rect x="120" y="66" width="38" height="8" fill="#f2e3c2" transform="rotate(7 139 70)"/><circle cx="56" cy="104" r="5" fill="#f2e3c2"/><circle cx="74" cy="100" r="5" fill="#f2e3c2"/><circle cx="126" cy="100" r="5" fill="#f2e3c2"/><circle cx="144" cy="104" r="5" fill="#f2e3c2"/><path d="M52 128 Q64 120 76 126 M124 126 Q136 120 148 128" stroke="#f2e3c2" stroke-width="4" fill="none"/><path d="M40 160 Q20 176 26 190 M160 160 Q180 176 174 190" stroke="#3a2c10" stroke-width="9" fill="none" stroke-linecap="round"/></svg>`,
  },
  // ---- boss ----
  director: {
    name: 'The Drowned Director', hp: [115, 115], glyph: '👁️', size: 238, boss: true,
    moves: [
      { kind: 'attack', dmg: 15 },
      { kind: 'debuff', weak: 2, vuln: 2 },
      { kind: 'attack', dmg: 7, hits: 3 },
      { kind: 'buff', str: 2 },
      { kind: 'attack', dmg: 20 },
      { kind: 'defend', block: 18 },
    ],
    art: `<svg viewBox="0 0 200 200"><path d="M100 8 C58 8 42 52 48 96 L34 188 L166 188 L152 96 C158 52 142 8 100 8Z" fill="#122b33"/><path d="M100 8 C68 8 54 42 56 80 L144 80 C146 42 132 8 100 8Z" fill="#0a1c22"/><ellipse cx="100" cy="76" rx="29" ry="34" fill="#d8e6da"/><circle cx="100" cy="70" r="13" fill="#f2e3c2"/><circle cx="100" cy="70" r="6.5" fill="#b3442c"/><path d="M82 100 Q100 92 118 100" stroke="#14201e" stroke-width="4" fill="none"/><path d="M70 132 Q100 118 130 132 L122 164 Q100 154 78 164Z" fill="#c9962e"/><path d="M48 104 Q10 124 18 166 M152 104 Q190 124 182 166" stroke="#122b33" stroke-width="17" fill="none" stroke-linecap="round"/><circle cx="100" cy="146" r="9" fill="#0a1c22"/></svg>`,
  },
};

export const NORMAL_FIGHTS = [
  ['clerk'],
  ['inkSprite', 'inkSprite'],
  ['moth', 'clerk'],
  ['bailiff'],
  ['crab'],
  ['auditor'],
  ['clerk', 'moth'],
  ['inkSprite', 'bailiff'],
  ['crab', 'inkSprite'],
  ['auditor', 'inkSprite'],
];
export const ELITE_FIGHTS = [['warden'], ['twins']];

export function makeEnemy(defId, rng, floor) {
  const def = ENEMIES[defId];
  const scale = 1 + Math.max(0, floor - 1) * 0.04;
  const hp = Math.round(rng.int(def.hp[0], def.hp[1]) * scale);
  return {
    defId, name: def.name, glyph: def.glyph, size: def.size, art: def.art,
    hp, maxHp: hp, block: 0, strength: 0,
    vuln: 0, weak: 0, ink: 0,
    moveIndex: 0, intent: null, dead: false,
  };
}

export function nextIntent(enemy) {
  const moves = ENEMIES[enemy.defId].moves;
  enemy.intent = moves[enemy.moveIndex % moves.length];
  enemy.moveIndex += 1;
  return enemy.intent;
}

export function intentView(enemy) {
  const m = enemy.intent;
  if (!m) return { icon: '❔', n: '', label: 'Thinking', cls: '' };
  if (m.kind === 'attack') {
    let dmg = m.dmg + enemy.strength;
    if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
    return { icon: '⚔️', n: m.hits > 1 ? `${dmg}×${m.hits}` : `${dmg}`, label: `Attacks for ${dmg}${m.hits > 1 ? `, ${m.hits} times` : ''}`, cls: '' };
  }
  if (m.kind === 'defend') return { icon: '🛡️', n: `${m.block}`, label: `Gains ${m.block} Block`, cls: 'defend' };
  if (m.kind === 'buff') return { icon: '⬆️', n: `+${m.str}`, label: `Gains ${m.str} Strength`, cls: 'buff' };
  if (m.kind === 'ink') return { icon: '🖤', n: `${m.n}`, label: `Applies ${m.n} Ink to you`, cls: 'debuff' };
  const bits = [];
  if (m.weak) bits.push(`${m.weak} Weak`);
  if (m.vuln) bits.push(`${m.vuln} Vulnerable`);
  return { icon: '🌀', n: bits.join(' '), label: `Applies ${bits.join(' and ')} to you`, cls: 'debuff' };
}
