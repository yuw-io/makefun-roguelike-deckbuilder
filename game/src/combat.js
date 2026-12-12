// Combat rules: energy, hand, intents, statuses, powers. Pure state transitions —
// each action returns a list of events the renderer turns into numbers, shakes and sound.

import { ENEMIES, ENCOUNTERS, ELITES } from "./data.js";
import { cardDef } from "./state.js";

export function pickEncounter(run, nodeType) {
  if (nodeType === "boss") return ["atlas_devourer"];
  if (nodeType === "elite") return run.rng.pick(ELITES);
  // early floors stay gentle; later floors draw from the whole table
  const pool = run.floor <= 2 ? ENCOUNTERS.slice(0, 6) : ENCOUNTERS;
  return run.rng.pick(pool);
}

function makeEnemy(run, id) {
  const def = ENEMIES[id];
  const scale = def.boss ? 1 : 1 + Math.max(0, run.floor - 8) * 0.04;
  const hp = Math.round(run.rng.int(def.hp[0], def.hp[1]) * scale);
  return {
    id, def, hp, maxHp: hp, block: 0, str: 0,
    weak: 0, vuln: 0, burn: 0, intent: null, lastKind: null,
  };
}

export function startCombat(run, nodeType) {
  const ids = pickEncounter(run, nodeType);
  const combat = {
    run, nodeType,
    enemies: ids.map((id) => makeEnemy(run, id)),
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaust: [],
    energy: 3, maxEnergy: 3, block: 0, str: 0,
    weak: 0, vuln: 0, burn: 0, thorns: 0,
    powers: { draw: 0, energy: 0, block: 0, regen: 0 },
    turn: 0, cardsThisTurn: 0, over: false, won: false,
  };
  if (run.relics.includes("ember_flask")) combat.energy += 1;
  if (run.relics.includes("salt_amulet")) combat.block += 8;
  if (run.relics.includes("iron_quill")) combat.str += 1;
  if (run.relics.includes("thorn_binding")) combat.thorns += 3;
  for (const enemy of combat.enemies) chooseIntent(run, enemy);
  startTurn(combat, true);
  return combat;
}

export function chooseIntent(run, enemy) {
  let moves = enemy.def.moves;
  // never buff or defend twice in a row — intentions should keep pressure on
  if (enemy.lastKind === "buff" || enemy.lastKind === "defend") {
    const filtered = moves.filter((m) => m.kind !== enemy.lastKind);
    if (filtered.length) moves = filtered;
  }
  enemy.intent = run.rng.weighted(moves);
  enemy.lastKind = enemy.intent.kind;
}

export function intentView(enemy) {
  const m = enemy.intent;
  if (!m) return { icon: "…", label: "" };
  const dmg = Math.max(0, (m.dmg || 0) + enemy.str);
  switch (m.kind) {
    case "attack": return { icon: "⚔️", label: `${dmg}`, cls: "attack", tip: `Attacks for ${dmg}` };
    case "multi": return { icon: "⚔️", label: `${dmg}×${m.hits}`, cls: "attack", tip: `Attacks ${m.hits} times for ${dmg}` };
    case "defend": return { icon: "🛡️", label: `${m.block}`, cls: "", tip: `Gains ${m.block} Block` };
    case "buff": return { icon: "⬆️", label: `+${m.str} Str`, cls: "", tip: `Gains ${m.str} Strength` };
    case "debuff": {
      const parts = [];
      if (m.weak) parts.push(`${m.weak} Weak`);
      if (m.vuln) parts.push(`${m.vuln} Vuln`);
      return { icon: "🌀", label: parts.join(" · "), cls: "", tip: `Applies ${parts.join(", ")}` };
    }
    default: return { icon: "?", label: "" };
  }
}

function drawCards(combat, count, events) {
  for (let i = 0; i < count; i++) {
    if (!combat.drawPile.length) {
      if (!combat.discard.length) break;
      combat.drawPile = combat.run.rng.shuffle(combat.discard);
      combat.discard = [];
      events.push({ kind: "shuffle" });
    }
    if (combat.hand.length >= 10) break;
    combat.hand.push(combat.drawPile.pop());
  }
}

export function startTurn(combat, first = false) {
  const events = [];
  combat.turn += 1;
  combat.run.turns += 1;
  combat.cardsThisTurn = 0;
  if (!first) combat.block = 0;
  combat.energy = combat.maxEnergy + combat.powers.energy + (first && combat.run.relics.includes("ember_flask") ? 1 : 0);
  if (combat.powers.block) combat.block += combat.powers.block;
  if (combat.burn > 0) {
    hurtPlayer(combat, combat.burn, events, "burn");
    combat.burn -= 1;
  }
  let draw = 5 + combat.powers.draw;
  if (first && combat.run.relics.includes("brass_compass")) draw += 1;
  drawCards(combat, draw, events);
  return events;
}

function scaled(base, attackerWeak, defenderVuln) {
  let dmg = base;
  if (attackerWeak > 0) dmg = Math.floor(dmg * 0.75);
  if (defenderVuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

function hurtEnemy(combat, enemy, raw, events, source = "card") {
  if (enemy.hp <= 0) return;
  const blocked = Math.min(enemy.block, raw);
  enemy.block -= blocked;
  const through = raw - blocked;
  enemy.hp -= through;
  events.push({ kind: "enemyHit", enemy, dmg: through, blocked, source });
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    combat.run.kills += 1;
    if (enemy.def.elite) combat.run.elites += 1;
    events.push({ kind: "enemyDied", enemy });
  }
  checkEnd(combat, events);
}

function hurtPlayer(combat, raw, events, source = "enemy") {
  const run = combat.run;
  const blocked = Math.min(combat.block, raw);
  combat.block -= blocked;
  const through = raw - blocked;
  run.hp -= through;
  events.push({ kind: "playerHit", dmg: through, blocked, source });
  if (run.hp <= 0) {
    if (run.relics.includes("phoenix_feather") && !run.phoenixUsed) {
      run.phoenixUsed = true;
      run.hp = Math.max(1, Math.round(run.maxHp * 0.3));
      events.push({ kind: "phoenix" });
    } else {
      run.hp = 0;
      combat.over = true;
      combat.won = false;
      events.push({ kind: "playerDied" });
    }
  }
}

function checkEnd(combat, events) {
  if (!combat.over && combat.enemies.every((e) => e.hp <= 0)) {
    combat.over = true;
    combat.won = true;
    events.push({ kind: "victory" });
  }
}

export function livingEnemies(combat) {
  return combat.enemies.filter((e) => e.hp > 0);
}

export function cardNeedsTarget(inst) {
  const def = cardDef(inst);
  return !def.aoe && (def.dmg || def.weak || def.vuln || def.burn) &&
    def.type !== "skill" || (!def.aoe && def.type === "attack");
}

export function playCard(combat, handIndex, targetIndex) {
  const inst = combat.hand[handIndex];
  if (!inst || combat.over) return null;
  const def = cardDef(inst);
  if (def.cost > combat.energy) return null;
  const events = [{ kind: "cardPlayed", inst }];
  combat.energy -= def.cost;
  combat.hand.splice(handIndex, 1);
  combat.cardsThisTurn += 1;
  combat.run.cardsPlayed += 1;

  const targets = def.aoe ? livingEnemies(combat)
    : [combat.enemies[targetIndex] && combat.enemies[targetIndex].hp > 0
        ? combat.enemies[targetIndex] : livingEnemies(combat)[0]].filter(Boolean);

  if (def.self) hurtPlayer(combat, def.self, events, "self");
  if (def.str) combat.str += def.str;
  if (def.block && def.type !== "power") combat.block += def.block;
  if (def.thorns && def.type !== "power") combat.thorns += def.thorns;
  if (def.heal && def.type !== "power") {
    combat.run.hp = Math.min(combat.run.maxHp, combat.run.hp + def.heal);
    events.push({ kind: "heal", amount: def.heal });
  }
  if (def.gold) {
    combat.run.gold += def.gold;
    events.push({ kind: "gold", amount: def.gold });
  }
  if (def.type === "power") {
    if (def.power === "draw") combat.powers.draw += def.draw;
    if (def.power === "energy") combat.powers.energy += def.energy;
    if (def.power === "block") combat.powers.block += def.block;
    if (def.power === "regen") combat.powers.regen += def.heal;
    if (def.power === "thorns") combat.thorns += def.thorns;
    events.push({ kind: "power", name: def.name });
  }
  for (const enemy of targets) {
    if (def.weak) enemy.weak += def.weak;
    if (def.vuln) enemy.vuln += def.vuln;
    if (def.burn) enemy.burn += def.burn;
    if (def.dmg) {
      const hits = def.hits || 1;
      for (let h = 0; h < hits; h++) {
        hurtEnemy(combat, enemy, scaled(def.dmg + combat.str, combat.weak, enemy.vuln), events);
        if (combat.over) break;
      }
    }
  }
  if (def.energy && def.type !== "power") combat.energy += def.energy;
  if (def.draw && def.type !== "power") drawCards(combat, def.draw, events);

  // Storm Lantern: every third card each turn zaps a random foe.
  if (combat.run.relics.includes("storm_lantern") && combat.cardsThisTurn % 3 === 0 && !combat.over) {
    const pool = livingEnemies(combat);
    if (pool.length) hurtEnemy(combat, combat.run.rng.pick(pool), 6, events, "lantern");
  }

  if (def.type === "power" || def.exhaust) combat.exhaust.push(inst);
  else combat.discard.push(inst);
  return events;
}

export function usePotion(combat, slot, targetIndex) {
  const run = combat.run;
  const id = run.potions[slot];
  if (!id || combat.over) return null;
  run.potions[slot] = null;
  const events = [{ kind: "potion", id }];
  // filled in by caller data to keep this module free of potion numbers
  return events;
}

export function applyPotion(combat, def, targetIndex) {
  const events = [];
  if (def.dmg) {
    const enemy = combat.enemies[targetIndex]?.hp > 0 ? combat.enemies[targetIndex] : livingEnemies(combat)[0];
    if (enemy) hurtEnemy(combat, enemy, def.dmg, events, "potion");
  }
  if (def.block) combat.block += def.block;
  if (def.energy) combat.energy += def.energy;
  if (def.draw) drawCards(combat, def.draw, events);
  if (def.str) combat.str += def.str;
  if (def.heal) {
    combat.run.hp = Math.min(combat.run.maxHp, combat.run.hp + def.heal);
    events.push({ kind: "heal", amount: def.heal });
  }
  return events;
}

// Enemy phase, then statuses tick, then the player's next turn begins.
export function endTurn(combat) {
  const events = [{ kind: "enemyPhase" }];
  combat.discard.push(...combat.hand);
  combat.hand = [];
  if (combat.powers.regen) {
    combat.run.hp = Math.min(combat.run.maxHp, combat.run.hp + combat.powers.regen);
    events.push({ kind: "heal", amount: combat.powers.regen });
  }
  // Burn ticks before foes act, so a burning enemy may die on its own doorstep.
  for (const enemy of livingEnemies(combat)) {
    if (enemy.burn > 0) {
      hurtEnemy(combat, enemy, enemy.burn, events, "burn");
      enemy.burn -= 1;
    }
  }
  for (const enemy of livingEnemies(combat)) {
    if (combat.over) break;
    enemy.block = 0;
    const move = enemy.intent;
    events.push({ kind: "enemyActs", enemy, move });
    if (move.kind === "attack" || move.kind === "multi") {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        hurtPlayer(combat, scaled((move.dmg || 0) + enemy.str, enemy.weak, combat.vuln), events);
        if (combat.thorns > 0 && enemy.hp > 0) hurtEnemy(combat, enemy, combat.thorns, events, "thorns");
        if (combat.over) break;
      }
      if (move.burn) combat.burn += move.burn;
      if (move.weak) combat.weak += move.weak;
      if (move.vuln) combat.vuln += move.vuln;
    } else if (move.kind === "defend") {
      enemy.block += move.block;
    } else if (move.kind === "buff") {
      enemy.str += move.str;
    } else if (move.kind === "debuff") {
      if (move.weak) combat.weak += move.weak;
      if (move.vuln) combat.vuln += move.vuln;
    }
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.vuln > 0) enemy.vuln -= 1;
    if (enemy.hp > 0) chooseIntent(combat.run, enemy);
  }
  if (combat.weak > 0) combat.weak -= 1;
  if (combat.vuln > 0) combat.vuln -= 1;
  if (!combat.over) events.push(...startTurn(combat));
  return events;
}

export function combatRewards(run, nodeType) {
  const goldBase = nodeType === "elite" ? run.rng.int(38, 55)
    : nodeType === "boss" ? 120 : run.rng.int(14, 26);
  const gold = run.relics.includes("gilded_atlas") ? Math.round(goldBase * 1.3) : goldBase;
  return { gold };
}
