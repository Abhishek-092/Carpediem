# Quests, Streaks, Attributes & Auto-Tagging

## Quest Effort Tiers

Instead of flat rewards for every task, quests scale by time and effort (`src/lib/constants.js` and `src/lib/db.js`):

| Tier | Typical Effort | Base XP | Base Gold | Base Pearls |
| :--- | :--- | :--- | :--- | :--- |
| **Errand** | 5 to 15 min | 15 XP | 5 g | 0 p |
| **Quest** | 20 to 45 min | 35 XP | 12 g | 1 p |
| **Challenge** | 1 to 2 hrs | 60 XP | 25 g | 3 p |
| **Boss** | Big milestone | 100 XP | 45 g | 6 p |

## Currencies

- **XP**: Drives Hero level and evolution tier.
- **Gold (g)**: Earned from completing quests (and Focus Timer with Chronos Astrolabe). Spent on Hero ornaments and custom rewards.
- **Pearls (p)**: Earned from `Quest`, `Challenge`, and `Boss` tasks (plus streak consistency bonuses).
- **Elysian Stars (s)**: Earned from unlocking Achievement milestones (+5 stars each).

## Quest Types & Cadences

Standard lists include **Daily**, **Weekly**, **Monthly**, **Quarterly**, **Yearly**, and **Deadlines** (upcoming exams, trips, and project dates). You can also add custom lists with optional reset intervals (every N days, weeks, or months).

- **Normal Quest**: One-off item for the current period.
- **Priority Quest**: Sorts to the top with a subtle danger border and priority badge.
- **Streak Quest**: Repeating item evaluated lazily across period boundaries.
- **Deadlines**: Date-tracked milestones with live countdown labels (`Today`, `Tomorrow`, `In N days`).

In **Edit mode** (pencil icon on any list), **Edit** and **Delete** buttons stay permanently visible on every task card, including completed items and deadlines.

## Active Streaks & Grace Buffer

When a streak quest is active (not cooling in grace), its entire card displays a subtle GPU-accelerated **burning ember effect** (amber border pulse, bottom flame wave, and rising ember motes; honors reduced-motion preferences).

### Streak XP Multiplier

$$\text{Base Streak XP} = \lfloor \text{xpReward} \times (1 + 0.32 \times \ln(1 + \text{streakCount})) \rfloor$$

Equipped gear bonuses (`allXpBonus`, `streakXpBonus`, `mindXpBonus`) apply on top of base XP.

### Forgiving Grace Buffer

Missing a single period does not immediately erase your streak. Instead, the streak enters a **saved/cooling** state for your base grace buffer plus any extra days granted by equipped cloaks (**Emberweave Mantle** `+1 day`, **Phoenix Shroud** `+2 days`).

## Accountability Modes & Balance Log

Choose how missed quests behave inside **Settings**:

| Mode | Skip Penalty Multiplier | Description |
| :--- | :--- | :--- |
| **Gentle** *(default)* | `0.0x` | Zero XP loss on missed quests. Built for returning easily. |
| **Balanced** | `0.25x` | Light XP friction when skipping a quest. |
| **Focused** | `0.5x` | Moderate stakes for tighter accountability. |

The **Balance Log** tracks off-track time (scrolling, gaming, etc.) with gentle, capped daily friction (`min(60, round(minutes * level * 0.25))`) and **zero permanent stat debuffs**.

## Attributes & Smart Auto-Tagging

Each completed quest adds **+2 points** to the stat behind every attached tag (displayed on Home as **Vitality**, **Intellect**, **Craft**, **Presence**, and on Profile as a 6-axis radar chart):

| Tag | Profile Stat | Home Attribute Group |
| :--- | :--- | :--- |
| `fitness` | `health` | Vitality |
| `academics` | `learning` | Intellect |
| `career`, `finance` | `career` | Intellect |
| `creative` | `creative` | Craft |
| `social` | `social` | Presence |
| `mindset` | `personality` | Presence |

### How Auto-Tagging Works

`inferTagsFromTitle(title)` in `src/lib/constants.js` automatically detects tags while you type in Quick Add, New Quest, and Roadmap creation:

1. **Strips filler phrases** (such as `"work on"`, `"improve"`, `"focus on"`, `"prepare for"`) so generic verbs do not hijack classification.
2. **Exact word-boundary matching** prevents false hits (for example, `"art"` will not match `"party"`, and `"plan"` will not match `"plant"`).
3. **Weighted scoring**: Multi-word phrases score highest (`4`), specific domain nouns score medium (`2.5`), and weak generic terms score low (`1`).
4. **Compound-clause splitting**: Splits titles on commas, `;`, `+`, `and`, `&`, `then`, and `also` so multi-area tasks reward each relevant stat.

Examples:
- `"study cybersecurity"` -> `["academics"]`
- `"work on communication skills"` -> `["social"]`
- `"study cybersecurity and work on communication skills"` -> `["academics", "social"]`
- `"run 5k, meditate, and read 1 chapter"` -> `["fitness", "mindset", "academics"]`
- `"build portfolio website"` -> `["career"]`
- `"rebalance investment portfolio"` -> `["finance"]`

Clicking any tag chip in the **New quest** modal manually overrides auto-detection for that quest.

## Focus Timer, Roadmaps & Achievement Medals

- **Focus Timer**: `15m`, `25m`, or `45m` radial timer awarding `+10 XP` per completed session (boosted by equipped Relics), haptic feedback, optional chime, and local notification.
- **Roadmaps** (`/modules`): Break large goals into phases and chapters; activating a roadmap injects step quests onto your daily board automatically using tier-aligned XP and auto-inferred tags.
- **Achievement Medals** (`/achievements`): Category-shaped SVG medals (Shield for Resilience, Hex Crest for Milestones, Sunburst for Rhythm, Medallion for Journey/Reflection) across Bronze, Silver, Antique Gold, and Radiant Gold tiers. Toast notifications use positive, encouraging titles synced between `src/lib/constants.js` and `src/lib/db.js`.
