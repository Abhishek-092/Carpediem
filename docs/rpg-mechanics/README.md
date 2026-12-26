# CarpeDiem RPG Mechanics

CarpeDiem turns everyday planning into a calm, forgiving real-life RPG. The system rewards steady streaks and comebacks rather than punishing missed days.

## Documents in This Folder

- [Classes, Evolutions & Equipment](./classes-and-equipment.md): The **Knight**, **Wizard**, and **Ranger** paths, evolution tiers, all 5 gear slots, the 10-item equipment catalog, and active perk rules.
- [Quests, Streaks, Attributes & Auto-Tagging](./quests-streaks-and-tags.md): Quest tiers, XP/Gold/Pearl formulas, Grace Buffer streaks, accountability modes, smart auto-tagging, Focus Timer, Roadmaps, Deadlines, and Achievement medals.

## Design Principles

1. **No hard streak cliffs**: Streaks use a forgiving Grace Buffer instead of erasing weeks of progress after one busy day.
2. **No permanent debuffs**: Earlier negative XP debt and permanent `-90%` stat damage mechanics were removed completely.
3. **Earned progression**: Gear is priced across multiple days of real quests so equipping new ornaments feels meaningful.
4. **Strict equip rules**: You own gear in your Inventory, can equip at most one item per slot, and unequipped items grant zero perks.
5. **Local-first transparency**: Every mechanic runs deterministically on your device in `src/lib/db.js`, `src/lib/equipment.js`, and `src/lib/constants.js`.

## Leveling & XP Curve

Required XP per level grows by 12% and rounds to the nearest 50 XP:

$$\Delta\text{XP}(L) = 50 \times \text{round}\left(\frac{1000 \times 1.12^L}{50}\right)$$

$$\text{Total XP}(L) = \sum_{i=0}^{L-1} \Delta\text{XP}(i)$$

| Level | XP to Next Level | Total XP Required |
| :--- | :--- | :--- |
| **0** | 1,000 XP | 0 XP |
| **1** | 1,100 XP | 1,000 XP |
| **2** | 1,250 XP | 2,100 XP |
| **3** | 1,400 XP | 3,350 XP |
| **5** | 1,750 XP | 6,300 XP |
| **6** | 1,950 XP | 8,050 XP |
| **10** | 3,100 XP | 17,450 XP |
| **15** | 5,450 XP | 37,200 XP |
| **20** | 9,650 XP | 71,950 XP |
| **25** | 17,000 XP | 133,250 XP |

## Companion Guide: CheezWhiz

**CheezWhiz** is a small hooded wizard guide who lives below your Hero card and on the loading screen.

- Reacts gently to your day (`idle`, `celebrating`, `returning`, `resting`, `allDone`, `loading`).
- Tapping CheezWhiz speaks *"Are you ready to seize the day, my son?"* in a slow, deep wizard voice via the device Web Speech API.
- Your evolving **Hero** remains the main protagonist; CheezWhiz only guides and encourages.
