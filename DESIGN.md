# CarpeDiem: Design System

Warm twilight study desk aesthetic: quiet ink-slate surfaces, parchment ink, hairline borders, and a single warm amber accent inspired by a small lantern.

## Color Palette

| Role | Hex | Usage |
| :--- | :--- | :--- |
| **Background** | `#131417` | Main viewport canvas |
| **Surface** | `#1B1D22` | Cards, sidebar, modals |
| **Surface Raised** | `#23262D` | Interactive controls, inputs, active rows |
| **Line (Hairline)** | `rgba(240, 237, 230, 0.08)` | Quiet dividers and card borders |
| **Accent (Amber)** | `#E5A93B` | Primary actions, active focus dot, XP progress |
| **Sage** | `#5BA87E` | Completed quests, rested state, positive rhythm |
| **Slate Blue** | `#6C94B8` | Weekly/career tags and auxiliary focus states |
| **Terracotta** | `#C96452` | Overdue/urgent quests and gentle warnings |
| **Text Primary** | `#F0EDE6` | Headings, quest titles, primary figures |
| **Text Secondary** | `#A19E95` | Supporting copy, navigation labels |
| **Text Muted** | `#7B7870` | Metadata, empty hints, inactive states |

## Typography

- **Display / Headings**: `Bricolage Grotesque` (weights 500–600, sentence case)
- **Interface / Body**: `DM Sans` (weights 400–500)
- **Figures / Data**: `JetBrains Mono` with `tabular-nums`

## Layout & Spacing

- **4px grid** for every gap, padding, and control height.
- **Desktop shell**: Fixed 280px companion sidebar + fluid main planner column (`max-w-5xl`).
- **Mobile shell**: Stacked header + scrollable planner + clean bottom navigation dock.
- **Nested radii**: Panels `14px`, cards `10px`, controls `8px`, chips `6px`.

## Companion: CheezWhiz

CheezWhiz is a miniature hooded wizard spirit guide rendered as a shaded multi-gradient SVG in `src/components/ui/PipMascot.jsx`. Tapping him plays a Web Speech greeting. The player's evolving full-body Hero protagonist is rendered in `src/components/ui/HeroAvatar.jsx`.
