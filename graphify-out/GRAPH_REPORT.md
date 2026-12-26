# Graph Report - Carpediem  (2026-12-25)

## Corpus Check
- 24 files · ~0 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 135 nodes · 483 edges · 13 communities (11 shown, 2 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 10
- Community 11

## God Nodes (most connected - your core abstractions)
1. `Home()` - 36 edges
2. `useAuth()` - 25 edges
3. `getSystemDate()` - 22 edges
4. `TopNav()` - 18 edges
5. `getUserProfile()` - 15 edges
6. `SystemFeedback()` - 14 edges
7. `getLevelForXP()` - 13 edges
8. `parseFirestoreDate()` - 12 edges
9. `executeDailyReset()` - 12 edges
10. `ShopPage()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `AchievementsPage()` --calls--> `TopNav()`  [EXTRACTED]
  src/app/achievements/page.jsx → src/components/ui/TopNav.jsx
- `AchievementsPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/achievements/page.jsx → src/context/AuthContext.jsx
- `AchievementsPage()` --calls--> `getLevelForXP()`  [EXTRACTED]
  src/app/achievements/page.jsx → src/lib/db.js
- `DownloadPage()` --calls--> `TopNav()`  [EXTRACTED]
  src/app/download/page.jsx → src/components/ui/TopNav.jsx
- `InventoryPage()` --calls--> `SystemFeedback()`  [EXTRACTED]
  src/app/inventory/page.jsx → src/components/ui/SystemFeedback.jsx

## Import Cycles
- None detected.

## Communities (13 total, 2 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.21
Nodes (17): AddTaskModal(), ATTRIBUTE_COLORS, AVAILABLE_TAGS, CORE_ATTRIBUTES, TAG_COLORS, ATTRIBUTE_COLORS, AVAILABLE_TAGS, CORE_ATTRIBUTES (+9 more)

### Community 1 - "Community 1"
Cohesion: 0.14
Nodes (13): inter, metadata, RootLayout(), spaceGrotesk, viewport, AuthContext, AuthProvider(), VIOLATION_LEVELS (+5 more)

### Community 2 - "Community 2"
Cohesion: 0.20
Nodes (11): ACHIEVEMENTS_LIST, ProfilePage(), ProtocolAvatar(), DashboardLayout(), CharacterPanel(), chartPlugins, spokeLabelsPlugin, StatRadarChart() (+3 more)

### Community 3 - "Community 3"
Cohesion: 0.29
Nodes (15): ACHIEVEMENTS, calculateTitle(), completeTask(), createUserProfile(), evaluateStreakTask(), executeDailyReset(), failTask(), getTaskPenaltyMultiplier() (+7 more)

### Community 4 - "Community 4"
Cohesion: 0.27
Nodes (13): getReviewTaskPriority(), Home(), LevelDownOverlay(), LevelUpOverlay(), deleteTask(), deleteTasksByFrequency(), getTasks(), logAddiction() (+5 more)

### Community 5 - "Community 5"
Cohesion: 0.50
Nodes (7): ReorderTaskItem(), TaskBoard(), TaskItem(), createTask(), getCustomIntervalBoundaries(), getPeriodBoundaries(), getSystemDate()

### Community 6 - "Community 6"
Cohesion: 0.46
Nodes (7): ShopPage(), createReward(), deleteReward(), getRewards(), redeemReward(), updateReward(), updateUserSettings()

### Community 7 - "Community 7"
Cohesion: 0.43
Nodes (6): ACHIEVEMENTS_DB, AchievementsPage(), RPGBadge(), FeedbackPopup(), SystemFeedback(), getUserProfile()

### Community 8 - "Community 8"
Cohesion: 0.48
Nodes (6): ACHIEVEMENTS_LIST, Broom(), InventoryPage(), deleteInventoryItems(), getUserInventory(), useInventoryItems()

### Community 10 - "Community 10"
Cohesion: 0.60
Nodes (3): DownloadPage(), playEpicRewardSound(), TopNav()

### Community 11 - "Community 11"
Cohesion: 0.60
Nodes (5): ModulesPage(), activateModule(), createModule(), deleteModule(), getModules()

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useAuth()` connect `Community 0` to `Community 1`, `Community 2`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 10`, `Community 11`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.1437908496732026 - nodes in this community are weakly interconnected._
- **Why does `Home()` connect `Community 4` to `Community 0`, `Community 2`, `Community 3`, `Community 5`, `Community 6`, `Community 7`, `Community 10`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Why does `TopNav()` connect `Community 10` to `Community 0`, `Community 2`, `Community 4`, `Community 6`, `Community 7`, `Community 8`, `Community 11`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._