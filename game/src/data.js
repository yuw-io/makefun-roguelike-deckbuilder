// Ashen Atlas content: every card, foe, relic, potion and roadside event.
// Card effects are plain fields; combat.js interprets them, so new cards are data, not code.

export const CARDS = {
  // starter deck
  chart_strike: { name: "Chart Strike", cost: 1, type: "attack", rarity: "starter", icon: "🗡️",
    text: "Deal <b>{dmg}</b> damage.", dmg: 6, up: { dmg: 9 } },
  ink_guard: { name: "Ink Guard", cost: 1, type: "skill", rarity: "starter", icon: "🛡️",
    text: "Gain <b>{block}</b> Block.", block: 5, up: { block: 8 } },
  survey: { name: "Survey the Ash", cost: 0, type: "skill", rarity: "starter", icon: "🧭",
    text: "Draw <b>{draw}</b> cards. Exhaust.", draw: 2, exhaust: true, up: { draw: 3 } },

  // common attacks
  ember_arc: { name: "Ember Arc", cost: 1, type: "attack", rarity: "common", icon: "🔥",
    text: "Deal <b>{dmg}</b> damage. Apply <b>{burn}</b> Burn.", dmg: 5, burn: 2, up: { dmg: 7, burn: 3 } },
  twin_compass: { name: "Twin Compass", cost: 1, type: "attack", rarity: "common", icon: "✂️",
    text: "Deal <b>{dmg}</b> damage <b>{hits}</b> times.", dmg: 4, hits: 2, up: { dmg: 5 } },
  salt_lash: { name: "Salt Lash", cost: 1, type: "attack", rarity: "common", icon: "🌊",
    text: "Deal <b>{dmg}</b> damage. Apply <b>{weak}</b> Weak.", dmg: 6, weak: 1, up: { dmg: 8, weak: 2 } },
  pin_the_map: { name: "Pin the Map", cost: 1, type: "attack", rarity: "common", icon: "📌",
    text: "Deal <b>{dmg}</b> damage. Apply <b>{vuln}</b> Vulnerable.", dmg: 5, vuln: 2, up: { dmg: 7, vuln: 3 } },
  ashfall: { name: "Ashfall", cost: 1, type: "attack", rarity: "common", icon: "🌋",
    text: "Deal <b>{dmg}</b> damage to ALL enemies.", dmg: 5, aoe: true, up: { dmg: 8 } },
  quick_sketch: { name: "Quick Sketch", cost: 0, type: "attack", rarity: "common", icon: "✏️",
    text: "Deal <b>{dmg}</b> damage. Draw <b>1</b> card.", dmg: 3, draw: 1, up: { dmg: 5 } },
  // common skills
  parchment_wall: { name: "Parchment Wall", cost: 1, type: "skill", rarity: "common", icon: "📜",
    text: "Gain <b>{block}</b> Block. Draw <b>1</b> card.", block: 6, draw: 1, up: { block: 9 } },
  steady_hand: { name: "Steady Hand", cost: 1, type: "skill", rarity: "common", icon: "✋",
    text: "Gain <b>{str}</b> Strength.", str: 2, up: { str: 3 } },
  second_wind: { name: "Second Wind", cost: 1, type: "skill", rarity: "common", icon: "💨",
    text: "Gain <b>{energy}</b> Energy. Draw <b>{draw}</b> card.", energy: 1, draw: 1, up: { draw: 2 } },
  tide_turns: { name: "Tide Turns", cost: 1, type: "skill", rarity: "common", icon: "🌀",
    text: "Apply <b>{weak}</b> Weak and <b>{vuln}</b> Vulnerable to ALL enemies.",
    weak: 1, vuln: 1, aoe: true, up: { weak: 2, vuln: 2 } },
  field_dressing: { name: "Field Dressing", cost: 1, type: "skill", rarity: "common", icon: "🩹",
    text: "Heal <b>{heal}</b> HP. Exhaust.", heal: 6, exhaust: true, up: { heal: 10 } },
  bramble_ink: { name: "Bramble Ink", cost: 1, type: "skill", rarity: "common", icon: "🌿",
    text: "Gain <b>{block}</b> Block and <b>{thorns}</b> Thorns.", block: 5, thorns: 3, up: { block: 7, thorns: 5 } },

  // uncommon
  cartographers_fury: { name: "Cartographer's Fury", cost: 2, type: "attack", rarity: "uncommon", icon: "⚔️",
    text: "Deal <b>{dmg}</b> damage.", dmg: 15, up: { dmg: 20 } },
  meridian_cut: { name: "Meridian Cut", cost: 2, type: "attack", rarity: "uncommon", icon: "🌐",
    text: "Deal <b>{dmg}</b> damage to ALL enemies. Apply <b>{burn}</b> Burn to ALL.",
    dmg: 8, burn: 2, aoe: true, up: { dmg: 11, burn: 3 } },
  needle_storm: { name: "Needle Storm", cost: 2, type: "attack", rarity: "uncommon", icon: "🌧️",
    text: "Deal <b>{dmg}</b> damage <b>{hits}</b> times.", dmg: 3, hits: 4, up: { dmg: 4 } },
  blood_ink: { name: "Blood Ink", cost: 0, type: "skill", rarity: "uncommon", icon: "🩸",
    text: "Lose <b>{self}</b> HP. Gain <b>{energy}</b> Energy. Draw <b>{draw}</b> cards.",
    self: 3, energy: 1, draw: 2, up: { draw: 3 } },
  bastion: { name: "Bastion of Charts", cost: 2, type: "skill", rarity: "uncommon", icon: "🏰",
    text: "Gain <b>{block}</b> Block.", block: 14, up: { block: 19 } },
  redraw: { name: "Redraw the Coast", cost: 1, type: "skill", rarity: "uncommon", icon: "🗺️",
    text: "Draw <b>{draw}</b> cards.", draw: 3, up: { draw: 4 } },
  kindling: { name: "Kindling", cost: 1, type: "skill", rarity: "uncommon", icon: "🪵",
    text: "Apply <b>{burn}</b> Burn. Gain <b>{energy}</b> Energy.", burn: 4, energy: 1, up: { burn: 6 } },
  anchor_drop: { name: "Anchor Drop", cost: 2, type: "attack", rarity: "uncommon", icon: "⚓",
    text: "Deal <b>{dmg}</b> damage. Gain <b>{block}</b> Block.", dmg: 10, block: 8, up: { dmg: 13, block: 11 } },
  echo_compass: { name: "Echo Compass", cost: 1, type: "power", rarity: "uncommon", icon: "🔔",
    text: "At the start of your turn, draw <b>{draw}</b> extra card.", power: "draw", draw: 1, up: { draw: 2 } },
  ember_heart: { name: "Ember Heart", cost: 1, type: "power", rarity: "uncommon", icon: "❤️‍🔥",
    text: "At the start of your turn, gain <b>{energy}</b> Energy.", power: "energy", energy: 1, up: { cost: 0 } },
  thorn_atlas: { name: "Thorn Atlas", cost: 1, type: "power", rarity: "uncommon", icon: "🌵",
    text: "Gain <b>{thorns}</b> Thorns.", power: "thorns", thorns: 4, up: { thorns: 6 } },

  // rare
  eclipse_strike: { name: "Eclipse Strike", cost: 3, type: "attack", rarity: "rare", icon: "🌑",
    text: "Deal <b>{dmg}</b> damage. Apply <b>{vuln}</b> Vulnerable and <b>{weak}</b> Weak.",
    dmg: 24, vuln: 2, weak: 2, up: { dmg: 32 } },
  firestorm_page: { name: "Firestorm Page", cost: 2, type: "attack", rarity: "rare", icon: "☄️",
    text: "Deal <b>{dmg}</b> damage to ALL enemies. Apply <b>{burn}</b> Burn to ALL.",
    dmg: 13, burn: 4, aoe: true, up: { dmg: 17, burn: 5 } },
  grand_meridian: { name: "Grand Meridian", cost: 2, type: "power", rarity: "rare", icon: "🌟",
    text: "Gain <b>{str}</b> Strength. At the start of your turn, gain <b>{block}</b> Block.",
    power: "block", str: 2, block: 5, up: { str: 3, block: 7 } },
  phoenix_margin: { name: "Phoenix Margin", cost: 1, type: "power", rarity: "rare", icon: "🦅",
    text: "At the end of your turn, heal <b>{heal}</b> HP.", power: "regen", heal: 3, up: { heal: 5 } },
  atlas_unbound: { name: "Atlas Unbound", cost: 2, type: "skill", rarity: "rare", icon: "📖",
    text: "Draw <b>{draw}</b> cards. Gain <b>{energy}</b> Energy. Exhaust.",
    draw: 4, energy: 2, exhaust: true, up: { cost: 1 } },
  kings_ransom: { name: "King's Ransom", cost: 1, type: "skill", rarity: "rare", icon: "👑",
    text: "Gain <b>{block}</b> Block and <b>{gold}</b> Gold. Exhaust.",
    block: 10, gold: 25, exhaust: true, up: { block: 14, gold: 40 } },
};

export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== "starter");

// Foes of the burning archipelago. move kinds: attack, multi, defend, buff, debuff, summon-less tricks.
export const ENEMIES = {
  cinder_imp: { name: "Cinder Imp", hp: [24, 30], kind: "imp", hue: "#e86a3a",
    moves: [ { kind: "attack", dmg: 7, w: 3 }, { kind: "attack", dmg: 5, burn: 1, w: 2 }, { kind: "buff", str: 2, w: 1 } ] },
  salt_husk: { name: "Salt Husk", hp: [34, 42], kind: "husk", hue: "#cfd8dc",
    moves: [ { kind: "attack", dmg: 9, w: 3 }, { kind: "defend", block: 10, w: 2 }, { kind: "debuff", weak: 1, w: 1 } ] },
  ink_wraith: { name: "Ink Wraith", hp: [28, 36], kind: "wraith", hue: "#7a5fd0",
    moves: [ { kind: "multi", dmg: 3, hits: 3, w: 3 }, { kind: "debuff", vuln: 2, w: 2 }, { kind: "attack", dmg: 11, w: 2 } ] },
  reef_brute: { name: "Reef Brute", hp: [52, 64], kind: "brute", hue: "#4a9e8f",
    moves: [ { kind: "attack", dmg: 13, w: 3 }, { kind: "attack", dmg: 8, weak: 1, w: 2 }, { kind: "defend", block: 14, w: 1 } ] },
  ash_harpy: { name: "Ash Harpy", hp: [30, 38], kind: "harpy", hue: "#d0a24a",
    moves: [ { kind: "multi", dmg: 4, hits: 2, w: 3 }, { kind: "attack", dmg: 10, w: 2 }, { kind: "buff", str: 2, w: 1 } ] },
  tide_cultist: { name: "Tide Cultist", hp: [36, 44], kind: "cultist", hue: "#3a7bd0",
    moves: [ { kind: "buff", str: 3, w: 2 }, { kind: "attack", dmg: 8, w: 3 }, { kind: "debuff", weak: 2, w: 1 } ] },
  magma_tortoise: { name: "Magma Tortoise", hp: [66, 80], kind: "tortoise", hue: "#c94f2e",
    moves: [ { kind: "defend", block: 16, w: 2 }, { kind: "attack", dmg: 15, w: 3 }, { kind: "attack", dmg: 9, burn: 2, w: 2 } ] },
  glass_serpent: { name: "Glass Serpent", hp: [40, 48], kind: "serpent", hue: "#9fd8c9",
    moves: [ { kind: "attack", dmg: 12, w: 3 }, { kind: "multi", dmg: 3, hits: 4, w: 2 }, { kind: "debuff", vuln: 2, w: 1 } ] },
  // elites
  ember_knight: { name: "Ember Knight", hp: [84, 96], kind: "knight", hue: "#e04a3a", elite: true,
    moves: [ { kind: "attack", dmg: 16, w: 3 }, { kind: "multi", dmg: 6, hits: 3, w: 2 },
             { kind: "defend", block: 18, w: 1 }, { kind: "buff", str: 3, w: 1 } ] },
  drowned_cartographer: { name: "Drowned Cartographer", hp: [78, 88], kind: "drowned", hue: "#4a6ad0", elite: true,
    moves: [ { kind: "attack", dmg: 13, vuln: 1, w: 3 }, { kind: "debuff", weak: 2, w: 2 },
             { kind: "multi", dmg: 5, hits: 3, w: 2 }, { kind: "buff", str: 2, w: 1 } ] },
  // boss
  atlas_devourer: { name: "The Atlas Devourer", hp: [172, 172], kind: "devourer", hue: "#b03ad0", boss: true,
    moves: [ { kind: "attack", dmg: 19, w: 3 }, { kind: "multi", dmg: 6, hits: 4, w: 2 },
             { kind: "debuff", weak: 2, vuln: 1, w: 2 }, { kind: "buff", str: 3, w: 1 },
             { kind: "defend", block: 22, w: 1 } ] },
};

export const ENCOUNTERS = [
  ["cinder_imp"], ["salt_husk"], ["cinder_imp", "cinder_imp"], ["ink_wraith"],
  ["ash_harpy"], ["salt_husk", "cinder_imp"], ["tide_cultist"], ["reef_brute"],
  ["ink_wraith", "ash_harpy"], ["glass_serpent"], ["magma_tortoise"],
  ["tide_cultist", "cinder_imp"], ["reef_brute", "ash_harpy"], ["glass_serpent", "ink_wraith"],
];
export const ELITES = [["ember_knight"], ["drowned_cartographer"]];

export const RELICS = {
  brass_compass: { name: "Brass Compass", icon: "🧭", text: "Draw 1 extra card on the first turn of each combat." },
  ember_flask: { name: "Ember Flask", icon: "🏺", text: "Start each combat with 1 extra Energy." },
  salt_amulet: { name: "Salt Amulet", icon: "🧂", text: "Start each combat with 8 Block." },
  iron_quill: { name: "Iron Quill", icon: "🪶", text: "Start each combat with 1 Strength." },
  tide_pearl: { name: "Tide Pearl", icon: "🦪", text: "Heal 4 HP after every combat." },
  gilded_atlas: { name: "Gilded Atlas", icon: "📕", text: "Gain 30% more Gold from combats." },
  thorn_binding: { name: "Thorn Binding", icon: "🌿", text: "Start each combat with 3 Thorns." },
  phoenix_feather: { name: "Phoenix Feather", icon: "🪶", text: "The first time you would die, heal to 30% HP instead." },
  storm_lantern: { name: "Storm Lantern", icon: "🏮", text: "Every 3rd card you play each turn deals 6 damage to a random enemy." },
  merchants_seal: { name: "Merchant's Seal", icon: "🔖", text: "Shop prices are 25% lower." },
  deep_pockets: { name: "Deep Pockets", icon: "🎒", text: "Gain 1 potion slot and 2 random potions now." },
  heart_of_ash: { name: "Heart of Ash", icon: "🖤", text: "Raise max HP by 12 and heal 12." },
};

export const POTIONS = {
  ember_tonic: { name: "Ember Tonic", icon: "🧪", text: "Deal 14 damage to an enemy.", dmg: 14 },
  ward_draught: { name: "Ward Draught", icon: "🫙", text: "Gain 14 Block.", block: 14 },
  swift_elixir: { name: "Swift Elixir", icon: "🍶", text: "Gain 2 Energy and draw 2 cards.", energy: 2, draw: 2 },
  mending_brew: { name: "Mending Brew", icon: "🍵", text: "Heal 16 HP.", heal: 16 },
  fury_phial: { name: "Fury Phial", icon: "⚗️", text: "Gain 2 Strength.", str: 2 },
};

export const EVENTS = [
  { id: "shrine", icon: "⛩️", title: "Shrine of the First Chart",
    text: "A stone shrine holds a chart older than the burning. Its ink still moves, redrawing a coastline that no longer exists. An offering bowl waits, warm to the touch.",
    options: [
      { label: "Leave an offering of blood", sub: "Lose 8 HP. Gain a random relic.", effect: "blood_relic" },
      { label: "Study the moving ink", sub: "Upgrade a random card.", effect: "upgrade_random" },
      { label: "Walk on", sub: "Nothing happens.", effect: "nothing" } ] },
  { id: "ferryman", icon: "⛵", title: "The Ferryman of Cinders",
    text: "A ferryman poles a boat across a river of slow lava. \"One crossing,\" he says, \"paid in coin, or in memory. I am not particular.\"",
    options: [
      { label: "Pay the fare", sub: "Pay 45 Gold. Gain a random relic.", effect: "pay_relic" },
      { label: "Trade a memory", sub: "Remove a random card from your deck.", effect: "remove_random" },
      { label: "Swim instead", sub: "Lose 10 HP. Gain 60 Gold.", effect: "swim" } ] },
  { id: "library", icon: "📚", title: "The Sunken Library",
    text: "Shelves rise from black water, books chained and whispering. One volume is open to a page with your name written in the margin, in your own hand.",
    options: [
      { label: "Read the page", sub: "Add a random rare card to your deck.", effect: "rare_card" },
      { label: "Take the dry rations", sub: "Heal 18 HP.", effect: "heal18" },
      { label: "Close the book", sub: "Nothing happens.", effect: "nothing" } ] },
  { id: "forge", icon: "🔨", title: "Forge of the Last Smith",
    text: "The last smith of the archipelago works a forge fed by burning maps. She eyes your deck the way other people eye raw ore.",
    options: [
      { label: "Reforge a card", sub: "Upgrade a random card. Lose 5 HP.", effect: "forge_upgrade" },
      { label: "Buy her wares", sub: "Pay 35 Gold. Gain 2 random potions.", effect: "buy_potions" },
      { label: "Warm your hands", sub: "Heal 8 HP.", effect: "heal8" } ] },
];
