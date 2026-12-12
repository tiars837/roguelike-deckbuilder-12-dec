// Rendering: every screen of the tower as DOM — title, map, combat with
// fanned hand and intent bubbles, rewards, merchant, rest, events, endings.

import { cardCost, cardDef, cardText } from './cards.js';
import { intentView } from './enemies.js';
import { NODE_TYPES, nodeById } from './map.js';
import { RELICS } from './relics.js';

const $ = (sel, root = document) => root.querySelector(sel);

export function el(tag, cls, html) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (html !== undefined) node.innerHTML = html;
  return node;
}

export const HERO_ART = `<svg viewBox="0 0 200 200" width="168" height="168">
  <path d="M100 16 C68 16 56 50 60 88 L50 182 L150 182 L140 88 C144 50 132 16 100 16Z" fill="#1f4a44"/>
  <path d="M100 16 C76 16 64 44 66 74 L134 74 C136 44 124 16 100 16Z" fill="#14302b"/>
  <ellipse cx="100" cy="70" rx="24" ry="28" fill="#e8cfa8"/>
  <circle cx="91" cy="66" r="4" fill="#14201e"/><circle cx="109" cy="66" r="4" fill="#14201e"/>
  <path d="M91 86 Q100 92 109 86" stroke="#14201e" stroke-width="3" fill="none"/>
  <path d="M72 108 L128 108 L120 146 L80 146Z" fill="#7a2d1a"/>
  <path d="M78 118 H122 M80 130 H118" stroke="#f2e3c2" stroke-width="4"/>
  <path d="M60 98 Q30 112 34 140" stroke="#1f4a44" stroke-width="15" fill="none" stroke-linecap="round"/>
  <path d="M140 98 Q168 108 166 132" stroke="#1f4a44" stroke-width="15" fill="none" stroke-linecap="round"/>
  <rect x="152" y="128" width="30" height="40" rx="5" fill="#3a2c10"/>
  <rect x="158" y="136" width="18" height="24" rx="3" fill="#ffd97a"/>
  <circle cx="167" cy="148" r="16" fill="#e8bc55" opacity=".35"/>
</svg>`;

export function renderTopbar(run, handlers) {
  const bar = $('#topbar');
  bar.innerHTML = '';
  bar.appendChild(el('div', 'brand', '⚖️ Ashfall Ledger'));
  if (run) {
    bar.appendChild(el('div', 'stat', `❤️ <b>${Math.max(0, run.hp)}/${run.maxHp}</b>`));
    bar.appendChild(el('div', 'stat', `🪙 <b>${run.gold}</b>`));
    bar.appendChild(el('div', 'stat', `🏯 Floor <b>${run.floor + 1}</b>`));
    const relics = el('div', 'relics');
    for (const id of run.relics) {
      const chip = el('div', 'relic-chip', RELICS[id].glyph);
      chip.dataset.tip = `${RELICS[id].name} — ${RELICS[id].text}`;
      relics.appendChild(chip);
    }
    bar.appendChild(relics);
  }
  bar.appendChild(el('div', 'spacer'));
  if (run) {
    const deckBtn = el('button', 'bar-btn', `🂠 Deck (${run.deck.length})`);
    deckBtn.onclick = () => handlers.onDeck();
    bar.appendChild(deckBtn);
    const mapBtn = el('button', 'bar-btn', '🗺️ Map');
    mapBtn.onclick = () => handlers.onMap();
    bar.appendChild(mapBtn);
  }
  const muteBtn = el('button', 'bar-btn', handlers.muted ? '🔇' : '🔊');
  muteBtn.title = 'Toggle sound (M)';
  muteBtn.onclick = () => handlers.onMute();
  bar.appendChild(muteBtn);
}

export function cardEl(card, hero, opts = {}) {
  const def = cardDef(card);
  const node = el('div', `card ${def.type}${card.upgraded ? ' upgraded' : ''}${opts.unplayable ? ' unplayable' : ''}${opts.selected ? ' selected' : ''}`);
  node.dataset.uid = card.uid;
  if (opts.rot !== undefined) node.style.transform = `rotate(${opts.rot}deg) translateY(${Math.abs(opts.rot) * 2.2}px)`;
  node.innerHTML = `
    <div class="cost">${cardCost(card)}</div>
    <div class="cname">${def.name}${card.upgraded ? '+' : ''}</div>
    <div class="art">${def.glyph}</div>
    <div class="ctype">${def.type}</div>
    <div class="ctext">${cardText(card, hero)}</div>
    <div class="rarity">${def.rarity}</div>
    ${opts.keyHint ? `<div class="key-hint">${opts.keyHint}</div>` : ''}`;
  if (opts.onClick) node.onclick = () => opts.onClick(card);
  return node;
}

function statusChips(entity, isHero) {
  const row = el('div', 'status-row');
  const add = (text, cls, tip) => {
    const chip = el('span', `status-chip ${cls} tip-host`, text);
    chip.dataset.tip = tip;
    row.appendChild(chip);
  };
  if (entity.strength) add(`💪 ${entity.strength}`, 'good', 'Strength: attacks deal that much more damage.');
  if (entity.dexterity) add(`🦶 ${entity.dexterity}`, 'good', 'Dexterity: cards grant that much more Block.');
  if (entity.thorns) add(`🌹 ${entity.thorns}`, 'good', 'Thorns: attackers take that much damage.');
  if (entity.vuln) add(`💔 ${entity.vuln}`, 'bad', 'Vulnerable: takes 50% more attack damage.');
  if (entity.weak) add(`🌀 ${entity.weak}`, 'bad', 'Weak: attacks deal 25% less damage.');
  if (entity.ink) add(`🖤 ${entity.ink}`, 'bad', 'Ink: takes that much damage at turn start, then Ink drops by 1.');
  if (isHero && entity.powers) {
    const p = entity.powers;
    if (p.interest) add(`📈 ${p.interest}`, 'good', 'Compound Interest: gain Strength each turn.');
    if (p.armor) add(`🛡️ ${p.armor}`, 'good', 'Ledger Armor: gain Block each turn.');
    if (p.inkwell) add(`🫙 ${p.inkwell}`, 'good', 'The Inkwell: apply Ink to all enemies each turn.');
    if (p.eye) add(`👁️ ${p.eye}`, 'good', "Auditor's Eye: draw extra cards each turn.");
    if (p.parachute) add(`🪂 ${p.parachute}`, 'good', 'Golden Parachute: heal each turn.');
  }
  return row;
}

function hpBar(hp, maxHp, hero = false) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar"><div class="fill${hero ? ' hero' : ''}" style="width:${pct}%"></div><div class="label">${Math.max(0, hp)} / ${maxHp}</div></div>`;
}

export function renderTitle(handlers, seedText) {
  const screen = $('#screen');
  screen.innerHTML = '';
  const wrap = el('div', 'title-wrap');
  wrap.innerHTML = `
    <div class="seal">⚖️</div>
    <h1>Ashfall <span>Ledger</span></h1>
    <p class="sub">The counting-house drowned with its books unbalanced. You are its last auditor.
    Climb seven floors of clerks, moths and bailiffs, build a deck of debits and clauses,
    and settle the account with the Drowned Director himself.</p>
    <div class="how">
      <div class="how-card"><div class="glyph">🂠</div><h3>Build the deck</h3><p>Win fights, draft one card of three, cut the weak pages at the merchant.</p></div>
      <div class="how-card"><div class="glyph">⚔️</div><h3>Read the intent</h3><p>Every enemy telegraphs its next move. Spend 3 Energy a turn to answer it.</p></div>
      <div class="how-card"><div class="glyph">🗺️</div><h3>Choose the road</h3><p>Elites pay in relics, rest sites heal or upgrade. The boss waits at the top.</p></div>
    </div>`;
  const start = el('button', 'big-btn', 'Begin the Audit');
  start.onclick = () => handlers.onStart();
  wrap.appendChild(start);
  wrap.appendChild(el('div', 'foot', `Click cards or press 1–9 to play them · E ends the turn · M mutes · seed “${seedText}” (add ?seed=word to replay a tower)`));
  screen.appendChild(wrap);
}

export function renderMap(run, handlers, viewOnly = false) {
  const screen = $('#screen');
  screen.innerHTML = '';
  const wrap = el('div', 'map-wrap');
  wrap.appendChild(el('h2', '', '🏯 The Drowned Counting-House'));
  wrap.appendChild(el('div', 'hint', viewOnly ? 'Your road so far. Close to return.' : 'Choose your next room — every road ends at the Director.'));
  const map = run.map;
  const W = 880, H = 560;
  const yFor = (floor) => H - 44 - floor * ((H - 96) / map.floors);
  const open = new Set();
  if (!viewOnly) {
    if (!run.currentNodeId) map.rows[0].forEach((n) => open.add(n.id));
    else {
      const cur = nodeById(map, run.currentNodeId);
      if (cur) cur.children.forEach((id) => open.add(id));
    }
  }
  let svg = `<svg id="map-svg" viewBox="0 0 ${W} ${H}">`;
  for (const row of map.rows) {
    for (const node of row) {
      for (const childId of node.children) {
        const child = nodeById(map, childId);
        const walked = node.done && child.done;
        svg += `<line class="map-edge${walked ? ' walked' : ''}" x1="${node.x * W}" y1="${yFor(node.floor)}" x2="${child.x * W}" y2="${yFor(child.floor)}"/>`;
      }
    }
  }
  for (const row of map.rows) {
    for (const node of row) {
      const isOpen = open.has(node.id);
      const cls = ['map-node', node.type, node.done ? 'done' : '', isOpen ? 'open' : 'locked'].join(' ');
      const r = node.type === 'boss' ? 40 : 27;
      svg += `<g class="${cls}" data-node="${node.id}">
        <circle class="ring" cx="${node.x * W}" cy="${yFor(node.floor)}" r="${r}"/>
        <text x="${node.x * W}" y="${yFor(node.floor) + 1}">${NODE_TYPES[node.type].glyph}</text>
        ${node.id === run.currentNodeId ? `<text x="${node.x * W}" y="${yFor(node.floor) - r - 8}" style="font-size:19px">📍</text>` : ''}
      </g>`;
    }
  }
  svg += '</svg>';
  const holder = el('div', '');
  holder.innerHTML = svg;
  holder.style.display = 'contents';
  wrap.appendChild(holder);
  const legend = el('div', 'legend', Object.entries(NODE_TYPES)
    .map(([k, v]) => `<span>${v.glyph} ${v.label}</span>`).join(''));
  wrap.appendChild(legend);
  if (viewOnly) {
    const close = el('button', 'plain-btn', 'Back');
    close.onclick = () => handlers.onBack();
    wrap.appendChild(close);
  }
  screen.appendChild(wrap);
  wrap.querySelectorAll('.map-node.open').forEach((g) => {
    g.addEventListener('click', () => handlers.onNode(g.dataset.node));
  });
}

export function renderCombat(combat, ui, handlers) {
  const screen = $('#screen');
  screen.innerHTML = '';
  const wrap = el('div', 'combat');
  const hero = combat.hero;

  const arena = el('div', 'arena');
  const heroSide = el('div', 'hero-side');
  heroSide.dataset.target = 'hero';
  heroSide.innerHTML = `<div class="figure">${HERO_ART}</div>
    <div class="name">The Auditor</div>
    <div style="position:relative">${hero.block > 0 ? `<div class="block-chip">🛡️${hero.block}</div>` : ''}${hpBar(hero.hp, hero.maxHp, true)}</div>`;
  heroSide.appendChild(statusChips(hero, true));
  arena.appendChild(heroSide);

  const foes = el('div', 'foes');
  combat.enemies.forEach((enemy, i) => {
    const view = intentView(enemy);
    const foe = el('div', `foe${enemy.dead ? ' dead' : ''}${ui.selected !== null && !enemy.dead ? ' targetable' : ''}`);
    foe.dataset.target = String(i);
    foe.innerHTML = `
      <div class="intent ${view.cls}" title="${view.label}"><span>${view.icon}</span><span class="n">${view.n}</span></div>
      <div class="figure" style="width:${enemy.size}px">${enemy.art}</div>
      <div class="name">${enemy.name}</div>
      <div style="position:relative">${enemy.block > 0 ? `<div class="block-chip">🛡️${enemy.block}</div>` : ''}${hpBar(enemy.hp, enemy.maxHp)}</div>`;
    foe.appendChild(statusChips(enemy, false));
    if (!enemy.dead) foe.onclick = () => handlers.onEnemy(i);
    foes.appendChild(foe);
  });
  arena.appendChild(foes);
  wrap.appendChild(arena);

  wrap.appendChild(el('div', 'turn-banner', ui.banner || `Turn ${combat.turn}`));
  if (ui.selected !== null) wrap.appendChild(el('div', 'target-hint', 'Choose a target — or click the card again to cancel'));

  const hud = el('div', 'hud');
  hud.innerHTML = `
    <div class="energy-orb"><div><div class="big">${combat.energy}/${combat.maxEnergy}</div><div class="small">Energy</div></div></div>
    <div class="pile draw"><div class="count">${combat.drawPile.length}</div><div>Draw</div></div>
    <div class="pile discard"><div class="count">${combat.discardPile.length}</div><div>Discard</div></div>
    <div class="pile exhaust"><div class="count">${combat.exhaustPile.length}</div><div>Exhaust</div></div>`;
  const hand = el('div', 'hand');
  const n = combat.hand.length;
  combat.hand.forEach((card, i) => {
    const rot = n > 1 ? (i - (n - 1) / 2) * 4.2 : 0;
    hand.appendChild(cardEl(card, hero, {
      rot,
      keyHint: i + 1,
      unplayable: cardCost(card) > combat.energy,
      selected: ui.selected === i,
      onClick: () => handlers.onCard(i),
    }));
  });
  hud.appendChild(hand);
  const endBtn = el('button', 'end-turn', 'End Turn ⏭️');
  endBtn.disabled = ui.busy || !!combat.over;
  endBtn.onclick = () => handlers.onEndTurn();
  hud.appendChild(endBtn);
  wrap.appendChild(hud);
  screen.appendChild(wrap);
}

export function renderReward(run, rewards, handlers, title = 'Victory — the account settles') {
  const screen = $('#screen');
  screen.innerHTML = '';
  const wrap = el('div', 'panel-wrap');
  wrap.appendChild(el('h2', 'screen-title', `🏆 ${title}`));
  if (rewards.gold > 0) wrap.appendChild(el('div', 'gold-line', `🪙 +${rewards.gold} gold`));
  if (rewards.relic) {
    wrap.appendChild(el('div', 'sub', `${RELICS[rewards.relic].glyph} <b>${RELICS[rewards.relic].name}</b> — ${RELICS[rewards.relic].text}`));
  }
  wrap.appendChild(el('div', 'sub', 'Add one card to your deck:'));
  const row = el('div', 'choice-row');
  for (const defId of rewards.cards) {
    row.appendChild(cardEl({ uid: -1, defId, upgraded: false }, null, { onClick: () => handlers.onPick(defId) }));
  }
  wrap.appendChild(row);
  const skip = el('button', 'skip-btn', 'Skip — keep the deck lean');
  skip.onclick = () => handlers.onSkip();
  wrap.appendChild(skip);
  screen.appendChild(wrap);
}

export function renderShop(run, stock, handlers) {
  const screen = $('#screen');
  screen.innerHTML = '';
  const wrap = el('div', 'panel-wrap');
  wrap.appendChild(el('h2', 'screen-title', '⚖️ The Merchant of Small Hours'));
  wrap.appendChild(el('div', 'sub', `“Everything must go. The water is rising.” &nbsp;·&nbsp; You hold <b style="color:var(--brass-2)">🪙 ${run.gold}</b>`));
  const row = el('div', 'choice-row');
  stock.cards.forEach((item, i) => {
    const holder = el('div', 'shop-item');
    if (item.sold) holder.appendChild(el('div', 'sold', 'sold'));
    else {
      holder.appendChild(cardEl({ uid: -1, defId: item.defId, upgraded: false }, null, { onClick: () => handlers.onBuyCard(i) }));
      holder.appendChild(el('div', `price-tag${run.gold < item.price ? ' cant' : ''}`, `🪙 ${item.price}`));
    }
    row.appendChild(holder);
  });
  if (stock.relic) {
    const holder = el('div', 'shop-item');
    if (stock.relic.sold) holder.appendChild(el('div', 'sold', 'sold'));
    else {
      const box = el('div', 'how-card', `<div class="glyph">${RELICS[stock.relic.id].glyph}</div><h3>${RELICS[stock.relic.id].name}</h3><p>${RELICS[stock.relic.id].text}</p>`);
      box.style.cursor = 'pointer';
      box.style.minHeight = '232px';
      box.onclick = () => handlers.onBuyRelic();
      holder.appendChild(box);
      holder.appendChild(el('div', `price-tag${run.gold < stock.relic.price ? ' cant' : ''}`, `🪙 ${stock.relic.price}`));
    }
    row.appendChild(holder);
  }
  wrap.appendChild(row);
  const actions = el('div', 'choice-row');
  const remove = el('button', 'plain-btn', `🗑️ Remove a card — 🪙 ${stock.removePrice}`);
  remove.disabled = stock.removeUsed || run.gold < stock.removePrice;
  remove.onclick = () => handlers.onRemove();
  actions.appendChild(remove);
  const leave = el('button', 'plain-btn', 'Leave the merchant →');
  leave.onclick = () => handlers.onLeave();
  actions.appendChild(leave);
  wrap.appendChild(actions);
  screen.appendChild(wrap);
}

export function renderRest(run, handlers) {
  const screen = $('#screen');
  screen.innerHTML = '';
  const heal = Math.floor(run.maxHp * 0.3);
  const wrap = el('div', 'panel-wrap');
  wrap.innerHTML = `
    <div style="font-size:72px">🔥</div>
    <h2 class="screen-title">A Dry Landing</h2>
    <p class="sub">A brazier burns above the waterline, and someone has left a kettle, a whetstone
    and a chair that only squeaks a little. The tower can wait one breath.</p>`;
  const row = el('div', 'choice-row');
  const rest = el('button', 'big-btn', `Rest — heal ${heal} HP`);
  rest.onclick = () => handlers.onRest();
  row.appendChild(rest);
  const smith = el('button', 'big-btn', 'Upgrade a card');
  smith.onclick = () => handlers.onUpgrade();
  row.appendChild(smith);
  wrap.appendChild(row);
  screen.appendChild(wrap);
}

export function renderEvent(run, event, handlers) {
  const screen = $('#screen');
  screen.innerHTML = '';
  const wrap = el('div', 'panel-wrap');
  const box = el('div', 'event-box');
  box.innerHTML = `<div class="glyph">${event.glyph}</div>
    <h2 class="screen-title" style="text-align:center">${event.title}</h2>
    <p>${event.body}</p>`;
  const choices = el('div', 'event-choices');
  event.choices.forEach((choice, i) => {
    const btn = el('button', 'event-choice', `<b>${choice.label}.</b> ${choice.detail}`);
    btn.disabled = choice.needs ? !choice.needs(run) : false;
    btn.onclick = () => handlers.onChoice(i);
    choices.appendChild(btn);
  });
  box.appendChild(choices);
  wrap.appendChild(box);
  screen.appendChild(wrap);
}

export function renderEventResult(text, handlers) {
  const screen = $('#screen');
  screen.innerHTML = '';
  const wrap = el('div', 'panel-wrap');
  wrap.innerHTML = `<div style="font-size:60px">🕯️</div><p class="sub" style="font-size:19px">${text}</p>`;
  const btn = el('button', 'big-btn', 'Climb on →');
  btn.onclick = () => handlers.onContinue();
  wrap.appendChild(btn);
  screen.appendChild(wrap);
}

export function renderTreasure(run, relicId, handlers) {
  const screen = $('#screen');
  screen.innerHTML = '';
  const wrap = el('div', 'panel-wrap');
  wrap.innerHTML = `<div style="font-size:76px">🎁</div>
    <h2 class="screen-title">A Waterproof Strongbox</h2>
    ${relicId
      ? `<p class="sub">${RELICS[relicId].glyph} <b>${RELICS[relicId].name}</b> — ${RELICS[relicId].text}</p>`
      : '<p class="sub">Inside: 60 gold, neatly stacked, only slightly haunted.</p>'}`;
  const btn = el('button', 'big-btn', 'Take it and climb →');
  btn.onclick = () => handlers.onContinue();
  wrap.appendChild(btn);
  screen.appendChild(wrap);
}

export function renderEnd(run, score, handlers) {
  const screen = $('#screen');
  screen.innerHTML = '';
  const won = run.over === 'win';
  const wrap = el('div', 'end-wrap');
  wrap.innerHTML = `
    <div class="seal">${won ? '👑' : '🌊'}</div>
    <h1>${won ? 'The Books Balance' : 'The Ledger Closes'}</h1>
    <p class="sub">${won
      ? 'The Drowned Director signs the final page with a hand like wet paper, and the water, for the first time in a century, begins to recede. Every debt is settled. Yours most of all.'
      : `The ink takes another auditor on floor ${score.floor}. Somewhere above, a bell tolls the hour, and the counting goes on without you.`}</p>
    <div class="score-grid">
      <div class="score-cell"><div class="v">${score.score}</div><div class="k">Score</div></div>
      <div class="score-cell"><div class="v">${score.floor}</div><div class="k">Floor reached</div></div>
      <div class="score-cell"><div class="v">${score.fights}</div><div class="k">Fights won</div></div>
      <div class="score-cell"><div class="v">${score.elites}</div><div class="k">Elites felled</div></div>
      <div class="score-cell"><div class="v">${score.deckSize}</div><div class="k">Cards in deck</div></div>
      <div class="score-cell"><div class="v">${score.relics}</div><div class="k">Relics</div></div>
    </div>`;
  const again = el('button', 'big-btn', 'Audit Another Tower');
  again.onclick = () => handlers.onAgain();
  wrap.appendChild(again);
  wrap.appendChild(el('div', 'foot', `seed “${run.seedText}”`));
  screen.appendChild(wrap);
}

export function showDeckModal(title, cards, opts = {}) {
  const modal = $('#modal');
  modal.innerHTML = '';
  const box = el('div', 'modal-box');
  box.appendChild(el('h2', '', title));
  const grid = el('div', 'deck-grid');
  const sorted = cards.slice().sort((a, b) => cardDef(a).name.localeCompare(cardDef(b).name));
  for (const card of sorted) {
    const node = cardEl(card, opts.hero || null, {
      onClick: opts.onPick ? () => opts.onPick(card) : null,
    });
    if (opts.onPick) node.classList.add('pickable');
    grid.appendChild(node);
  }
  box.appendChild(grid);
  if (!opts.noClose) {
    const close = el('button', 'plain-btn modal-close', 'Close');
    close.onclick = closeModal;
    box.appendChild(close);
  }
  modal.appendChild(box);
  modal.classList.remove('hidden');
  modal.onclick = (e) => { if (e.target === modal && !opts.noClose) closeModal(); };
}

export function closeModal() {
  const modal = $('#modal');
  modal.classList.add('hidden');
  modal.innerHTML = '';
}

let toastTimer = 0;
export function toast(text) {
  const node = $('#toast');
  node.textContent = text;
  node.classList.remove('hidden');
  node.style.opacity = '1';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { node.style.opacity = '0'; }, 2100);
}
