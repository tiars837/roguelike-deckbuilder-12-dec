// Run state: the auditor, their deck, gold, relics and place on the map,
// plus the merchant's stock and the tower's strange little events.

import { starterDeck, rollCardRewards, cardPrice, makeCard } from './cards.js';
import { generateMap } from './map.js';
import { rollRelic, relicPrice } from './relics.js';
import { NORMAL_FIGHTS, ELITE_FIGHTS } from './enemies.js';

export function newRun(rng, seedText) {
  return {
    seedText,
    hp: 80, maxHp: 80, gold: 99,
    deck: starterDeck(),
    relics: [],
    map: generateMap(rng),
    currentNodeId: null,
    floor: 0,
    fightsWon: 0, elitesWon: 0, cardsTaken: 0,
    startedAt: Date.now(),
    over: null,
  };
}

export function fightForNode(run, node, rng) {
  if (node.type === 'boss') return ['director'];
  if (node.type === 'elite') return rng.pick(ELITE_FIGHTS).slice();
  // Gentler openers on the first floor, meaner pairs higher up.
  const pool = node.floor === 0
    ? NORMAL_FIGHTS.slice(0, 4)
    : node.floor <= 2 ? NORMAL_FIGHTS.slice(0, 7) : NORMAL_FIGHTS;
  return rng.pick(pool).slice();
}

export function fightRewards(run, node, rng) {
  const base = node.type === 'elite' ? rng.int(55, 80) : node.type === 'boss' ? 0 : rng.int(18, 34);
  const gold = run.relics.includes('coinPurse') ? Math.round(base * 1.25) : base;
  return {
    gold,
    cards: rollCardRewards(rng, 3),
    relic: node.type === 'elite' ? rollRelic(rng, run.relics) : null,
  };
}

export function gainRelic(run, relicId) {
  if (!relicId || run.relics.includes(relicId)) return;
  run.relics.push(relicId);
  if (relicId === 'heart') {
    run.maxHp += 12;
    run.hp = Math.min(run.maxHp, run.hp + 12);
  }
}

export function shopStock(run, rng) {
  const cardIds = rollCardRewards(rng, 4);
  const relicId = rollRelic(rng, run.relics);
  return {
    cards: cardIds.map((id) => ({ defId: id, price: cardPrice(id), sold: false })),
    relic: relicId ? { id: relicId, price: relicPrice(), sold: false } : null,
    removePrice: 75,
    removeUsed: false,
  };
}

export function buyCard(run, stock, index) {
  const item = stock.cards[index];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price;
  item.sold = true;
  run.deck.push(makeCard(item.defId));
  run.cardsTaken += 1;
  return true;
}

export const EVENTS = [
  {
    id: 'fountain', glyph: '⛲', title: 'The Ink Fountain',
    body: 'A fountain bubbles with sweet black ink. Generations of clerks have drunk here and sworn it tastes of cherries and overtime. Your reflection in it is already drinking.',
    choices: [
      { label: 'Drink deep', detail: 'Heal 18 HP. Gain 1 Vulnerable in your next fight… no — the ink is kind. Just heal.', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 18); return 'It tastes of cherries. You feel restored.'; } },
      { label: 'Bottle some ink', detail: 'Gain a Red Ink card and 30 gold.', apply(run) { run.deck.push(makeCard('redInk')); run.gold += 30; return 'The bottle hums faintly in your pack.'; } },
      { label: 'Walk away', detail: 'Nothing happens.', apply() { return 'Your reflection waves goodbye, a half-second late.'; } },
    ],
  },
  {
    id: 'beggar', glyph: '🧎', title: 'The Retired Bailiff',
    body: 'An old bailiff sits by a cold brazier, polishing a bell that no longer rings. "Spare some scrip for a man the tower forgot? I can teach you the old shortcuts."',
    choices: [
      { label: 'Give 40 gold', detail: 'Lose 40 gold. Upgrade a random card.', needs: (run) => run.gold >= 40,
        apply(run, rng) {
          run.gold -= 40;
          const plain = run.deck.filter((c) => !c.upgraded);
          if (plain.length) rng.pick(plain).upgraded = true;
          return 'He rings the silent bell once. Something in your ledger sharpens.';
        } },
      { label: 'Give 15 gold', detail: 'Lose 15 gold. Heal 10 HP.', needs: (run) => run.gold >= 15,
        apply(run) { run.gold -= 15; run.hp = Math.min(run.maxHp, run.hp + 10); return 'He shares his soup. It is mostly water, and entirely kind.'; } },
      { label: 'Keep walking', detail: 'Nothing happens.', apply() { return 'The bell does not ring. It does not need to.'; } },
    ],
  },
  {
    id: 'vault', glyph: '🚪', title: 'The Unlocked Vault',
    body: 'A vault door stands ajar, breathing cold air and the smell of old money. Something inside is counting, slowly, and it has just reached your number.',
    choices: [
      { label: 'Reach inside', detail: 'Gain 90 gold. Lose 8 HP.', apply(run) { run.gold += 90; run.hp -= 8; return 'Teeth, or hinges. Either way, you are richer and bleeding.'; } },
      { label: 'Take the small box', detail: 'Gain a random relic.', apply(run, rng) { const id = rollRelic(rng, run.relics); gainRelic(run, id); return id ? 'Inside: a keepsake, still warm.' : 'Inside: dust, arranged like a signature.'; } },
      { label: 'Close it gently', detail: 'Heal 8 HP.', apply(run) { run.hp = Math.min(run.maxHp, run.hp + 8); return 'The counting stops. The quiet is a kind of payment.'; } },
    ],
  },
  {
    id: 'shrine', glyph: '🕯️', title: 'Shrine of the First Auditor',
    body: 'Candles burn in a ring of abacuses. The First Auditor is said to still balance the tower\'s books from beyond the flood, and to dislike sloppy ledgers.',
    choices: [
      { label: 'Offer a card', detail: 'Remove a random card from your deck. Heal 12 HP.',
        apply(run, rng) {
          if (run.deck.length > 5) run.deck.splice(Math.floor(rng.next() * run.deck.length), 1);
          run.hp = Math.min(run.maxHp, run.hp + 12);
          return 'A page flutters into the candlelight and is gone. The ledger feels lighter.';
        } },
      { label: 'Pray for strength', detail: 'Gain a Golden Ledger card.', apply(run) { run.deck.push(makeCard('goldenLedger')); return 'Gold leaf settles on your shoulders like snow.'; } },
      { label: 'Leave an offering of 25 gold', detail: 'Lose 25 gold. Gain a random relic.', needs: (run) => run.gold >= 25,
        apply(run, rng) { run.gold -= 25; const id = rollRelic(rng, run.relics); gainRelic(run, id); return id ? 'The candles bow. Something brass rolls to your feet.' : 'The candles bow. Nothing rolls anywhere.'; } },
    ],
  },
];

export function rollEvent(rng) { return rng.pick(EVENTS); }

export function runScore(run) {
  const minutes = Math.max(1, Math.round((Date.now() - run.startedAt) / 60000));
  return {
    floor: run.floor + 1,
    fights: run.fightsWon,
    elites: run.elitesWon,
    deckSize: run.deck.length,
    gold: run.gold,
    relics: run.relics.length,
    minutes,
    score: run.fightsWon * 100 + run.elitesWon * 250 + run.floor * 60 + run.gold + (run.over === 'win' ? 1000 : 0),
  };
}
