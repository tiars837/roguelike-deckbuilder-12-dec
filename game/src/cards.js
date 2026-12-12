// The card catalogue: every ledger entry the auditor can play.
// fx is a list of effect ops the combat engine interprets; `up` overrides
// cost and/or fx when the card is upgraded at a rest site.
// Text tokens: [d] = damage per hit (with Strength), [b] = Block (with Dexterity).

export const CARDS = {
  // ---- starter deck ----
  debit:      { name: 'Debit', cost: 1, type: 'attack', rarity: 'starter', glyph: '🗡️', target: 'enemy',
                fx: [{ dmg: 6 }], text: 'Deal [d] damage.', up: { fx: [{ dmg: 9 }] } },
  collateral: { name: 'Collateral', cost: 1, type: 'skill', rarity: 'starter', glyph: '🛡️', target: 'self',
                fx: [{ block: 5 }], text: 'Gain [b] Block.', up: { fx: [{ block: 8 }] } },
  audit:      { name: 'Surprise Audit', cost: 2, type: 'attack', rarity: 'starter', glyph: '🔍', target: 'enemy',
                fx: [{ dmg: 9 }, { draw: 1 }], text: 'Deal [d] damage. Draw 1 card.', up: { fx: [{ dmg: 13 }, { draw: 1 }] } },

  // ---- common attacks ----
  foreclosure: { name: 'Foreclosure', cost: 1, type: 'attack', rarity: 'common', glyph: '🏚️', target: 'enemy',
                fx: [{ dmg: 8 }, { vuln: 1 }], text: 'Deal [d] damage. Apply 1 Vulnerable.', up: { fx: [{ dmg: 11 }, { vuln: 2 }], text: 'Deal [d] damage. Apply 2 Vulnerable.' } },
  redInk:     { name: 'Red Ink', cost: 1, type: 'attack', rarity: 'common', glyph: '🩸', target: 'enemy',
                fx: [{ ink: 5 }], text: 'Apply 5 Ink.', up: { fx: [{ ink: 8 }], text: 'Apply 8 Ink.' } },
  doubleEntry:{ name: 'Double Entry', cost: 1, type: 'attack', rarity: 'common', glyph: '⚔️', target: 'enemy',
                fx: [{ dmg: 4, hits: 2 }], text: 'Deal [d] damage twice.', up: { fx: [{ dmg: 6, hits: 2 }] } },
  seizure:    { name: 'Seizure', cost: 2, type: 'attack', rarity: 'common', glyph: '⛓️', target: 'enemy',
                fx: [{ dmg: 15 }], text: 'Deal [d] damage.', up: { fx: [{ dmg: 20 }] } },
  pettyCash:  { name: 'Petty Cash', cost: 0, type: 'attack', rarity: 'common', glyph: '🪙', target: 'enemy',
                fx: [{ dmg: 4 }], text: 'Deal [d] damage.', up: { fx: [{ dmg: 7 }] } },
  lateFee:    { name: 'Late Fee', cost: 1, type: 'attack', rarity: 'common', glyph: '⏰', target: 'enemy',
                fx: [{ dmg: 6, bonusVsVuln: 6 }], text: 'Deal [d] damage. Deals 6 more to Vulnerable enemies.', up: { fx: [{ dmg: 9, bonusVsVuln: 9 }], text: 'Deal [d] damage. Deals 9 more to Vulnerable enemies.' } },
  marginCall: { name: 'Margin Call', cost: 2, type: 'attack', rarity: 'common', glyph: '📉', target: 'all',
                fx: [{ dmg: 10 }], text: 'Deal [d] damage to ALL enemies.', up: { fx: [{ dmg: 14 }] } },
  shredder:   { name: 'The Shredder', cost: 1, type: 'attack', rarity: 'common', glyph: '🌀', target: 'enemy',
                fx: [{ dmg: 7 }, { draw: 1 }], text: 'Deal [d] damage. Draw 1 card.', up: { fx: [{ dmg: 10 }, { draw: 1 }] } },

  // ---- common skills ----
  escrow:     { name: 'Escrow', cost: 1, type: 'skill', rarity: 'common', glyph: '🏦', target: 'self',
                fx: [{ block: 9 }], text: 'Gain [b] Block.', up: { fx: [{ block: 13 }] } },
  finePrint:  { name: 'Fine Print', cost: 0, type: 'skill', rarity: 'common', glyph: '📜', target: 'self', exhaust: true,
                fx: [{ draw: 2 }], text: 'Draw 2 cards. Exhaust.', up: { fx: [{ draw: 3 }], text: 'Draw 3 cards. Exhaust.' } },
  diversify:  { name: 'Diversify', cost: 1, type: 'skill', rarity: 'common', glyph: '🧺', target: 'self',
                fx: [{ block: 4 }, { draw: 1 }], text: 'Gain [b] Block. Draw 1 card.', up: { fx: [{ block: 7 }, { draw: 1 }] } },
  insurance:  { name: 'Insurance', cost: 2, type: 'skill', rarity: 'common', glyph: '☂️', target: 'self',
                fx: [{ block: 15 }], text: 'Gain [b] Block.', up: { fx: [{ block: 20 }] } },
  hedge:      { name: 'Hedge Your Bets', cost: 1, type: 'skill', rarity: 'common', glyph: '🎲', target: 'enemy',
                fx: [{ weak: 2 }, { block: 4 }], text: 'Apply 2 Weak. Gain [b] Block.', up: { fx: [{ weak: 3 }, { block: 6 }], text: 'Apply 3 Weak. Gain [b] Block.' } },
  writeOff:   { name: 'Write-Off', cost: 1, type: 'skill', rarity: 'common', glyph: '🕯️', target: 'self', exhaust: true,
                fx: [{ heal: 5 }], text: 'Heal 5 HP. Exhaust.', up: { fx: [{ heal: 8 }], text: 'Heal 8 HP. Exhaust.' } },
  liquidity:  { name: 'Liquidity', cost: 0, type: 'skill', rarity: 'common', glyph: '💧', target: 'self', exhaust: true,
                fx: [{ energy: 1 }], text: 'Gain 1 Energy. Exhaust.', up: { fx: [{ energy: 2 }], text: 'Gain 2 Energy. Exhaust.' } },
  auditTrail: { name: 'Audit Trail', cost: 1, type: 'skill', rarity: 'common', glyph: '👣', target: 'enemy',
                fx: [{ vuln: 2 }, { weak: 1 }], text: 'Apply 2 Vulnerable and 1 Weak.', up: { fx: [{ vuln: 3 }, { weak: 2 }], text: 'Apply 3 Vulnerable and 2 Weak.' } },

  // ---- uncommon ----
  compoundWound: { name: 'Compound Wound', cost: 2, type: 'attack', rarity: 'uncommon', glyph: '🖋️', target: 'enemy',
                fx: [{ dmg: 6 }, { ink: 7 }], text: 'Deal [d] damage. Apply 7 Ink.', up: { fx: [{ dmg: 9 }, { ink: 10 }], text: 'Deal [d] damage. Apply 10 Ink.' } },
  blitzAudit: { name: 'Blitz Audit', cost: 1, type: 'attack', rarity: 'uncommon', glyph: '⚡', target: 'enemy',
                fx: [{ dmg: 3, hits: 3 }], text: 'Deal [d] damage 3 times.', up: { fx: [{ dmg: 5, hits: 3 }] } },
  severance:  { name: 'Severance', cost: 1, type: 'attack', rarity: 'uncommon', glyph: '🪓', target: 'enemy', exhaust: true,
                fx: [{ dmg: 14 }], text: 'Deal [d] damage. Exhaust.', up: { fx: [{ dmg: 19 }] } },
  inkFlood:   { name: 'Ink Flood', cost: 2, type: 'skill', rarity: 'uncommon', glyph: '🌊', target: 'all',
                fx: [{ ink: 6 }], text: 'Apply 6 Ink to ALL enemies.', up: { fx: [{ ink: 9 }], text: 'Apply 9 Ink to ALL enemies.' } },
  bloodMoney: { name: 'Blood Money', cost: 0, type: 'skill', rarity: 'uncommon', glyph: '🩹', target: 'self',
                fx: [{ loseHp: 3 }, { energy: 2 }, { draw: 1 }], text: 'Lose 3 HP. Gain 2 Energy. Draw 1 card.', up: { fx: [{ loseHp: 3 }, { energy: 2 }, { draw: 2 }], text: 'Lose 3 HP. Gain 2 Energy. Draw 2 cards.' } },
  ironClause: { name: 'Ironclad Clause', cost: 2, type: 'skill', rarity: 'uncommon', glyph: '📕', target: 'self',
                fx: [{ block: 10 }, { dex: 1 }], text: 'Gain [b] Block and 1 Dexterity.', up: { fx: [{ block: 14 }, { dex: 1 }] } },
  counterclaim: { name: 'Counterclaim', cost: 1, type: 'skill', rarity: 'uncommon', glyph: '↩️', target: 'self',
                fx: [{ block: 7 }, { thorns: 3 }], text: 'Gain [b] Block. Gain 3 Thorns this combat.', up: { fx: [{ block: 10 }, { thorns: 4 }], text: 'Gain [b] Block. Gain 4 Thorns this combat.' } },
  predatoryLoan: { name: 'Predatory Loan', cost: 1, type: 'skill', rarity: 'uncommon', glyph: '🦈', target: 'self',
                fx: [{ loseHp: 4 }, { draw: 3 }], text: 'Lose 4 HP. Draw 3 cards.', up: { fx: [{ loseHp: 4 }, { draw: 4 }], text: 'Lose 4 HP. Draw 4 cards.' } },
  hostileTakeover: { name: 'Hostile Takeover', cost: 3, type: 'attack', rarity: 'uncommon', glyph: '👑', target: 'enemy',
                fx: [{ dmg: 26 }], text: 'Deal [d] damage.', up: { fx: [{ dmg: 34 }] } },

  // ---- powers ----
  compoundInterest: { name: 'Compound Interest', cost: 2, type: 'power', rarity: 'uncommon', glyph: '📈', target: 'self',
                fx: [{ power: 'interest', n: 1 }], text: 'At the start of your turn, gain 1 Strength.', up: { cost: 1 } },
  ledgerArmor: { name: 'Ledger Armor', cost: 2, type: 'power', rarity: 'uncommon', glyph: '🛡️', target: 'self',
                fx: [{ power: 'armor', n: 4 }], text: 'At the start of your turn, gain 4 Block.', up: { fx: [{ power: 'armor', n: 6 }], text: 'At the start of your turn, gain 6 Block.' } },
  inkwell:    { name: 'The Inkwell', cost: 2, type: 'power', rarity: 'uncommon', glyph: '🫙', target: 'self',
                fx: [{ power: 'inkwell', n: 2 }], text: 'At the start of your turn, apply 2 Ink to ALL enemies.', up: { fx: [{ power: 'inkwell', n: 3 }], text: 'At the start of your turn, apply 3 Ink to ALL enemies.' } },
  auditorsEye: { name: "Auditor's Eye", cost: 1, type: 'power', rarity: 'rare', glyph: '👁️', target: 'self',
                fx: [{ power: 'eye', n: 1 }], text: 'Draw 1 extra card each turn.', up: { cost: 0 } },
  goldenParachute: { name: 'Golden Parachute', cost: 3, type: 'power', rarity: 'rare', glyph: '🪂', target: 'self',
                fx: [{ power: 'parachute', n: 3 }], text: 'At the start of your turn, heal 3 HP.', up: { cost: 2 } },

  // ---- rare ----
  bankruptcy: { name: 'Bankruptcy', cost: 3, type: 'attack', rarity: 'rare', glyph: '💥', target: 'all', exhaust: true,
                fx: [{ dmg: 24 }], text: 'Deal [d] damage to ALL enemies. Exhaust.', up: { fx: [{ dmg: 32 }] } },
  finalNotice: { name: 'Final Notice', cost: 2, type: 'attack', rarity: 'rare', glyph: '✉️', target: 'enemy',
                fx: [{ dmg: 18 }, { vuln: 3 }], text: 'Deal [d] damage. Apply 3 Vulnerable.', up: { fx: [{ dmg: 24 }, { vuln: 3 }] } },
  goldenLedger: { name: 'The Golden Ledger', cost: 2, type: 'skill', rarity: 'rare', glyph: '📒', target: 'self',
                fx: [{ str: 3 }, { dex: 2 }], text: 'Gain 3 Strength and 2 Dexterity.', up: { cost: 1 } },
  phoenixClause: { name: 'Phoenix Clause', cost: 2, type: 'skill', rarity: 'rare', glyph: '🔥', target: 'self', exhaust: true,
                fx: [{ heal: 14 }, { block: 10 }], text: 'Heal 14 HP. Gain [b] Block. Exhaust.', up: { fx: [{ heal: 20 }, { block: 14 }], text: 'Heal 20 HP. Gain [b] Block. Exhaust.' } },
  infiniteRegress: { name: 'Infinite Regress', cost: 1, type: 'skill', rarity: 'rare', glyph: '♾️', target: 'self',
                fx: [{ draw: 3 }, { energy: 1 }], text: 'Draw 3 cards. Gain 1 Energy.', up: { cost: 0 } },
  marketCrash: { name: 'Market Crash', cost: 2, type: 'skill', rarity: 'rare', glyph: '📉', target: 'all',
                fx: [{ weak: 3 }, { vuln: 3 }], text: 'Apply 3 Weak and 3 Vulnerable to ALL enemies.', up: { cost: 1 } },
};

let nextUid = 1;
export function makeCard(defId, upgraded = false) {
  return { uid: nextUid++, defId, upgraded };
}

export function cardDef(card) { return CARDS[card.defId]; }

export function cardCost(card) {
  const def = cardDef(card);
  return card.upgraded && def.up && def.up.cost !== undefined ? def.up.cost : def.cost;
}

export function cardFx(card) {
  const def = cardDef(card);
  return card.upgraded && def.up && def.up.fx ? def.up.fx : def.fx;
}

export function cardText(card, hero) {
  const def = cardDef(card);
  let text = card.upgraded && def.up && def.up.text ? def.up.text : def.text;
  const fx = cardFx(card);
  const dmgOp = fx.find((op) => op.dmg !== undefined);
  const blockOp = fx.find((op) => op.block !== undefined);
  if (dmgOp) text = text.replace('[d]', String(dmgOp.dmg + (hero ? hero.strength : 0)));
  if (blockOp) text = text.replace('[b]', String(blockOp.block + (hero ? hero.dexterity : 0)));
  return text;
}

export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push(makeCard('debit'));
  for (let i = 0; i < 4; i++) deck.push(makeCard('collateral'));
  deck.push(makeCard('audit'));
  return deck;
}

export function rewardPool() {
  return Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
}

export function rollCardRewards(rng, count = 3) {
  const pool = rewardPool();
  const weighted = [];
  for (const id of pool) {
    const r = CARDS[id].rarity;
    const w = r === 'common' ? 6 : r === 'uncommon' ? 3 : 1;
    for (let i = 0; i < w; i++) weighted.push(id);
  }
  const chosen = [];
  while (chosen.length < count) {
    const id = rng.pick(weighted);
    if (!chosen.includes(id)) chosen.push(id);
  }
  return chosen;
}

export function cardPrice(defId) {
  const r = CARDS[defId].rarity;
  return r === 'rare' ? 150 : r === 'uncommon' ? 85 : 50;
}
