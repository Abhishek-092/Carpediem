/**
 * Real-life RPG Equipment & Ornaments Catalog.
 * Every ornament renders directly on the evolving HeroAvatar AND grants
 * an active, useful perk wired into quests, streaks, focus timer, and economy.
 */

export const EQUIPMENT_SLOTS = [
  { id: "cloak", label: "Cloak" },
  { id: "headgear", label: "Headgear" },
  { id: "relic", label: "Relic" },
  { id: "charm", label: "Charm" },
  { id: "aura", label: "Aura" },
];

export const HERO_PATHS = [
  { id: "knight", label: "Knight", weaponHint: "Blades & shield", accent: "#E5A93B" },
  { id: "wizard", label: "Wizard", weaponHint: "Staves & runes", accent: "#6C94B8" },
  { id: "ranger", label: "Ranger", weaponHint: "Longbows & quiver", accent: "#5BA87E" },
];

export const DEFAULT_HERO_PATH = "knight";

export function getHeroPathLabel(heroPath = DEFAULT_HERO_PATH) {
  return HERO_PATHS.find((p) => p.id === heroPath)?.label || "Knight";
}

export const HERO_TIERS_BY_PATH = {
  knight: [
    { tier: 1, minLevel: 0, title: "Recruit", note: "First blade in hand" },
    { tier: 2, minLevel: 3, title: "Guard", note: "Steel & steady watch" },
    { tier: 3, minLevel: 6, title: "Knight", note: "Leading every morning" },
    { tier: 4, minLevel: 10, title: "Captain", note: "Keeper of long streaks" },
    { tier: 5, minLevel: 15, title: "Commander", note: "Master of daily resolve" },
  ],
  wizard: [
    { tier: 1, minLevel: 0, title: "Apprentice", note: "First step in craft" },
    { tier: 2, minLevel: 3, title: "Student", note: "Building daily rituals" },
    { tier: 3, minLevel: 6, title: "Mage", note: "Sharp, steady focus" },
    { tier: 4, minLevel: 10, title: "Wizard", note: "Command of time" },
    { tier: 5, minLevel: 15, title: "Sage", note: "Calm mastery" },
  ],
  ranger: [
    { tier: 1, minLevel: 0, title: "Scout", note: "Finding the trail" },
    { tier: 2, minLevel: 3, title: "Tracker", note: "Consistent stride" },
    { tier: 3, minLevel: 6, title: "Archer", note: "Clear aim on goals" },
    { tier: 4, minLevel: 10, title: "Ranger", note: "Steady through setbacks" },
    { tier: 5, minLevel: 15, title: "Master", note: "Seasoned pathkeeper" },
  ],
};

export const HERO_TIERS = HERO_TIERS_BY_PATH.knight;

export function getHeroTiersForPath(heroPath = DEFAULT_HERO_PATH) {
  return HERO_TIERS_BY_PATH[heroPath] || HERO_TIERS_BY_PATH.knight;
}

export function getHeroTier(level = 0, heroPath = DEFAULT_HERO_PATH) {
  const list = getHeroTiersForPath(heroPath);
  let active = list[0];
  for (const t of list) {
    if (level >= t.minLevel) active = t;
  }
  return active;
}

export const EQUIPMENT_CATALOG = [
  // CLOAKS: Streak Flame Protection
  {
    id: "emberweave_mantle",
    name: "Emberweave Mantle",
    slot: "cloak",
    rarity: "rare",
    cost: 420,
    currency: "gold",
    perkShort: "+1 streak grace day",
    perkDetail: "Shields streak flames for 1 extra missed day before cooling.",
    accent: "#B85D43",
    tierGroup: "streak_shield",
    perks: { extraGraceDays: 1 },
  },
  {
    id: "phoenix_shroud",
    name: "Phoenix Shroud",
    slot: "cloak",
    rarity: "legendary",
    cost: 1600,
    currency: "gold",
    perkShort: "+2 grace days · +25% streak XP",
    perkDetail: "Evolved mantle. Guards flames 2 extra days and boosts streak XP by 25%.",
    accent: "#D9773A",
    tierGroup: "streak_shield",
    perks: { extraGraceDays: 2, streakXpBonus: 0.25 },
  },

  // HEADGEAR: Learning & Career XP
  {
    id: "scholars_circlet",
    name: "Scholar's Circlet",
    slot: "headgear",
    rarity: "uncommon",
    cost: 220,
    currency: "gold",
    perkShort: "+15% study & career XP",
    perkDetail: "Brass brow band that boosts Academics and Career quest XP by 15%.",
    accent: "#5A8AC2",
    tierGroup: "mind_crown",
    perks: { mindXpBonus: 0.15 },
  },
  {
    id: "astral_crown",
    name: "Astral Crown",
    slot: "headgear",
    rarity: "epic",
    cost: 900,
    currency: "gold",
    perkShort: "+25% study & career XP · +5g",
    perkDetail: "Evolved gilded crown. Adds +25% XP and +5 gold on Academics and Career quests.",
    accent: "#E5A93B",
    tierGroup: "mind_crown",
    perks: { mindXpBonus: 0.25, mindGoldBonus: 5 },
  },

  // RELICS: Focus Timer Boosts
  {
    id: "brass_hourglass",
    name: "Brass Hourglass",
    slot: "relic",
    rarity: "rare",
    cost: 380,
    currency: "gold",
    perkShort: "+5 focus timer XP",
    perkDetail: "Pocket hourglass granting +15 XP per completed focus session instead of +10.",
    accent: "#C9A25C",
    tierGroup: "focus_relic",
    perks: { focusXpBonus: 5 },
  },
  {
    id: "chronos_astrolabe",
    name: "Chronos Astrolabe",
    slot: "relic",
    rarity: "legendary",
    cost: 1500,
    currency: "gold",
    perkShort: "+10 focus XP · +5g per session",
    perkDetail: "Spinning bronze astrolabe. Doubles focus XP (+20 total) and awards +5 gold.",
    accent: "#E5A93B",
    tierGroup: "focus_relic",
    perks: { focusXpBonus: 10, focusGoldBonus: 5 },
  },

  // CHARMS: Gold & Comeback
  {
    id: "wayfarer_compass",
    name: "Wayfarer's Compass",
    slot: "charm",
    rarity: "uncommon",
    cost: 180,
    currency: "gold",
    perkShort: "+20% gold from quests",
    perkDetail: "Iron and amber compass that increases gold earned from daily quests by 20%.",
    accent: "#5BA87E",
    tierGroup: "compass",
    perks: { goldMultiplier: 0.2 },
  },
  {
    id: "hearthstone_lantern",
    name: "Hearthstone Lantern",
    slot: "charm",
    rarity: "rare",
    cost: 480,
    currency: "gold",
    perkShort: "1.5× comeback XP",
    perkDetail: "Warm hip lantern that grants 50% bonus XP on your first quest back after a break.",
    accent: "#F4C25B",
    tierGroup: "lantern",
    perks: { comebackXpBonus: 0.5 },
  },

  // AURAS: Skip Protection & Global Boost
  {
    id: "sage_wreath",
    name: "Sage Leaf Aura",
    slot: "aura",
    rarity: "rare",
    cost: 440,
    currency: "gold",
    perkShort: "50% softer skip penalty",
    perkDetail: "Gentle drifting petals halve XP friction when skipping a quest.",
    accent: "#5BA87E",
    tierGroup: "aura",
    perks: { penaltyReduction: 0.5 },
  },
  {
    id: "dawnlight_halo",
    name: "Dawnlight Halo",
    slot: "aura",
    rarity: "mythic",
    cost: 2400,
    currency: "gold",
    perkShort: "+15% all quest XP · +1p deep",
    perkDetail: "Rotating golden meridian ring. Grants +15% XP everywhere and +1 pearl on Deep quests.",
    accent: "#F4C25B",
    tierGroup: "aura",
    perks: { allXpBonus: 0.15, deepPearlBonus: 1 },
  },
];

export function getEquipmentById(id) {
  return EQUIPMENT_CATALOG.find((item) => item.id === id) || null;
}

/**
 * Computes combined active perks from the user's equippedGear map:
 * { cloak: 'emberweave_mantle', headgear: 'scholars_circlet', ... }
 */
export function getEquipmentBonuses(equippedGear = {}, ownedGear = null) {
  const bonuses = {
    extraGraceDays: 0,
    streakXpBonus: 0,
    mindXpBonus: 0,
    mindGoldBonus: 0,
    focusXpBonus: 0,
    focusGoldBonus: 0,
    goldMultiplier: 0,
    comebackXpBonus: 0,
    penaltyReduction: 0,
    allXpBonus: 0,
    deepPearlBonus: 0,
    activeItems: [],
  };

  if (!equippedGear || typeof equippedGear !== "object") return bonuses;

  // Enforce strict 1 item per known slot + ownership check when ownedGear is provided
  const validSlots = new Set(EQUIPMENT_SLOTS.map((s) => s.id));
  const seenSlots = new Set();

  Object.entries(equippedGear).forEach(([slot, itemId]) => {
    if (!itemId || !validSlots.has(slot) || seenSlots.has(slot)) return;
    if (Array.isArray(ownedGear) && !ownedGear.includes(itemId)) return;
    const item = getEquipmentById(itemId);
    if (!item || item.slot !== slot || !item.perks) return;

    seenSlots.add(slot);
    bonuses.activeItems.push(item);
    Object.entries(item.perks).forEach(([key, val]) => {
      if (typeof val === "number" && key in bonuses) {
        if (key === "penaltyReduction") {
          bonuses[key] = Math.max(bonuses[key], val);
        } else {
          bonuses[key] += val;
        }
      }
    });
  });

  return bonuses;
}
