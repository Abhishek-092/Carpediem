# Classes, Evolutions & Equipment

Every player controls an evolving full-body Hero rendered directly from level, chosen class path, and equipped gear (`src/components/ui/HeroAvatar.jsx`).

## Hero Paths & Evolution Tiers

You can switch between three paths anytime from **Profile** (internal IDs remain stable for save compatibility):

| Path (Display Name) | Internal ID | Weapons & Visual Style | Lv 0+ | Lv 3+ | Lv 6+ | Lv 10+ | Lv 15+ |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Knight** *(default)* | `knight` | Blades & heraldic kite shield | Recruit | Guard | Knight | Captain | Commander |
| **Wizard** | `wizard` | Staves & arcane runes | Apprentice | Student | Mage | Wizard | Sage |
| **Ranger** | `ranger` | Recurve longbow & back quiver | Scout | Tracker | Archer | Ranger | Master |

## Equipment Slots & Rules

There are **5 slots**: `cloak`, `headgear`, `relic`, `charm`, and `aura`.

- **Strict 1-item-per-slot**: Equipping a new item in an occupied slot automatically unequips the previous item.
- **Inventory ownership check**: Buying an ornament adds it to your **Inventory** (`/inventory`). Perks only apply when an item is **both owned and equipped** (`getEquipmentBonuses(equippedGear, ownedGear)`).
- **Visual color tinting**: Equipped ornaments render directly on your Hero and tint matching trim/outfit accents.
- **Rarity card styling in Shop**:
  - **Common**: Neutral slate
  - **Uncommon**: Sage green
  - **Rare**: Cool blue (`#5A8AC2`)
  - **Epic**: Muted violet
  - **Legendary**: Antique gold
  - **Mythic**: Radiant gold

## Equipment & Ornaments Catalog

Prices are balanced so items are earned across multiple days of consistent quests rather than unlocked immediately.

### Cloaks (Streak Flame Protection)

| Item | Rarity | Cost | Active Perk |
| :--- | :--- | :--- | :--- |
| **Emberweave Mantle** | Rare | 420 g | +1 streak grace day |
| **Phoenix Shroud** | Legendary | 1,600 g | +2 streak grace days, +25% streak XP |

### Headgear (Academics & Career Boost)

| Item | Rarity | Cost | Active Perk |
| :--- | :--- | :--- | :--- |
| **Scholar's Circlet** | Uncommon | 220 g | +15% Academics & Career XP |
| **Astral Crown** | Epic | 900 g | +25% Academics & Career XP, +5 g on those quests |

### Relics (Focus Timer Boosts)

| Item | Rarity | Cost | Active Perk |
| :--- | :--- | :--- | :--- |
| **Brass Hourglass** | Rare | 380 g | +5 Focus Timer XP (+15 total per session) |
| **Chronos Astrolabe** | Legendary | 1,500 g | +10 Focus Timer XP (+20 total), +5 g per session |

### Charms (Gold & Comeback)

| Item | Rarity | Cost | Active Perk |
| :--- | :--- | :--- | :--- |
| **Wayfarer's Compass** | Uncommon | 180 g | +20% gold from quests |
| **Hearthstone Lantern** | Rare | 480 g | 1.5x comeback XP after a break |

### Auras (Skip Protection & Global Boost)

| Item | Rarity | Cost | Active Perk |
| :--- | :--- | :--- | :--- |
| **Sage Leaf Aura** | Rare | 440 g | 50% softer skip penalty |
| **Dawnlight Halo** | Mythic | 2,400 g | +15% all quest XP, +1 pearl on deep quests |

## Custom Real-Life Rewards

Besides Hero gear, the **My rewards** tab in `/shop` lets you create custom real-life rewards (for example, a coffee walk, episode, or break) bought with gold. Redeemed rewards move into **Inventory → Rewards** until you tap **Use**.
