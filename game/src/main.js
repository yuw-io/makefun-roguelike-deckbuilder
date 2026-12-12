// Ashen Atlas — boot, screen flow, input, effects, and the greedy bot used to playtest balance.

import { CARDS, EVENTS, POTIONS, RELICS } from "./data.js";
import {
  newRun, reachableNodes, allNodes, rollCardRewards, rollRelic, gainRelic,
  gainPotion, scoreRun, cardDef,
} from "./state.js";
import {
  startCombat, playCard, endTurn, cardNeedsTarget, combatRewards, applyPotion, livingEnemies,
} from "./combat.js";
import {
  combatHtml, mapHtml, titleHtml, rewardHtml, shopHtml, eventHtml, restHtml,
  treasureHtml, endHtml, deckOverlayHtml, helpOverlayHtml,
} from "./render.js";
import { sfx, setMuted, isMuted } from "./audio.js";
import { randomSeedText } from "./rng.js";

const app = document.getElementById("app");
const stage = document.getElementById("stage");
const floaters = document.getElementById("floaters");
const toastEl = document.getElementById("toast");
const statusEl = document.getElementById("status");

const ui = {
  screen: "title", seed: randomSeedText(), muted: false,
  selected: null, needsTarget: false, banner: null, overlay: null, busy: false,
};
let run = null;
let combat = null;
let reward = null;
let shop = null;
let currentEvent = null;
let pendingPotion = null;

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  stage.style.transform = `translate(-50%,-50%) scale(${scale})`;
}
window.addEventListener("resize", fitStage);
fitStage();

// drifting embers behind everything
(function embers() {
  const canvas = document.getElementById("embers");
  const ctx = canvas.getContext("2d");
  let motes = [];
  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    motes = Array.from({ length: 70 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      r: 0.8 + Math.random() * 2.2, vy: -0.14 - Math.random() * 0.4,
      vx: (Math.random() - 0.5) * 0.24, a: 0.25 + Math.random() * 0.6,
    }));
  }
  window.addEventListener("resize", resize);
  resize();
  (function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const m of motes) {
      m.x += m.vx + Math.sin(m.y * 0.01) * 0.12;
      m.y += m.vy;
      if (m.y < -6) { m.y = canvas.height + 6; m.x = Math.random() * canvas.width; }
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,${150 + Math.floor(m.a * 60)},60,${m.a})`;
      ctx.fill();
    }
    requestAnimationFrame(tick);
  })();
})();

let toastTimer = null;
function toast(text) {
  toastEl.textContent = text;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

function floater(x, y, text, cls = "dmg") {
  const el = document.createElement("div");
  el.className = `floater ${cls}`;
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  floaters.appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

function enemyCenter(enemy) {
  const idx = combat.enemies.indexOf(enemy);
  const el = document.getElementById(`enemy-${idx}`);
  if (!el) return { x: 900, y: 300 };
  return { x: el.offsetLeft + 125, y: 800 - 252 - 190 };
}

function pulse(el, cls) {
  if (!el) return;
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), 480);
}

// A played card flies from the hand toward its target and bursts.
function flyCard(handIndex, targetIndex) {
  const cardEl = document.querySelector(`[data-act="card"][data-idx="${handIndex}"]`);
  if (!cardEl) return;
  const stage = document.getElementById("stage") || document.body;
  const from = cardEl.getBoundingClientRect();
  const stageBox = stage.getBoundingClientRect();
  const clone = cardEl.cloneNode(true);
  clone.className = "card-fly";
  clone.removeAttribute("data-act");
  clone.style.left = `${from.left - stageBox.left}px`;
  clone.style.top = `${from.top - stageBox.top}px`;
  clone.style.transform = "rotate(0deg) scale(1)";
  stage.appendChild(clone);
  const target = targetIndex !== null && targetIndex !== undefined
    ? enemyCenter(combat.enemies[targetIndex] || combat.enemies[0]) : { x: 212, y: 330 };
  requestAnimationFrame(() => {
    clone.style.transform =
      `translate(${target.x - (from.left - stageBox.left) - 59}px, ${target.y - (from.top - stageBox.top) - 80}px) rotate(9deg) scale(.55)`;
    clone.style.opacity = "0.15";
  });
  setTimeout(() => clone.remove(), 430);
}

function playEvents(events) {
  for (const ev of events) {
    if (ev.kind === "enemyHit") {
      const p = enemyCenter(ev.enemy);
      if (ev.dmg > 0) floater(p.x, p.y, `-${ev.dmg}`, ev.dmg >= 14 ? "big" : "dmg");
      else if (ev.blocked > 0) floater(p.x, p.y, "Blocked", "block");
      const el = document.getElementById(`enemy-${combat.enemies.indexOf(ev.enemy)}`);
      if (el) { el.classList.remove("hit"); void el.offsetWidth; el.classList.add("hit"); }
      if (ev.dmg >= 14) sfx.bigHit(); else if (ev.dmg > 0) sfx.hit(); else sfx.block();
    } else if (ev.kind === "playerHit") {
      if (ev.dmg > 0) { floater(212, 330, `-${ev.dmg}`, "big"); sfx.hurt(); }
      else if (ev.blocked > 0) { floater(212, 330, "Blocked", "block"); sfx.block(); }
      const hero = document.getElementById("hero");
      if (hero && ev.dmg > 0) { hero.classList.remove("hit"); void hero.offsetWidth; hero.classList.add("hit"); }
    } else if (ev.kind === "heal") {
      floater(212, 300, `+${ev.amount}`, "heal"); sfx.heal();
    } else if (ev.kind === "gold") {
      floater(212, 260, `+${ev.amount} 🪙`, "info"); sfx.gold();
    } else if (ev.kind === "power") {
      floater(640, 250, ev.name, "info"); sfx.power();
    } else if (ev.kind === "enemyDied") {
      sfx.death();
    } else if (ev.kind === "phoenix") {
      floater(212, 260, "🪶 Phoenix Feather!", "info"); toast("The Phoenix Feather burns — you rise at 30% HP!");
      sfx.power();
    }
  }
}

function render() {
  let html = "";
  if (ui.screen === "title") html = titleHtml(ui);
  else if (ui.screen === "map") html = mapHtml(run, ui);
  else if (ui.screen === "combat") html = combatHtml(run, combat, ui);
  else if (ui.screen === "reward") html = rewardHtml(run, ui, reward);
  else if (ui.screen === "shop") html = shopHtml(run, ui, shop);
  else if (ui.screen === "event") html = eventHtml(run, ui, currentEvent);
  else if (ui.screen === "rest") html = restHtml(run, ui);
  else if (ui.screen === "treasure") html = treasureHtml(run, ui, reward.relic);
  else if (ui.screen === "end") html = endHtml(run, ui, scoreRun(run));
  if (ui.overlay === "deck" && run) html += deckOverlayHtml(run);
  if (ui.overlay === "help") html += helpOverlayHtml();
  app.innerHTML = html;
  statusEl.textContent = describe();
}

function describe() {
  if (!run) return "Ashen Atlas title screen";
  if (ui.screen === "combat" && combat) {
    return `Floor ${run.floor}, HP ${run.hp}/${run.maxHp}, energy ${combat.energy}, ` +
      `hand ${combat.hand.length}, enemies ${livingEnemies(combat).map((e) => `${e.def.name} ${e.hp}`).join(", ")}`;
  }
  return `Ashen Atlas: ${ui.screen}, floor ${run.floor}, HP ${run.hp}/${run.maxHp}, gold ${run.gold}`;
}

function banner(text) {
  ui.banner = text;
  render();
  setTimeout(() => { ui.banner = null; if (ui.screen === "combat") render(); }, 1150);
}

function startRun(seed) {
  run = newRun(seed || ui.seed);
  ui.seed = run.seed;
  combat = null;
  ui.screen = "map";
  ui.selected = null;
  render();
  toast("Choose your first room — every road climbs to the Devourer.");
}

function enterNode(node) {
  run.at = node.id;
  node.done = true;
  run.floor = node.row + 1;
  ui.selected = null;
  if (node.type === "battle" || node.type === "elite" || node.type === "boss") {
    combat = startCombat(run, node.type);
    ui.screen = "combat";
    render();
    banner(node.type === "boss" ? "👁️ THE DEVOURER" : node.type === "elite" ? "💀 ELITE" : "⚔️ BATTLE");
    sfx.turn();
  } else if (node.type === "rest") {
    ui.screen = "rest"; render();
  } else if (node.type === "shop") {
    shop = makeShop(); ui.screen = "shop"; render();
  } else if (node.type === "event") {
    currentEvent = run.rng.pick(EVENTS); ui.screen = "event"; render();
  } else if (node.type === "treasure") {
    const relic = rollRelic(run);
    reward = { relic };
    if (relic) gainRelic(run, relic);
    else run.gold += 75;
    ui.screen = relic ? "treasure" : "map";
    if (!relic) toast("The cache holds 75 gold — you already own every relic it could offer.");
    render();
  }
}

function makeShop() {
  const discount = run.relics.includes("merchants_seal") ? 0.75 : 1;
  const priceFor = (inst) => {
    const rarity = CARDS[inst.id].rarity;
    const base = rarity === "rare" ? run.rng.int(140, 175)
      : rarity === "uncommon" ? run.rng.int(68, 92) : run.rng.int(42, 62);
    return Math.round(base * discount);
  };
  const cards = rollCardRewards(run.rng, 4, 0.06).map((inst) => ({ inst, price: priceFor(inst), sold: false }));
  const relic = rollRelic(run);
  return {
    cards, relic, relicPrice: Math.round(150 * discount), relicSold: false,
    potion: run.rng.pick(Object.keys(POTIONS)), potionPrice: Math.round(48 * discount), potionSold: false,
    removePrice: Math.round(75 * discount), removed: false,
  };
}

function afterCombat() {
  const nodeType = combat.nodeType;
  if (!combat.won) {
    run.over = true; run.won = false;
    ui.screen = "end"; render(); sfx.defeat();
    return;
  }
  if (run.relics.includes("tide_pearl")) run.hp = Math.min(run.maxHp, run.hp + 4);
  if (nodeType === "boss") {
    run.over = true; run.won = true;
    ui.screen = "end"; render(); sfx.victory();
    return;
  }
  const { gold } = combatRewards(run, nodeType);
  run.gold += gold;
  reward = {
    title: nodeType === "elite" ? "💀 Elite Felled!" : "⚔️ Victory!",
    sub: nodeType === "elite" ? "The elite's hoard is yours." : "The road ahead is yours to chart.",
    gold,
    cards: rollCardRewards(run.rng, 3, nodeType === "elite" ? 0.12 : 0),
    relic: null, potion: null,
  };
  if (nodeType === "elite") {
    reward.relic = rollRelic(run);
    if (reward.relic) gainRelic(run, reward.relic);
  }
  if (run.rng.chance(0.32)) {
    const potion = run.rng.pick(Object.keys(POTIONS));
    if (gainPotion(run, potion)) reward.potion = potion;
  }
  ui.screen = "reward";
  render();
  sfx.victory();
}

function tryPlayCard(handIndex, targetIndex = null) {
  const inst = combat.hand[handIndex];
  if (!inst) return;
  const def = cardDef(inst);
  if (def.cost > combat.energy) { toast(`Not enough Energy — ${def.name} costs ${def.cost}.`); return; }
  if (cardNeedsTarget(inst) && targetIndex === null && livingEnemies(combat).length > 1) {
    ui.selected = handIndex;
    ui.needsTarget = true;
    render();
    return;
  }
  ui.selected = null;
  ui.needsTarget = false;
  sfx.card();
  flyCard(handIndex, def.type === "attack" ? (targetIndex ?? 0) : null);
  if (def.type === "attack") pulse(document.getElementById("hero"), "lunge");
  const events = playCard(combat, handIndex, targetIndex ?? 0);
  render();
  if (events) playEvents(events);
  if (combat.over) setTimeout(afterCombat, 850);
}

function doEndTurn() {
  if (ui.busy || !combat || combat.over) return;
  ui.busy = true;
  ui.selected = null;
  // every living foe lunges at the cartographer as its move lands
  livingEnemies(combat).forEach((enemy, i) => {
    setTimeout(() => pulse(document.getElementById(`enemy-${combat.enemies.indexOf(enemy)}`), "lunge"), i * 170);
  });
  const events = endTurn(combat);
  render();
  playEvents(events);
  if (combat.over) {
    setTimeout(() => { ui.busy = false; afterCombat(); }, 900);
  } else {
    banner(`Turn ${combat.turn}`);
    sfx.turn();
    setTimeout(() => { ui.busy = false; }, 350);
  }
}

function upgradeRandomCard() {
  const candidates = run.deck.filter((c) => !c.up);
  if (!candidates.length) { toast("Every card is already upgraded."); return null; }
  const card = run.rng.pick(candidates);
  card.up = true;
  return card;
}

function applyEventEffect(effect) {
  const messages = {
    nothing: "You walk on. The ash does not care.",
    blood_relic: () => {
      run.hp = Math.max(1, run.hp - 8);
      const relic = rollRelic(run);
      if (relic) { gainRelic(run, relic); return `The shrine accepts. You gain ${RELICS[relic].icon} ${RELICS[relic].name}.`; }
      run.gold += 80; return "The shrine accepts, and returns 80 gold.";
    },
    upgrade_random: () => {
      const card = upgradeRandomCard();
      return card ? `The ink rewrites ${CARDS[card.id].name} — upgraded!` : "The ink finds nothing to rewrite.";
    },
    pay_relic: () => {
      if (run.gold < 45) return "You cannot pay the fare. The ferryman shrugs and poles away.";
      run.gold -= 45;
      const relic = rollRelic(run);
      if (relic) { gainRelic(run, relic); return `Mid-river, he hands you ${RELICS[relic].icon} ${RELICS[relic].name}.`; }
      return "The crossing is smooth, and that is all.";
    },
    remove_random: () => {
      if (run.deck.length <= 5) return "He refuses: \"That memory is load-bearing.\"";
      const idx = run.rng.int(0, run.deck.length - 1);
      const [gone] = run.deck.splice(idx, 1);
      return `You forget ${CARDS[gone.id].name}. The deck feels lighter.`;
    },
    swim: () => { run.hp = Math.max(1, run.hp - 10); run.gold += 60; return "You swim the lava river and fish out 60 gold. It hurts exactly as much as expected."; },
    rare_card: () => {
      const rare = rollCardRewards(run.rng, 1, 1)[0];
      run.deck.push(rare);
      return `The page teaches you ${CARDS[rare.id].name}.`;
    },
    heal18: () => { run.hp = Math.min(run.maxHp, run.hp + 18); return "Dry rations, eaten in silence. +18 HP."; },
    forge_upgrade: () => {
      run.hp = Math.max(1, run.hp - 5);
      const card = upgradeRandomCard();
      return card ? `Sparks fly. ${CARDS[card.id].name} is reforged — upgraded!` : "She finds nothing to reforge.";
    },
    buy_potions: () => {
      if (run.gold < 35) return "You cannot afford her wares.";
      run.gold -= 35;
      gainPotion(run, run.rng.pick(Object.keys(POTIONS)));
      gainPotion(run, run.rng.pick(Object.keys(POTIONS)));
      return "Two stoppered bottles change hands.";
    },
    heal8: () => { run.hp = Math.min(run.maxHp, run.hp + 8); return "Warm hands, warmer heart. +8 HP."; },
  };
  const fn = messages[effect];
  toast(typeof fn === "function" ? fn() : fn);
  ui.screen = "map";
  render();
}

app.addEventListener("click", (event) => {
  const el = event.target.closest("[data-act]");
  if (!el || ui.busy) return;
  const act = el.dataset.act;
  if (act === "start") {
    const seedInput = document.getElementById("seed");
    startRun(seedInput && seedInput.value.trim() ? seedInput.value.trim() : ui.seed);
  } else if (act === "again") {
    ui.seed = randomSeedText();
    startRun(ui.seed);
  } else if (act === "title") {
    ui.screen = "title"; ui.seed = randomSeedText(); render();
  } else if (act === "help") { ui.overlay = "help"; render(); }
  else if (act === "deck") { ui.overlay = "deck"; render(); }
  else if (act === "close-overlay") { ui.overlay = null; render(); }
  else if (act === "mute") {
    ui.muted = !ui.muted; setMuted(ui.muted); render();
    toast(ui.muted ? "Sound off." : "Sound on.");
  } else if (act === "node") {
    const node = allNodes(run.map).find((n) => n.id === el.dataset.id);
    if (node && reachableNodes(run).includes(node)) { sfx.click(); enterNode(node); }
  } else if (act === "card") {
    tryPlayCard(Number(el.dataset.idx));
  } else if (act === "enemy") {
    const idx = Number(el.dataset.idx);
    if (pendingPotion !== null) {
      const slot = pendingPotion;
      pendingPotion = null;
      const id = run.potions[slot];
      run.potions[slot] = null;
      const events = applyPotion(combat, POTIONS[id], idx);
      sfx.potion(); render(); playEvents(events);
      if (combat.over) setTimeout(afterCombat, 850);
    } else if (ui.selected !== null) {
      tryPlayCard(ui.selected, idx);
    }
  } else if (act === "endturn") {
    doEndTurn();
  } else if (act === "potion") {
    if (ui.screen !== "combat" || !combat || combat.over) { toast("Potions are for combat."); return; }
    const slot = Number(el.dataset.slot);
    const def = POTIONS[run.potions[slot]];
    if (def.dmg && livingEnemies(combat).length > 1) {
      pendingPotion = slot;
      toast(`Choose a target for ${def.name}.`);
      return;
    }
    run.potions[slot] = null;
    const events = applyPotion(combat, def, 0);
    sfx.potion(); render(); playEvents(events);
    if (combat.over) setTimeout(afterCombat, 850);
  } else if (act === "reward-card") {
    const inst = reward.cards[Number(el.dataset.idx)];
    run.deck.push(inst);
    toast(`${CARDS[inst.id].name} added to your deck.`);
    sfx.card();
    ui.screen = "map"; render();
  } else if (act === "reward-skip") {
    ui.screen = "map"; render();
  } else if (act === "leave") {
    ui.screen = "map"; render();
  } else if (act === "shop-card") {
    const item = shop.cards[Number(el.dataset.idx)];
    if (item.sold) return;
    if (run.gold < item.price) { toast("Not enough gold."); return; }
    run.gold -= item.price;
    item.sold = true;
    run.deck.push(item.inst);
    toast(`Bought ${CARDS[item.inst.id].name}.`);
    sfx.gold(); render();
  } else if (act === "shop-relic") {
    if (run.gold < shop.relicPrice) { toast("Not enough gold."); return; }
    run.gold -= shop.relicPrice;
    gainRelic(run, shop.relic);
    shop.relicSold = true;
    toast(`You gain ${RELICS[shop.relic].name}.`);
    sfx.gold(); render();
  } else if (act === "shop-potion") {
    if (run.gold < shop.potionPrice) { toast("Not enough gold."); return; }
    if (!gainPotion(run, shop.potion)) { toast("Your potion belt is full."); return; }
    run.gold -= shop.potionPrice;
    shop.potionSold = true;
    sfx.gold(); render();
  } else if (act === "shop-remove") {
    if (shop.removed) return;
    if (run.gold < shop.removePrice) { toast("Not enough gold."); return; }
    if (run.deck.length <= 5) { toast("Your deck is already as lean as it gets."); return; }
    run.gold -= shop.removePrice;
    shop.removed = true;
    const idx = run.rng.int(0, run.deck.length - 1);
    const [gone] = run.deck.splice(idx, 1);
    toast(`Removed ${CARDS[gone.id].name} from your deck.`);
    sfx.gold(); render();
  } else if (act === "event-opt") {
    applyEventEffect(currentEvent.options[Number(el.dataset.idx)].effect);
  } else if (act === "rest-heal") {
    const heal = Math.round(run.maxHp * 0.3);
    run.hp = Math.min(run.maxHp, run.hp + heal);
    toast(`You rest and heal ${heal} HP.`);
    sfx.heal();
    ui.screen = "map"; render();
  } else if (act === "rest-upgrade") {
    const card = upgradeRandomCard();
    toast(card ? `${CARDS[card.id].name} upgraded at the campfire.` : "Every card is already upgraded.");
    sfx.power();
    ui.screen = "map"; render();
  }
});

app.addEventListener("contextmenu", (event) => {
  if (ui.selected !== null || pendingPotion !== null) {
    event.preventDefault();
    ui.selected = null;
    pendingPotion = null;
    render();
  }
});

window.addEventListener("keydown", (event) => {
  if (ui.overlay) {
    if (event.key === "Escape" || event.key === "Enter") { ui.overlay = null; render(); }
    return;
  }
  if (ui.screen === "title" && event.key === "Enter") { startRun(ui.seed); return; }
  if (ui.screen !== "combat" || !combat || ui.busy) return;
  if (event.key === " " || event.key === "Enter") {
    event.preventDefault();
    if (ui.selected === null) doEndTurn();
  } else if (event.key === "Escape") {
    ui.selected = null; render();
  } else if (/^[1-9]$/.test(event.key)) {
    const idx = Number(event.key) - 1;
    if (idx < combat.hand.length) tryPlayCard(idx);
  }
});

// ---------- deterministic screenshot scenes (?shot=combat|map|reward|boss) ----------
function shotScene(name) {
  run = newRun("ember-atlas-7");
  run.floor = 7;
  run.hp = 54; run.gold = 186;
  run.relics = ["brass_compass", "ember_flask", "iron_quill", "tide_pearl"];
  run.potions = ["ember_tonic", "ward_draught", null];
  run.deck.push(
    { id: "ember_arc", up: true }, { id: "twin_compass", up: false },
    { id: "parchment_wall", up: false }, { id: "steady_hand", up: false },
    { id: "ashfall", up: true }, { id: "echo_compass", up: false },
    { id: "cartographers_fury", up: false }, { id: "kindling", up: false },
  );
  if (name === "map") {
    // mark a believable path up the mountain
    let node = run.map.rows[0][1];
    for (let row = 0; row < 6; row++) {
      node.done = true;
      run.at = node.id;
      const next = reachableNodes(run);
      node = next[Math.min(1, next.length - 1)];
    }
    ui.screen = "map";
  } else if (name === "reward") {
    reward = {
      title: "💀 Elite Felled!", sub: "The elite's hoard is yours.", gold: 47,
      cards: [{ id: "eclipse_strike", up: false }, { id: "needle_storm", up: false }, { id: "phoenix_margin", up: false }],
      relic: "storm_lantern", potion: "swift_elixir",
    };
    run.relics.push("storm_lantern");
    ui.screen = "reward";
  } else {
    combat = startCombat(run, name === "boss" ? "boss" : "elite");
    if (name === "combat") {
      // a second foe joins the elite for a fuller frame
      combat.enemies[0].hp = Math.round(combat.enemies[0].maxHp * 0.72);
      combat.enemies[0].burn = 3;
      combat.enemies[0].vuln = 2;
      combat.block = 11;
      combat.str = 2;
      combat.hand = [
        { id: "cartographers_fury", up: false }, { id: "ember_arc", up: true },
        { id: "parchment_wall", up: false }, { id: "ashfall", up: true },
        { id: "steady_hand", up: false },
      ];
    } else {
      combat.enemies[0].hp = 141;
      combat.enemies[0].str = 3;
      combat.block = 8;
      combat.hand = [
        { id: "eclipse_strike", up: false }, { id: "bastion", up: false },
        { id: "kindling", up: false }, { id: "redraw", up: false },
        { id: "twin_compass", up: true },
      ];
      run.floor = 16;
    }
    ui.screen = "combat";
  }
  render();
  if (name === "combat") {
    // freeze a mid-attack moment for the cover: lunge, card in flight, hit flash
    setTimeout(() => {
      pulse(document.getElementById("hero"), "lunge");
      flyCard(0, 0);
      setTimeout(() => {
        pulse(document.getElementById("enemy-0"), "hit");
        floater(955, 330, "-15", "big");
      }, 300);
    }, 560);
  }
}

// ---------- greedy playtest bot (?auto=seed) — proves a full run can be won ----------
function botCombat() {
  let guard = 0;
  while (!combat.over && guard++ < 300) {
    let acted = true;
    while (acted && !combat.over) {
      acted = false;
      const incoming = livingEnemies(combat).reduce((sum, e) => {
        const m = e.intent;
        return sum + (m.kind === "attack" ? m.dmg + e.str : m.kind === "multi" ? (m.dmg + e.str) * m.hits : 0);
      }, 0);
      const order = combat.hand.map((inst, i) => ({ inst, i, def: cardDef(inst) }))
        .filter((c) => c.def.cost <= combat.energy)
        .sort((a, b) => botScore(b.def, incoming) - botScore(a.def, incoming));
      if (order.length && botScore(order[0].def, incoming) > -50) {
        const target = combat.enemies.indexOf(
          [...livingEnemies(combat)].sort((a, b) => a.hp - b.hp)[0]);
        playCard(combat, order[0].i, target);
        acted = true;
      }
    }
    if (!combat.over) endTurn(combat);
  }
  return combat.won;
}

function botScore(def, incoming) {
  let score = 0;
  if (def.dmg) score += (def.dmg * (def.hits || 1)) * (def.aoe ? 1.7 : 1);
  if (def.block) score += def.block * (incoming > 8 ? 1.15 : 0.45);
  if (def.str) score += def.str * 7;
  if (def.draw) score += def.draw * 4;
  if (def.energy) score += def.energy * 5;
  if (def.burn) score += def.burn * 2.4;
  if (def.vuln) score += def.vuln * 3;
  if (def.weak) score += def.weak * 3;
  if (def.heal) score += def.heal * 0.8;
  if (def.type === "power") score += 9;
  if (def.self) score -= def.self * 1.4;
  return score - def.cost * 2.2;
}

function botRun(seed) {
  run = newRun(seed);
  let guard = 0;
  while (!run.over && guard++ < 60) {
    const options = reachableNodes(run);
    if (!options.length) break;
    const lowHp = run.hp < run.maxHp * 0.45;
    const pick = options.find((n) => lowHp && n.type === "rest")
      || options.find((n) => n.type === "treasure")
      || options.find((n) => run.hp > 45 && n.type === "elite")
      || options.find((n) => n.type === "battle")
      || options[0];
    run.at = pick.id;
    pick.done = true;
    run.floor = pick.row + 1;
    if (pick.type === "battle" || pick.type === "elite" || pick.type === "boss") {
      combat = startCombat(run, pick.type);
      const won = botCombat();
      if (!won) { run.over = true; run.won = false; break; }
      if (pick.type === "boss") { run.over = true; run.won = true; break; }
      run.gold += combatRewards(run, pick.type).gold;
      if (pick.type === "elite") { const r = rollRelic(run); if (r) gainRelic(run, r); }
      const choices = rollCardRewards(run.rng, 3, pick.type === "elite" ? 0.12 : 0);
      const best = choices.sort((a, b) => botScore(cardDef(b), 10) - botScore(cardDef(a), 10))[0];
      if (best && botScore(cardDef(best), 10) > 6) run.deck.push(best);
    } else if (pick.type === "rest") {
      if (run.hp < run.maxHp * 0.62) run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
      else upgradeRandomCard();
    } else if (pick.type === "treasure") {
      const r = rollRelic(run);
      if (r) gainRelic(run, r); else run.gold += 75;
    } else if (pick.type === "shop") {
      const s = makeShop();
      for (const item of s.cards) {
        if (run.gold >= item.price + 40 && botScore(cardDef(item.inst), 10) > 11) {
          run.gold -= item.price;
          run.deck.push(item.inst);
        }
      }
    } else if (pick.type === "event") {
      const ev = run.rng.pick(EVENTS);
      const safe = ev.options.find((o) => ["heal18", "heal8", "upgrade_random", "nothing"].includes(o.effect))
        || ev.options[ev.options.length - 1];
      // apply without the UI toast path
      if (safe.effect === "heal18") run.hp = Math.min(run.maxHp, run.hp + 18);
      else if (safe.effect === "heal8") run.hp = Math.min(run.maxHp, run.hp + 8);
      else if (safe.effect === "upgrade_random") upgradeRandomCard();
    }
  }
  return { seed, won: run.won, floor: run.floor, hp: run.hp, deck: run.deck.length,
    relics: run.relics.length, kills: run.kills, score: scoreRun(run) };
}

const params = new URLSearchParams(location.search);
if (params.has("auto")) {
  const base = params.get("auto") || "bot";
  const count = Math.min(60, Number(params.get("n") || 1));
  const results = [];
  for (let i = 0; i < count; i++) results.push(botRun(`${base}-${i}`));
  const wins = results.filter((r) => r.won).length;
  window.__autoResult = { wins, count, results };
  document.title = `AUTO wins=${wins}/${count}`;
  ui.screen = "end";
  render();
  statusEl.textContent = JSON.stringify(window.__autoResult);
} else if (params.has("shot")) {
  shotScene(params.get("shot"));
} else {
  render();
}
