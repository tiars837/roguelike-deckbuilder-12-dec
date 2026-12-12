// Boot and screen flow: title → map → rooms → boss, with combat playback,
// keyboard play, and ?shot= scenes that stage real states for screenshots.

import { makeRng, randomSeedText } from './rng.js';
import { makeCard } from './cards.js';
import { nodeById } from './map.js';
import { startCombat, startPlayerTurn, playCard, canPlay, endPlayerTurn, enemyAct, combatOver } from './combat.js';
import { newRun, fightForNode, fightRewards, gainRelic, shopStock, buyCard, rollEvent, runScore } from './run.js';
import { rollRelic } from './relics.js';
import * as R from './render.js';
import { initFx, burst, floatText, shakeStage, centerOf } from './fx.js';
import { sfx, setMuted, isMuted } from './audio.js';

const params = new URLSearchParams(location.search);
const state = {
  screen: 'title',
  seedText: params.get('seed') || randomSeedText(),
  rng: null, run: null, combat: null,
  ui: { selected: null, busy: false, banner: '' },
  rewards: null, stock: null, event: null, node: null,
  mapReturn: null,
};
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function topbar() {
  R.renderTopbar(state.run, {
    muted: isMuted(),
    onMute() { setMuted(!isMuted()); topbar(); },
    onDeck() { if (state.run) R.showDeckModal(`🂠 Your Deck (${state.run.deck.length})`, state.run.deck); },
    onMap() {
      if (!state.run || state.screen === 'map') return;
      state.mapReturn = state.screen;
      state.screen = 'mapview';
      R.renderMap(state.run, { onBack: backFromMapView }, true);
    },
  });
}

function backFromMapView() {
  state.screen = state.mapReturn || 'map';
  if (state.screen === 'combat') drawCombat();
  else if (state.screen === 'map') drawMap();
  else if (state.screen === 'shop') drawShop();
  else drawMap();
}

function drawTitle() {
  state.screen = 'title';
  topbar();
  R.renderTitle({ onStart: startRun }, state.seedText);
}

function startRun() {
  sfx.power();
  state.rng = makeRng(state.seedText);
  state.run = newRun(state.rng, state.seedText);
  drawMap();
}

function drawMap() {
  state.screen = 'map';
  state.combat = null;
  topbar();
  R.renderMap(state.run, { onNode: enterNode });
}

function enterNode(nodeId) {
  const run = state.run;
  const node = nodeById(run.map, nodeId);
  if (!node) return;
  sfx.click();
  state.node = node;
  run.currentNodeId = nodeId;
  run.floor = node.floor;
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    beginCombat(fightForNode(run, node, state.rng));
  } else if (node.type === 'shop') {
    state.stock = shopStock(run, state.rng);
    drawShop();
  } else if (node.type === 'rest') {
    state.screen = 'rest';
    topbar();
    R.renderRest(run, {
      onRest() {
        const heal = Math.floor(run.maxHp * 0.3);
        run.hp = Math.min(run.maxHp, run.hp + heal);
        sfx.heal();
        R.toast(`🔥 Rested. Healed ${heal} HP.`);
        finishNode();
      },
      onUpgrade() {
        const plain = run.deck.filter((c) => !c.upgraded);
        if (!plain.length) { R.toast('Every card is already upgraded.'); return; }
        R.showDeckModal('🔨 Choose a card to upgrade', plain, {
          noClose: true,
          onPick(card) {
            card.upgraded = true;
            sfx.power();
            R.closeModal();
            R.toast(`🔨 Upgraded!`);
            finishNode();
          },
        });
      },
    });
  } else if (node.type === 'event') {
    state.event = rollEvent(state.rng);
    state.screen = 'event';
    topbar();
    R.renderEvent(run, state.event, {
      onChoice(i) {
        const text = state.event.choices[i].apply(run, state.rng);
        sfx.coin();
        if (run.hp <= 0) { run.over = 'lose'; drawEnd(); return; }
        topbar();
        R.renderEventResult(text, { onContinue: finishNode });
      },
    });
  } else if (node.type === 'treasure') {
    const relicId = rollRelic(state.rng, run.relics);
    if (relicId) gainRelic(run, relicId);
    else run.gold += 60;
    state.screen = 'treasure';
    topbar();
    R.renderTreasure(run, relicId, { onContinue: finishNode });
  }
}

function finishNode() {
  if (state.node) state.node.done = true;
  topbar();
  drawMap();
}

function drawShop() {
  state.screen = 'shop';
  topbar();
  R.renderShop(state.run, state.stock, {
    onBuyCard(i) {
      if (buyCard(state.run, state.stock, i)) { sfx.coin(); drawShop(); }
      else R.toast('Not enough gold.');
    },
    onBuyRelic() {
      const item = state.stock.relic;
      if (item && !item.sold && state.run.gold >= item.price) {
        state.run.gold -= item.price;
        item.sold = true;
        gainRelic(state.run, item.id);
        sfx.power();
        drawShop();
      } else R.toast('Not enough gold.');
    },
    onRemove() {
      R.showDeckModal('🗑️ Choose a card to remove', state.run.deck, {
        onPick(card) {
          const idx = state.run.deck.indexOf(card);
          if (idx >= 0) state.run.deck.splice(idx, 1);
          state.run.gold -= state.stock.removePrice;
          state.stock.removeUsed = true;
          sfx.card();
          R.closeModal();
          drawShop();
        },
      });
    },
    onLeave: finishNode,
  });
}

// ---------- combat ----------

function beginCombat(enemyIds) {
  state.combat = startCombat(state.run, enemyIds, state.rng, state.node ? state.node.floor : 1);
  state.ui = { selected: null, busy: true, banner: state.node && state.node.type === 'boss' ? '👁️ The Drowned Director' : '⚔️ Combat' };
  state.screen = 'combat';
  topbar();
  drawCombat();
  setTimeout(async () => {
    await playEvents(startPlayerTurn(state.combat));
    state.ui.busy = false;
    state.ui.banner = '';
    drawCombat();
  }, 420);
}

function drawCombat() {
  R.renderCombat(state.combat, state.ui, {
    onCard: clickCard,
    onEnemy: clickEnemy,
    onEndTurn: endTurn,
  });
}

function targetEl(target) {
  return document.querySelector(`[data-target="${target}"]`);
}

async function playEvents(events) {
  for (const ev of events) {
    if (ev.kind === 'dmg') {
      const el = targetEl(ev.target);
      if (el) {
        const c = centerOf(el);
        if (ev.amount > 0) {
          floatText(c.x, c.y - 40, `-${ev.amount}`, ev.target === 'hero' ? '#ff9d94' : '#ffe1a8', ev.amount >= 14 ? 46 : 34);
          burst(c.x, c.y, ev.target === 'hero' ? '#d64541' : '#e8bc55', ev.amount >= 14 ? 26 : 15);
          if (ev.target === 'hero') { shakeStage(ev.amount >= 12 ? 8 : 4); sfx.hit(); }
          else { el.classList.add('hit'); sfx.hit(); }
        } else if (ev.blocked > 0) {
          floatText(c.x, c.y - 40, `🛡️ blocked`, '#a8d8ea', 22);
          sfx.block();
        }
      }
      drawCombat();
      await sleep(300);
    } else if (ev.kind === 'block') {
      const el = targetEl(ev.target);
      if (el) { const c = centerOf(el); floatText(c.x, c.y - 46, `🛡️ +${ev.amount}`, '#a8d8ea', 25); }
      sfx.block();
      drawCombat();
      await sleep(200);
    } else if (ev.kind === 'heal') {
      const el = targetEl(ev.target);
      if (el && ev.amount > 0) { const c = centerOf(el); floatText(c.x, c.y - 46, `+${ev.amount} ❤️`, '#b7e4a8', 27); burst(c.x, c.y, '#7fb069', 12, 2.6); }
      drawCombat();
      await sleep(200);
    } else if (ev.kind === 'status') {
      const targets = ev.target === 'all'
        ? state.combat.enemies.map((e, i) => i).filter((i) => !state.combat.enemies[i].dead)
        : [ev.target];
      for (const t of targets) {
        const el = targetEl(t);
        if (el) { const c = centerOf(el); floatText(c.x, c.y - 66, ev.text, '#e8dcc0', 21); }
      }
      drawCombat();
      await sleep(240);
    } else if (ev.kind === 'inkTick') {
      const el = targetEl(ev.target);
      if (el) { const c = centerOf(el); floatText(c.x, c.y - 66, `🖤 Ink`, '#cdb2f2', 23); }
      await sleep(180);
    } else if (ev.kind === 'death') {
      const el = targetEl(ev.target);
      if (el) { const c = centerOf(el); burst(c.x, c.y, '#b9d2c9', 30, 5); }
      sfx.death();
      drawCombat();
      await sleep(380);
    } else if (ev.kind === 'shuffle') {
      R.toast('🂠 Discard shuffled into draw pile');
      await sleep(160);
    }
  }
}

async function clickCard(index) {
  const combat = state.combat;
  if (!combat || state.ui.busy || combat.over) return;
  const card = combat.hand[index];
  if (!card) return;
  if (!canPlay(combat, card)) { R.toast('Not enough Energy ⚡'); return; }
  const { cardDef } = await import('./cards.js');
  const def = cardDef(card);
  if (def.target === 'enemy') {
    const alive = combat.enemies.filter((e) => !e.dead);
    if (alive.length === 1) { await playAt(index, combat.enemies.indexOf(alive[0])); return; }
    state.ui.selected = state.ui.selected === index ? null : index;
    sfx.click();
    drawCombat();
    return;
  }
  await playAt(index, null);
}

async function clickEnemy(index) {
  if (state.ui.selected === null || state.ui.busy) return;
  const handIndex = state.ui.selected;
  state.ui.selected = null;
  await playAt(handIndex, index);
}

async function playAt(handIndex, targetIndex) {
  const combat = state.combat;
  state.ui.busy = true;
  state.ui.selected = null;
  const cardEl = document.querySelectorAll('.hand .card')[handIndex];
  if (cardEl) cardEl.classList.add('playing');
  sfx.card();
  await sleep(240);
  const events = playCard(combat, handIndex, targetIndex);
  drawCombat();
  await playEvents(events);
  state.ui.busy = false;
  drawCombat();
  if (combat.over) await settleCombat();
}

async function endTurn() {
  const combat = state.combat;
  if (!combat || state.ui.busy || combat.over) return;
  state.ui.busy = true;
  state.ui.selected = null;
  sfx.turn();
  endPlayerTurn(combat);
  state.ui.banner = '🌊 Enemy turn';
  drawCombat();
  await sleep(380);
  for (let i = 0; i < combat.enemies.length; i++) {
    if (combat.enemies[i].dead || combatOver(combat)) continue;
    const events = enemyAct(combat, i);
    drawCombat();
    await playEvents(events);
    await sleep(160);
  }
  if (combat.over) { state.ui.busy = false; await settleCombat(); return; }
  state.ui.banner = `Turn ${combat.turn + 1}`;
  drawCombat();
  await sleep(300);
  await playEvents(startPlayerTurn(combat));
  state.ui.banner = '';
  state.ui.busy = false;
  drawCombat();
  if (combat.over) await settleCombat();
}

async function settleCombat() {
  const run = state.run;
  const combat = state.combat;
  await sleep(650);
  run.hp = Math.max(0, combat.hero.hp);
  if (combat.over === 'lose') {
    run.over = 'lose';
    sfx.lose();
    drawEnd();
    return;
  }
  run.fightsWon += 1;
  if (state.node && state.node.type === 'elite') run.elitesWon += 1;
  if (run.relics.includes('anchor')) run.hp = Math.min(run.maxHp, run.hp + 6);
  if (state.node && state.node.type === 'boss') {
    run.over = 'win';
    sfx.win();
    drawEnd();
    return;
  }
  sfx.win();
  state.rewards = fightRewards(run, state.node || { type: 'fight' }, state.rng);
  run.gold += state.rewards.gold;
  if (state.rewards.relic) gainRelic(run, state.rewards.relic);
  state.screen = 'reward';
  topbar();
  R.renderReward(run, state.rewards, {
    onPick(defId) {
      run.deck.push(makeCard(defId));
      run.cardsTaken += 1;
      sfx.coin();
      finishNode();
    },
    onSkip: finishNode,
  });
}

function drawEnd() {
  state.screen = 'end';
  topbar();
  R.renderEnd(state.run, runScore(state.run), {
    onAgain() {
      state.seedText = randomSeedText();
      state.run = null;
      state.combat = null;
      drawTitle();
    },
  });
}

// ---------- keyboard ----------

addEventListener('keydown', (e) => {
  if (e.key === 'm' || e.key === 'M') { setMuted(!isMuted()); topbar(); return; }
  if (state.screen !== 'combat' || !state.combat) return;
  if (e.key >= '1' && e.key <= '9') clickCard(Number(e.key) - 1);
  else if (e.key === 'e' || e.key === 'E' || e.key === ' ') { e.preventDefault(); endTurn(); }
  else if (e.key === 'Escape') { state.ui.selected = null; R.closeModal(); drawCombat(); }
});

// ---------- screenshot scenes (?shot=combat|map|reward|boss) ----------

function stageShot(kind) {
  state.rng = makeRng(state.seedText);
  const run = newRun(state.rng, state.seedText);
  state.run = run;
  run.gold = 187;
  run.hp = 54;
  run.floor = 3;
  gainRelic(run, 'abacus');
  gainRelic(run, 'quill');
  gainRelic(run, 'keyring');
  for (const id of ['foreclosure', 'doubleEntry', 'escrow', 'compoundInterest', 'inkFlood', 'blitzAudit']) {
    run.deck.push(makeCard(id));
  }
  if (kind === 'map') {
    const path = [run.map.rows[0][1], run.map.rows[1][1], run.map.rows[2][2], run.map.rows[3][1]];
    path.forEach((n) => { n.done = true; });
    run.currentNodeId = path[path.length - 1].id;
    run.floor = 3;
    drawMap();
    return;
  }
  if (kind === 'reward') {
    state.rewards = { gold: 68, cards: ['hostileTakeover', 'compoundInterest', 'inkFlood'], relic: 'monocle' };
    gainRelic(run, 'monocle');
    state.screen = 'reward';
    topbar();
    R.renderReward(run, state.rewards, { onPick() {}, onSkip() {} }, 'Elite felled — the Vault Warden pays');
    return;
  }
  const boss = kind === 'boss';
  state.node = { type: boss ? 'boss' : 'fight', floor: boss ? 7 : 3 };
  run.floor = boss ? 7 : 3;
  const combat = startCombat(run, boss ? ['director'] : ['bailiff', 'inkSprite'], state.rng, run.floor);
  state.combat = combat;
  state.screen = 'combat';
  startPlayerTurn(combat);
  combat.turn = boss ? 4 : 3;
  combat.hero.block = 11;
  combat.hero.strength = 2;
  combat.hero.powers.interest = 1;
  combat.hero.powers.armor = 4;
  combat.energy = 3;
  combat.hand = boss
    ? ['finalNotice', 'escrow', 'doubleEntry', 'liquidity', 'auditTrail'].map((id) => makeCard(id, id === 'escrow'))
    : ['foreclosure', 'doubleEntry', 'collateral', 'redInk', 'audit'].map((id) => makeCard(id, id === 'foreclosure'));
  combat.enemies.forEach((enemy, i) => {
    enemy.hp = Math.round(enemy.maxHp * (boss ? 0.62 : i === 0 ? 0.58 : 0.8));
    enemy.vuln = boss ? 2 : i === 0 ? 2 : 0;
    enemy.ink = boss ? 6 : i === 1 ? 4 : 2;
  });
  state.ui = { selected: null, busy: false, banner: boss ? '👁️ The Drowned Director' : '' };
  topbar();
  drawCombat();
}

initFx();
const shot = params.get('shot');
if (shot) stageShot(shot);
else drawTitle();
