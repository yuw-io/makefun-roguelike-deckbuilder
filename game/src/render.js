// Every screen as HTML: title, map, combat, reward, shop, event, rest, and the end of a run.
// main.js owns state and input; this file only describes what the player sees.

import { CARDS, RELICS, POTIONS } from "./data.js";
import { cardDef, cardText, allNodes, reachableNodes, ROWS } from "./state.js";
import { intentView } from "./combat.js";
import { enemySprite, heroSprite, ridgeSvg } from "./art.js";

export const NODE_ICONS = {
  battle: "⚔️", elite: "💀", rest: "🔥", shop: "🛒", event: "❓", treasure: "🎁", boss: "👁️",
};
export const NODE_LABELS = {
  battle: "Battle", elite: "Elite", rest: "Rest", shop: "Shop",
  event: "Event", treasure: "Treasure", boss: "The Devourer",
};

export function cardHtml(inst, opts = {}) {
  const def = cardDef(inst);
  const classes = ["card", def.type, `rarity-${def.rarity}`,
    opts.unplayable ? "unplayable" : "", opts.selected ? "selected" : "",
    opts.staticCard ? "static" : ""].join(" ");
  const style = opts.style ? ` style="${opts.style}"` : "";
  const attrs = opts.attrs || "";
  const price = opts.price !== undefined ? `<div class="price">🪙 ${opts.price}</div>` : "";
  return `<div class="${classes}"${style} ${attrs} role="button" aria-label="${def.name}">
    <div class="cost">${def.cost}</div>${price}
    <div class="cname">${def.name}${def.upgraded ? ' <span class="upg">+</span>' : ""}</div>
    <div class="art"><img class="artimg" src="assets/card-${inst.id}.jpg" alt=""
      onerror="this.remove()" onload="this.nextElementSibling.style.display='none'"><span class="articon">${def.icon}</span></div>
    <div class="ctype"><span class="gem"></span>${def.type} · ${def.rarity}<span class="gem"></span></div>
    <div class="ctext"><span>${cardText(inst)}</span></div>
  </div>`;
}

export function topbarHtml(run, ui) {
  const relics = run.relics.map((id) =>
    `<div class="relic" data-tip="${RELICS[id].name} — ${RELICS[id].text}">${RELICS[id].icon}</div>`).join("");
  const potions = run.potions.map((id, i) => id
    ? `<button class="potion" data-act="potion" data-slot="${i}" data-tip="${POTIONS[id].name} — ${POTIONS[id].text}">${POTIONS[id].icon}</button>`
    : `<div class="potion empty">·</div>`).join("");
  return `<div class="topbar">
    <span class="brand">✦ ASHEN ATLAS</span>
    <span class="stat">❤️ <b>${run.hp}/${run.maxHp}</b></span>
    <span class="stat">🪙 <b>${run.gold}</b></span>
    <span class="stat">🗺️ Floor <b>${run.floor}</b>/${ROWS + 1}</span>
    <span class="stat">🂠 Deck <b>${run.deck.length}</b></span>
    <span class="spacer"></span>
    <span class="relicbar">${relics}</span>
    <span class="relicbar">${potions}</span>
    <button class="iconbtn" data-act="deck">Deck</button>
    <button class="iconbtn" data-act="help">? Help</button>
    <button class="iconbtn" data-act="mute">${ui.muted ? "🔇" : "🔊"}</button>
  </div>`;
}

function statusBadges(list) {
  return `<div class="statuses">${list.map(([icon, label, cls]) =>
    `<span class="status ${cls}">${icon} ${label}</span>`).join("")}</div>`;
}

function fighterStatuses(f, isHero) {
  const list = [];
  if (f.str) list.push(["💪", `Strength ${f.str}`, "good"]);
  if (f.thorns) list.push(["🌵", `Thorns ${f.thorns}`, "good"]);
  if (f.weak) list.push(["💫", `Weak ${f.weak}`, "bad"]);
  if (f.vuln) list.push(["🎯", `Vulnerable ${f.vuln}`, "bad"]);
  if (f.burn) list.push(["🔥", `Burn ${f.burn}`, "bad"]);
  if (isHero && f.powers) {
    if (f.powers.draw) list.push(["🂠", `+${f.powers.draw} draw`, "good"]);
    if (f.powers.energy) list.push(["⚡", `+${f.powers.energy} energy`, "good"]);
    if (f.powers.block) list.push(["🛡️", `+${f.powers.block} block/turn`, "good"]);
    if (f.powers.regen) list.push(["💚", `Heal ${f.powers.regen}/turn`, "good"]);
  }
  return statusBadges(list);
}

function hpBar(hp, maxHp, block) {
  const pct = Math.max(0, Math.round((hp / maxHp) * 100));
  return `<div class="hpwrap">
    ${block > 0 ? `<div class="blockbadge">${block}</div>` : ""}
    <div class="hpbar"><div class="hpfill" style="width:${pct}%"></div>
    <div class="hptext">${hp} / ${maxHp}</div></div>
  </div>`;
}

export function combatHtml(run, combat, ui) {
  const living = combat.enemies.filter((e) => e.hp > 0);
  const slots = living.length === 1 ? [830] : living.length === 2 ? [640, 950] : [520, 780, 1040];
  let slot = 0;
  const enemies = combat.enemies.map((enemy, idx) => {
    if (enemy.hp <= 0) return "";
    const left = slots[slot++];
    const intent = intentView(enemy);
    const targetable = ui.selected !== null && ui.needsTarget;
    return `<div class="fighter ${targetable ? "targetable" : ""}" data-act="enemy" data-idx="${idx}"
        style="left:${left}px" id="enemy-${idx}" title="${intent.tip}">
      <div class="intent ${intent.cls}"><span class="ic">${intent.icon}</span>${intent.label}</div>
      <div class="sprite">${enemySprite(enemy.def.kind, enemy.def.hue, enemy.def.boss ? 262 : 226)}<img class="sprite-img${enemy.def.boss ? " boss" : ""}" src="assets/foe-${enemy.id}.png" alt="" onerror="this.remove()" onload="this.previousElementSibling.style.display='none'"></div>
      <div class="shadow"></div>
      <div class="name">${enemy.def.name}</div>
      ${hpBar(enemy.hp, enemy.maxHp, enemy.block)}
      ${fighterStatuses(enemy, false)}
    </div>`;
  }).join("");

  const n = combat.hand.length;
  const hand = combat.hand.map((inst, i) => {
    const def = cardDef(inst);
    const mid = (n - 1) / 2;
    const rot = (i - mid) * 4.2;
    const lift = Math.abs(i - mid) * 9;
    return cardHtml(inst, {
      unplayable: def.cost > combat.energy,
      selected: ui.selected === i,
      style: `transform: rotate(${rot}deg) translateY(${lift}px); z-index:${10 + i}`,
      attrs: `data-act="card" data-idx="${i}"`,
    });
  }).join("");

  const prompt = ui.selected !== null && ui.needsTarget
    ? `<div class="prompt">Choose a target — click an enemy (right-click to cancel)</div>` : "";
  const banner = ui.banner ? `<div class="turnbanner">${ui.banner}</div>` : "";

  return `${topbarHtml(run, ui)}
  <div class="combat">
    <div class="scene"><div class="ridge">${ridgeSvg()}</div><div class="ground"></div></div>
    <div class="floorlabel">Floor ${run.floor} — ${NODE_LABELS[combat.nodeType]}
      <small>Turn ${combat.turn} · seed ${run.seed}</small></div>
    <div class="fighter hero" id="hero">
      <div class="sprite">${heroSprite(232)}<img class="sprite-img" src="assets/hero.png" alt="" onerror="this.remove()" onload="this.previousElementSibling.style.display='none'"></div>
      <div class="shadow"></div>
      <div class="name">The Cartographer</div>
      ${hpBar(run.hp, run.maxHp, combat.block)}
      ${fighterStatuses(combat, true)}
    </div>
    ${enemies}
    ${banner}${prompt}
    <div class="energy"><div><div class="num">${combat.energy}/${combat.maxEnergy + combat.powers.energy + (run.relics.includes("ember_flask") ? 1 : 0)}</div>
      <div class="lab">ENERGY</div></div></div>
    <div class="pile draw"><div class="stack">🗺️</div>
      <div class="count">${combat.drawPile.length}</div><div class="lab">Draw pile</div></div>
    <div class="pile discard"><div class="stack">🗑️</div>
      <div class="count">${combat.discard.length}</div><div class="lab">Discard</div></div>
    <div class="pile exhaust"><div class="stack">✨</div>
      <div class="count">${combat.exhaust.length}</div><div class="lab">Exhaust</div></div>
    <button class="endturn" data-act="endturn">End Turn<small>Space</small></button>
    <div class="hand">${hand}</div>
  </div>`;
}

export function mapHtml(run, ui) {
  const W = 1200, H = 566;
  // the climb runs left to right: 15 columns of rooms, lanes spread vertically
  const pos = (node) => {
    const x = 58 + (node.row / ROWS) * (W - 140);
    const y = 66 + ((node.col + 0.5) / node.cols) * (H - 150);
    return { x, y };
  };
  const reachable = new Set(reachableNodes(run).map((n) => n.id));
  const byId = new Map(allNodes(run.map).map((n) => [n.id, n]));
  let lines = "";
  for (const node of allNodes(run.map)) {
    const a = pos(node);
    for (const nextId of node.next) {
      const b = pos(byId.get(nextId));
      const hot = node.id === run.at && reachable.has(nextId);
      lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
        stroke="${hot ? "#ffd76a" : "rgba(216,164,90,.34)"}" stroke-width="${hot ? 5 : 3}"
        stroke-dasharray="${hot ? "0" : "7 8"}" stroke-linecap="round"/>`;
    }
  }
  const nodes = allNodes(run.map).map((node) => {
    const p = pos(node);
    const cls = ["map-node", `node-${node.type}`,
      node.done ? "done" : "", node.id === run.at ? "current" : "",
      reachable.has(node.id) ? "reachable" : ""].join(" ");
    const label = node.type === "boss" || reachable.has(node.id)
      ? `<span class="nlab">${NODE_LABELS[node.type]}</span>` : "";
    return `<div class="${cls}" style="left:${p.x}px;top:${p.y}px"
      ${reachable.has(node.id) ? `data-act="node" data-id="${node.id}"` : ""}
      title="${NODE_LABELS[node.type]}">${NODE_ICONS[node.type]}${label}</div>`;
  }).join("");
  return `${topbarHtml(run, ui)}
  <div class="map-screen">
    <div class="map-head"><h2>Chart Your Course</h2>
      <p>Every road ends at the Devourer. Choose the one your deck can survive.</p></div>
    <div class="map-wrap"><svg viewBox="0 0 ${W} ${H}">${lines}</svg>${nodes}</div>
    <div class="map-legend">⚔️ Battle &nbsp;·&nbsp; 💀 Elite (relic) &nbsp;·&nbsp; 🔥 Rest &nbsp;·&nbsp;
      🛒 Shop &nbsp;·&nbsp; ❓ Event &nbsp;·&nbsp; 🎁 Treasure &nbsp;·&nbsp; 👁️ Boss</div>
  </div>`;
}

export function titleHtml(ui) {
  const sample = ["eclipse_strike", "ember_arc", "grand_meridian"].map((id) =>
    cardHtml({ id, up: false }, { staticCard: true })).join("");
  return `<div class="title-screen">
    <div class="compass">🧭</div>
    <h1>ASHEN ATLAS</h1>
    <p class="tag">The archipelago is burning, and its last cartographer carries a deck instead of a sword.
      Chart a course through fifteen rooms, build a deck that can kill the thing eating the maps,
      and redraw the world before it finishes.</p>
    <div class="title-cards">${sample}</div>
    <div class="row">
      <button class="bigbtn" data-act="start">▶ Begin the Climb</button>
      <button class="ghostbtn" data-act="help">How to Play</button>
    </div>
    <div class="seedline">Seed <input id="seed" value="${ui.seed}" maxlength="32" aria-label="Run seed">
      — same seed, same burning islands</div>
  </div>`;
}

export function rewardHtml(run, ui, reward) {
  const cards = reward.cards.map((inst, i) =>
    cardHtml(inst, { staticCard: true, attrs: `data-act="reward-card" data-idx="${i}"` })).join("");
  const loot = [`<span class="loot">🪙 +${reward.gold} Gold</span>`];
  if (reward.relic) loot.push(`<span class="loot">${RELICS[reward.relic].icon} ${RELICS[reward.relic].name}</span>`);
  if (reward.potion) loot.push(`<span class="loot">${POTIONS[reward.potion].icon} ${POTIONS[reward.potion].name}</span>`);
  return `${topbarHtml(run, ui)}
  <div class="panel-screen">
    <h2>${reward.title}</h2>
    <p class="sub">${reward.sub}</p>
    <div class="reward-loot">${loot.join("")}</div>
    ${reward.cards.length ? `<p class="sub">Add one card to your deck:</p>
    <div class="choices">${cards}</div>` : ""}
    <div class="panel-actions">
      <button class="ghostbtn" data-act="reward-skip">${reward.cards.length ? "Skip — keep the deck lean" : "Continue"}</button>
    </div>
  </div>`;
}

export function shopHtml(run, ui, shop) {
  const items = shop.cards.map((item, i) => {
    const cls = item.sold ? "sold" : run.gold < item.price ? "cant" : "";
    return `<div class="shop-item ${cls}">${cardHtml(item.inst,
      { staticCard: true, price: item.price, attrs: `data-act="shop-card" data-idx="${i}"` })}</div>`;
  }).join("");
  const relicBtn = shop.relic && !shop.relicSold
    ? `<button class="service" data-act="shop-relic">${RELICS[shop.relic].icon} ${RELICS[shop.relic].name} — 🪙 ${shop.relicPrice}
        <small>${RELICS[shop.relic].text}</small></button>` : "";
  const potionBtn = shop.potion && !shop.potionSold
    ? `<button class="service" data-act="shop-potion">${POTIONS[shop.potion].icon} ${POTIONS[shop.potion].name} — 🪙 ${shop.potionPrice}
        <small>${POTIONS[shop.potion].text}</small></button>` : "";
  return `${topbarHtml(run, ui)}
  <div class="panel-screen">
    <h2>🛒 The Cinder Merchant</h2>
    <p class="sub">"Coin for cards, friend. The fire takes everything else eventually."</p>
    <div class="shop-grid">${items}</div>
    <div class="service-row">${relicBtn}${potionBtn}
      <button class="service" data-act="shop-remove" ${shop.removed ? "disabled" : ""}>
        ✂️ Card Removal — 🪙 ${shop.removePrice}
        <small>${shop.removed ? "Already used this visit" : "Remove a random card from your deck"}</small></button>
    </div>
    <div class="panel-actions"><button class="bigbtn" data-act="leave">Leave Shop</button></div>
  </div>`;
}

export function eventHtml(run, ui, event) {
  const opts = event.options.map((opt, i) =>
    `<button class="event-opt" data-act="event-opt" data-idx="${i}">${opt.label}<small>${opt.sub}</small></button>`).join("");
  return `${topbarHtml(run, ui)}
  <div class="panel-screen">
    <div class="event-art">${event.icon}</div>
    <h2>${event.title}</h2>
    <p class="event-text">${event.text}</p>
    <div class="event-opts">${opts}</div>
  </div>`;
}

export function restHtml(run, ui) {
  const heal = Math.round(run.maxHp * 0.3);
  return `${topbarHtml(run, ui)}
  <div class="panel-screen">
    <div class="event-art">🔥</div>
    <h2>A Quiet Campfire</h2>
    <p class="sub">For one night, the ash falls like snow and nothing is hunting you.</p>
    <div class="event-opts">
      <button class="event-opt" data-act="rest-heal">🛌 Rest<small>Heal ${heal} HP (30% of max)</small></button>
      <button class="event-opt" data-act="rest-upgrade">🔨 Smith<small>Upgrade a random card in your deck</small></button>
    </div>
  </div>`;
}

export function treasureHtml(run, ui, relicId) {
  const relic = RELICS[relicId];
  return `${topbarHtml(run, ui)}
  <div class="panel-screen">
    <div class="event-art">🎁</div>
    <h2>A Sealed Cache</h2>
    <p class="sub">Inside, wrapped in oilcloth against the ash:</p>
    <div class="reward-loot"><span class="loot" style="font-size:30px">${relic.icon} ${relic.name}</span></div>
    <p class="event-text">${relic.text}</p>
    <div class="panel-actions"><button class="bigbtn" data-act="leave">Take It</button></div>
  </div>`;
}

export function endHtml(run, ui, score) {
  const won = run.won;
  return `${topbarHtml(run, ui)}
  <div class="end-screen">
    <div class="glyph">${won ? "🌅" : "🌑"}</div>
    <h2>${won ? "THE ATLAS IS WHOLE" : "THE MAP BURNS"}</h2>
    <p class="tag" style="font-size:23px;font-style:italic;color:#e8cfa3;max-width:780px;line-height:1.5">
      ${won ? "The Devourer chokes on its last coastline. Dawn comes up over islands that exist again, and every road you charted is still there."
            : `The climb ends on floor ${run.floor}. The ash keeps your chart — but the next cartographer will find it, and start wiser.`}</p>
    <div class="stats">
      <div class="statbox"><div class="v">${score}</div><div class="k">Score</div></div>
      <div class="statbox"><div class="v">${run.floor}</div><div class="k">Floor</div></div>
      <div class="statbox"><div class="v">${run.kills}</div><div class="k">Foes felled</div></div>
      <div class="statbox"><div class="v">${run.deck.length}</div><div class="k">Deck size</div></div>
      <div class="statbox"><div class="v">${run.relics.length}</div><div class="k">Relics</div></div>
    </div>
    <p style="color:#d9bd8f;font-size:18px">Seed ${run.seed} · ${run.cardsPlayed} cards played · ${run.turns} turns</p>
    <div class="row" style="display:flex;gap:18px;margin-top:10px">
      <button class="bigbtn" data-act="again">▶ Climb Again</button>
      <button class="ghostbtn" data-act="title">Title Screen</button>
    </div>
  </div>`;
}

export function deckOverlayHtml(run) {
  const sorted = [...run.deck].sort((a, b) =>
    CARDS[a.id].cost - CARDS[b.id].cost || CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  return `<div class="overlay">
    <h2>Your Deck (${run.deck.length} cards)</h2>
    <p class="sub">Relics: ${run.relics.length ? run.relics.map((id) => `${RELICS[id].icon} ${RELICS[id].name}`).join(" · ") : "none yet"}</p>
    <div class="deck-grid">${sorted.map((inst) => cardHtml(inst, { staticCard: true })).join("")}</div>
    <div class="panel-actions"><button class="bigbtn" data-act="close-overlay">Close</button></div>
  </div>`;
}

export function helpOverlayHtml() {
  return `<div class="overlay">
    <h2>How to Play</h2>
    <p class="sub">A roguelike deckbuilder: one climb, fifteen rooms, one Devourer.</p>
    <div class="help-body">
      <ul>
        <li><b>Goal:</b> climb the map to the top and kill <b>The Atlas Devourer</b>. Death ends the run; the seed decides the islands.</li>
        <li><b>Combat:</b> each turn you draw 5 cards and gain <b>3 Energy</b> ⚡. Click a card to play it — attacks then ask for a target: click an enemy. Keys <b>1–9</b> select a card, <b>Space</b> ends the turn, right-click cancels.</li>
        <li><b>Intents:</b> the badge over each enemy shows exactly what it will do next — ⚔️ attack damage, 🛡️ block, ⬆️ buff, 🌀 debuff. Block the big ones, race the small ones.</li>
        <li><b>Block</b> 🛡️ absorbs damage and vanishes at the start of your turn. <b>Weak</b> 💫 cuts attack damage by 25%, <b>Vulnerable</b> 🎯 makes a foe take 50% more, <b>Burn</b> 🔥 ticks every turn, <b>Strength</b> 💪 adds to every hit.</li>
        <li><b>Deckbuilding:</b> after each fight, add 1 of 3 cards — or skip and stay lean. Elites 💀 and treasure 🎁 grant relics that bend the rules. Shops sell cards and remove the ones you regret; campfires 🔥 heal or upgrade.</li>
        <li><b>Potions</b> in the top bar are free actions — click one any time in combat. They do not cost Energy.</li>
      </ul>
    </div>
    <div class="panel-actions"><button class="bigbtn" data-act="close-overlay">Back to the Climb</button></div>
  </div>`;
}
