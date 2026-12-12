// Run state and map generation. A run is one climb: 15 rows of branching rooms, then the boss.

import { CARDS, REWARD_POOL, RELICS, POTIONS } from "./data.js";
import { Rng } from "./rng.js";

export const ROWS = 15;

export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push({ id: "chart_strike", up: false });
  for (let i = 0; i < 4; i++) deck.push({ id: "ink_guard", up: false });
  deck.push({ id: "survey", up: false });
  return deck;
}

export function cardDef(inst) {
  const base = CARDS[inst.id];
  if (!inst.up || !base.up) return { ...base, upgraded: false };
  return { ...base, ...base.up, upgraded: true };
}

export function cardText(inst) {
  const def = cardDef(inst);
  return def.text.replace(/\{(\w+)\}/g, (_, key) => {
    const val = def[key];
    return val === undefined ? "?" : String(val);
  });
}

function nodeType(rng, row) {
  if (row === 0) return "battle";
  if (row === ROWS - 1) return "rest";
  if (row === 7) return "treasure";
  const roll = rng.next();
  if (row >= 4 && roll < 0.13) return "elite";
  if (roll < 0.52) return "battle";
  if (roll < 0.66) return "event";
  if (roll < 0.79) return "rest";
  if (roll < 0.92) return "shop";
  return "treasure";
}

// Branching map: each row holds 2-4 rooms; edges connect a room to the nearest rooms above.
export function generateMap(rng) {
  const rows = [];
  for (let row = 0; row < ROWS; row++) {
    const count = row === 0 ? 3 : rng.int(2, 4);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      nodes.push({
        id: `r${row}n${i}`, row, col: i, cols: count,
        type: nodeType(rng, row), next: [], done: false,
      });
    }
    rows.push(nodes);
  }
  const boss = { id: "boss", row: ROWS, col: 0, cols: 1, type: "boss", next: [], done: false };
  for (let row = 0; row < ROWS; row++) {
    const above = row === ROWS - 1 ? [boss] : rows[row + 1];
    for (const node of rows[row]) {
      const x = (node.col + 0.5) / node.cols;
      const sorted = [...above].sort((a, b) =>
        Math.abs((a.col + 0.5) / a.cols - x) - Math.abs((b.col + 0.5) / b.cols - x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // every room above must be reachable from somewhere below
    for (const up of above) {
      if (!rows[row].some((n) => n.next.includes(up.id))) {
        const x = (up.col + 0.5) / up.cols;
        const nearest = [...rows[row]].sort((a, b) =>
          Math.abs((a.col + 0.5) / a.cols - x) - Math.abs((b.col + 0.5) / b.cols - x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  return { rows, boss };
}

export function allNodes(map) {
  return [...map.rows.flat(), map.boss];
}

export function newRun(seedText) {
  const rng = new Rng(seedText);
  return {
    seed: seedText,
    rng,
    hp: 72, maxHp: 72, gold: 99,
    deck: starterDeck(),
    relics: [],
    potions: ["ward_draught", null, null],
    map: generateMap(rng),
    at: null,            // current node id, null before entering row 0
    floor: 0,
    kills: 0, elites: 0, cardsPlayed: 0, turns: 0,
    phoenixUsed: false,
    over: false, won: false,
  };
}

export function reachableNodes(run) {
  if (run.at === null) return run.map.rows[0];
  const here = allNodes(run.map).find((n) => n.id === run.at);
  if (!here) return [];
  return here.next.map((id) => allNodes(run.map).find((n) => n.id === id)).filter(Boolean);
}

export function rollCardRewards(rng, count = 3, rareBoost = 0) {
  const picks = [];
  const pool = [...REWARD_POOL];
  while (picks.length < count && pool.length) {
    const roll = rng.next();
    const rarity = roll < 0.05 + rareBoost ? "rare" : roll < 0.38 + rareBoost ? "uncommon" : "common";
    const ofRarity = pool.filter((id) => CARDS[id].rarity === rarity);
    const id = rng.pick(ofRarity.length ? ofRarity : pool);
    picks.push({ id, up: false });
    pool.splice(pool.indexOf(id), 1);
  }
  return picks;
}

export function rollRelic(run) {
  const owned = new Set(run.relics);
  const pool = Object.keys(RELICS).filter((id) => !owned.has(id));
  if (!pool.length) return null;
  return run.rng.pick(pool);
}

export function gainRelic(run, id) {
  if (!id || run.relics.includes(id)) return;
  run.relics.push(id);
  if (id === "heart_of_ash") { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
  if (id === "deep_pockets") {
    run.potions.push(null);
    gainPotion(run, run.rng.pick(Object.keys(POTIONS)));
    gainPotion(run, run.rng.pick(Object.keys(POTIONS)));
  }
}

export function gainPotion(run, id) {
  const slot = run.potions.indexOf(null);
  if (slot === -1) return false;
  run.potions[slot] = id;
  return true;
}

export function scoreRun(run) {
  return run.floor * 40 + run.kills * 25 + run.elites * 120 +
    (run.won ? 600 + run.hp * 4 : 0) + Math.floor(run.gold / 2);
}
