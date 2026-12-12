// Relics: brass keepsakes that bend the rules of a run.

export const RELICS = {
  abacus:    { name: 'Brass Abacus', glyph: '🧮', text: 'Start each combat with 1 extra Energy on turn 1.' },
  waxSeal:   { name: 'Wax Seal', glyph: '🔴', text: 'Start each combat with 8 Block.' },
  quill:     { name: 'Iron Quill', glyph: '🪶', text: 'Your first Attack each combat deals 6 extra damage.' },
  coinPurse: { name: 'Bottomless Purse', glyph: '👛', text: 'Gain 25% more gold from fights.' },
  monocle:   { name: 'Auditor Monocle', glyph: '🧐', text: 'Draw 1 extra card on turn 1 of each combat.' },
  anchor:    { name: 'Paper Anchor', glyph: '⚓', text: 'Heal 6 HP after every fight.' },
  hourglass: { name: 'Drowned Hourglass', glyph: '⏳', text: 'Every 3rd turn, gain 2 Energy.' },
  keyring:   { name: 'Keyring of Debts', glyph: '🗝️', text: 'Enemies start combat with 2 Ink.' },
  thimble:   { name: 'Thorn Thimble', glyph: '🌹', text: 'Gain 2 Thorns in every combat.' },
  heart:     { name: 'Ledger Heart', glyph: '❤️', text: 'Raise max HP by 12 and heal 12.' },
};

export function rollRelic(rng, owned) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  return pool.length ? rng.pick(pool) : null;
}

export function relicPrice() { return 140; }
