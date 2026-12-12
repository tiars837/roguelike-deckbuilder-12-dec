// The combat engine: turns, energy, Block, Ink, intents and powers.
// Pure logic — it mutates combat state and returns an event list the UI
// plays back as damage numbers, shakes and flashes.

import { cardCost, cardDef, cardFx } from './cards.js';
import { makeEnemy, nextIntent } from './enemies.js';

export function startCombat(run, enemyIds, rng, floor) {
  const combat = {
    hero: {
      hp: run.hp, maxHp: run.maxHp, block: 0,
      strength: 0, dexterity: 0, vuln: 0, weak: 0, ink: 0, thorns: 0,
      powers: { interest: 0, armor: 0, inkwell: 0, eye: 0, parachute: 0 },
    },
    enemies: enemyIds.map((id) => makeEnemy(id, rng, floor)),
    drawPile: rng.shuffle(run.deck),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 0, maxEnergy: 3, turn: 0,
    relics: run.relics.slice(),
    firstAttackUsed: false,
    over: null,
  };
  for (const enemy of combat.enemies) nextIntent(enemy);
  return combat;
}

export function combatOver(combat) {
  if (combat.hero.hp <= 0) return 'lose';
  if (combat.enemies.every((e) => e.dead)) return 'win';
  return null;
}

function drawCards(combat, n, events) {
  for (let i = 0; i < n; i++) {
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) break;
      combat.drawPile = combat.discardPile;
      combat.discardPile = [];
      // Deterministic reshuffle: rotate by turn so replays match.
      const cut = combat.turn % Math.max(1, combat.drawPile.length);
      combat.drawPile = combat.drawPile.slice(cut).concat(combat.drawPile.slice(0, cut)).reverse();
      events.push({ kind: 'shuffle' });
    }
    if (combat.hand.length >= 10) break;
    combat.hand.push(combat.drawPile.pop());
  }
}

function hurtEnemy(combat, enemy, raw, events, source) {
  if (enemy.dead) return;
  let amount = raw;
  if (source === 'attack' && enemy.vuln > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  events.push({ kind: 'dmg', target: combat.enemies.indexOf(enemy), amount: dealt, blocked });
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    enemy.hp = 0;
    events.push({ kind: 'death', target: combat.enemies.indexOf(enemy) });
  }
}

function hurtHero(combat, raw, events, ignoreBlock = false) {
  const hero = combat.hero;
  let amount = raw;
  if (hero.vuln > 0 && !ignoreBlock) amount = Math.floor(amount * 1.5);
  const blocked = ignoreBlock ? 0 : Math.min(hero.block, amount);
  hero.block -= blocked;
  const dealt = amount - blocked;
  hero.hp -= dealt;
  events.push({ kind: 'dmg', target: 'hero', amount: dealt, blocked });
  return dealt;
}

export function startPlayerTurn(combat) {
  const events = [];
  const hero = combat.hero;
  combat.turn += 1;
  hero.block = 0;
  if (hero.ink > 0) {
    events.push({ kind: 'inkTick', target: 'hero', amount: hero.ink });
    hurtHero(combat, hero.ink, events, true);
    hero.ink -= 1;
    if (combatOver(combat)) { combat.over = combatOver(combat); return events; }
  }
  combat.energy = combat.maxEnergy;
  if (combat.turn === 1 && combat.relics.includes('abacus')) combat.energy += 1;
  if (combat.turn % 3 === 0 && combat.relics.includes('hourglass')) combat.energy += 2;
  if (combat.turn === 1 && combat.relics.includes('waxSeal')) {
    hero.block += 8;
    events.push({ kind: 'block', target: 'hero', amount: 8 });
  }
  if (combat.turn === 1 && combat.relics.includes('thimble')) hero.thorns += 2;
  if (combat.turn === 1 && combat.relics.includes('keyring')) {
    for (const e of combat.enemies) e.ink += 2;
    events.push({ kind: 'status', target: 'all', text: '🗝️ 2 Ink' });
  }
  const p = hero.powers;
  if (p.interest > 0) { hero.strength += p.interest; events.push({ kind: 'status', target: 'hero', text: `📈 +${p.interest} Strength` }); }
  if (p.armor > 0) { hero.block += p.armor; events.push({ kind: 'block', target: 'hero', amount: p.armor }); }
  if (p.inkwell > 0) {
    for (const e of combat.enemies) if (!e.dead) e.ink += p.inkwell;
    events.push({ kind: 'status', target: 'all', text: `🫙 ${p.inkwell} Ink` });
  }
  if (p.parachute > 0) {
    const healed = Math.min(p.parachute, hero.maxHp - hero.hp);
    hero.hp += healed;
    if (healed > 0) events.push({ kind: 'heal', target: 'hero', amount: healed });
  }
  let draw = 5 + p.eye;
  if (combat.turn === 1 && combat.relics.includes('monocle')) draw += 1;
  drawCards(combat, draw, events);
  events.push({ kind: 'turnStart', turn: combat.turn });
  return events;
}

export function canPlay(combat, card) {
  return !combat.over && cardCost(card) <= combat.energy;
}

export function playCard(combat, handIndex, targetIndex) {
  const card = combat.hand[handIndex];
  if (!card || !canPlay(combat, card)) return [];
  const def = cardDef(card);
  const events = [{ kind: 'cardPlayed', card }];
  combat.energy -= cardCost(card);
  combat.hand.splice(handIndex, 1);
  const hero = combat.hero;
  const targets = def.target === 'all'
    ? combat.enemies.filter((e) => !e.dead)
    : def.target === 'enemy'
      ? [combat.enemies[targetIndex]].filter((e) => e && !e.dead)
      : [];

  for (const op of cardFx(card)) {
    if (op.dmg !== undefined) {
      let base = op.dmg + hero.strength;
      if (hero.weak > 0) base = Math.floor(base * 0.75);
      if (def.type === 'attack' && !combat.firstAttackUsed && combat.relics.includes('quill')) base += 6;
      const hits = op.hits || 1;
      for (const enemy of targets) {
        for (let h = 0; h < hits; h++) {
          let amount = base;
          if (op.bonusVsVuln && enemy.vuln > 0) amount += op.bonusVsVuln;
          hurtEnemy(combat, enemy, amount, events, 'attack');
        }
      }
      if (def.type === 'attack') combat.firstAttackUsed = true;
    }
    if (op.block !== undefined) {
      const amount = op.block + hero.dexterity;
      hero.block += amount;
      events.push({ kind: 'block', target: 'hero', amount });
    }
    if (op.draw) drawCards(combat, op.draw, events);
    if (op.energy) combat.energy += op.energy;
    if (op.heal) {
      const healed = Math.min(op.heal, hero.maxHp - hero.hp);
      hero.hp += healed;
      events.push({ kind: 'heal', target: 'hero', amount: healed });
    }
    if (op.loseHp) hurtHero(combat, op.loseHp, events, true);
    if (op.str) { hero.strength += op.str; events.push({ kind: 'status', target: 'hero', text: `💪 +${op.str} Strength` }); }
    if (op.dex) { hero.dexterity += op.dex; events.push({ kind: 'status', target: 'hero', text: `🦶 +${op.dex} Dexterity` }); }
    if (op.thorns) { hero.thorns += op.thorns; events.push({ kind: 'status', target: 'hero', text: `🌹 +${op.thorns} Thorns` }); }
    if (op.power) {
      hero.powers[op.power] += op.n;
      events.push({ kind: 'status', target: 'hero', text: `${def.glyph} ${def.name}` });
    }
    for (const enemy of targets) {
      if (op.vuln) enemy.vuln += op.vuln;
      if (op.weak) enemy.weak += op.weak;
      if (op.ink) enemy.ink += op.ink;
    }
    if ((op.vuln || op.weak || op.ink) && targets.length) {
      const bits = [];
      if (op.vuln) bits.push(`💔 ${op.vuln} Vulnerable`);
      if (op.weak) bits.push(`🌀 ${op.weak} Weak`);
      if (op.ink) bits.push(`🖤 ${op.ink} Ink`);
      events.push({ kind: 'status', target: def.target === 'all' ? 'all' : targetIndex, text: bits.join('  ') });
    }
  }

  if (def.type === 'power') {
    // Powers leave the deck for the rest of the combat.
  } else if (def.exhaust) {
    combat.exhaustPile.push(card);
  } else {
    combat.discardPile.push(card);
  }
  combat.over = combatOver(combat);
  return events;
}

export function endPlayerTurn(combat) {
  const events = [];
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  if (combat.hero.vuln > 0) combat.hero.vuln -= 1;
  if (combat.hero.weak > 0) combat.hero.weak -= 1;
  return events;
}

export function enemyAct(combat, index) {
  const enemy = combat.enemies[index];
  const events = [];
  if (!enemy || enemy.dead || combatOver(combat)) return events;
  enemy.block = 0;
  if (enemy.ink > 0) {
    events.push({ kind: 'inkTick', target: index, amount: enemy.ink });
    hurtEnemy(combat, enemy, enemy.ink, events, 'ink');
    enemy.ink -= 1;
    if (enemy.dead) { combat.over = combatOver(combat); return events; }
  }
  const move = enemy.intent;
  const hero = combat.hero;
  if (move.kind === 'attack') {
    let dmg = move.dmg + enemy.strength;
    if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
    const hits = move.hits || 1;
    for (let h = 0; h < hits; h++) {
      hurtHero(combat, dmg, events);
      if (hero.thorns > 0 && !enemy.dead) hurtEnemy(combat, enemy, hero.thorns, events, 'thorns');
      if (combatOver(combat)) break;
    }
  } else if (move.kind === 'defend') {
    enemy.block += move.block;
    events.push({ kind: 'block', target: index, amount: move.block });
  } else if (move.kind === 'buff') {
    enemy.strength += move.str;
    events.push({ kind: 'status', target: index, text: `💪 +${move.str} Strength` });
  } else if (move.kind === 'ink') {
    hero.ink += move.n;
    events.push({ kind: 'status', target: 'hero', text: `🖤 ${move.n} Ink` });
  } else if (move.kind === 'debuff') {
    if (move.weak) hero.weak += move.weak;
    if (move.vuln) hero.vuln += move.vuln;
    const bits = [];
    if (move.weak) bits.push(`🌀 ${move.weak} Weak`);
    if (move.vuln) bits.push(`💔 ${move.vuln} Vulnerable`);
    events.push({ kind: 'status', target: 'hero', text: bits.join('  ') });
  }
  if (enemy.vuln > 0) enemy.vuln -= 1;
  if (enemy.weak > 0) enemy.weak -= 1;
  nextIntent(enemy);
  combat.over = combatOver(combat);
  return events;
}
