# Contributing to CarpeDiem

Thanks for your interest in contributing to CarpeDiem! Every bug report, doc fix, RPG balance suggestion, and pull request helps make the app calmer, faster, and more reliable.

By participating in this project, you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## Getting Started

CarpeDiem is 100% local-first. You do **not** need a Firebase project, API keys, or a `.env` file.

### Prerequisites

- **Node.js** 18+ (LTS recommended)
- **JDK 17 or 21** + **Android SDK** (only needed when rebuilding the Android APK)

### Local Setup

```bash
git clone https://github.com/Abhishek-092/Carpediem.git
cd Carpediem
npm install
npm run dev
```

Open the URL printed in your terminal (default `http://localhost:3000`). If port `3000` is busy, Next.js automatically picks the next free port (such as `3001` or `3002`).

### Production Preview (Static Export)

CarpeDiem builds to a static site inside `out/` (`output: "export"`). To preview the production build locally without a dev compiler:

```bash
npm run build
npm run start
```

> If you hit a stale webpack cache warning after switching between `npm run build` and `npm run dev`, delete the `.next/` folder and run the command again.

### Rebuilding the Android APK

```bash
npm run build
npm run sync:android
gradle -p android assembleRelease
```

Ensure `android/local.properties` points `sdk.dir` to your local Android SDK. The output APK is written to `android/app/build/outputs/apk/release/app-release.apk`.

## Project Structure

- `src/app/` - Next.js App Router pages (Today, Roadmaps, Shop, Inventory, Profile, Milestones, Download)
- `src/components/` - Layout shell and UI components (`TaskBoard`, `HeroAvatar`, `PipMascot`, `EquipmentArt`, `AchievementMedal`, etc.)
- `src/context/AuthContext.jsx` - Local-first hydration context (zero login wall)
- `src/lib/storage/localDb.js` - IndexedDB + in-memory mirror + native Android file persistence + JSON backup/restore
- `src/lib/db.js` - RPG engine (quests, streaks, XP, rewards, roadmaps, equipment)
- `src/lib/constants.js` - Quest tiers, tags, auto-tag rules, achievements, CheezWhiz messages
- `src/lib/equipment.js` - Knight, Wizard, and Ranger classes, evolution tiers, and item perks
- `src/lib/roadmap.js` - Hierarchical yearly/monthly/weekly/daily roadmap generator
- `android/` - Native Kotlin WebView shell with offline asset interception
- `docs/rpg-mechanics/` - Documentation of all RPG formulas, classes, gear, and auto-tagging rules

## Design & Engineering Guidelines

1. **Stay local-first and offline-ready**: Core features must never depend on external APIs, trackers, or cloud databases. The Android APK must not declare the `INTERNET` permission.
2. **Keep mobile Android comfortable**: Avoid horizontal overflow on `390px` viewports, keep touch targets comfortable (`>= 40px` where practical), and keep text readable (`>= 11px`).
3. **Avoid duplicate sources of truth**: Keep quest tiers, achievements, and class/equipment logic synchronized across `src/lib/constants.js`, `src/lib/db.js`, and `src/lib/equipment.js`.
4. **Update RPG docs when mechanics change**: Update the relevant file under [`docs/rpg-mechanics/`](docs/rpg-mechanics/README.md) alongside any formula, gear, class, or auto-tag change.
5. **Respect user-facing copy conventions**: Use **CarpeDiem**, **CheezWhiz**, **Knight / Wizard / Ranger**, **Errand / Quest / Challenge / Boss**, **Deadlines**, and **Streak** (not "Habit"). Avoid em-dashes in UI copy and docs.

## Submitting Changes

1. Fork the repository and create a branch from `main`:
   ```bash
   git checkout -b fix/your-short-description
   ```
2. Keep commits and pull requests focused on a single change.
3. Run checks before opening a PR:
   ```bash
   npm run lint
   npm run build
   ```
4. Test your changes in the browser (both desktop and a mobile viewport such as `390x844`), including a hard refresh to verify IndexedDB persistence.
5. Open a Pull Request describing **what changed**, **why**, and **how you tested it**. Include screenshots for UI changes.

## Reporting Bugs & Requesting Features

- Check existing [Issues](https://github.com/Abhishek-092/Carpediem/issues) first to avoid duplicates.
- Use the **Bug Report** or **Feature Request** issue template and include your platform (Desktop Web, Mobile Web/PWA, or Android APK version).
- For private bug reports or direct contact, email **astatyncodes@gmail.com**.

## Versioning

CarpeDiem follows **Semantic Versioning (`MAJOR.MINOR.PATCH`)** and bumps Android `versionCode` by `+1` on every APK release:
- `PATCH` (`2.3.x`): bug fixes, performance improvements, and minor polish
- `MINOR` (`2.x.0`): new features or major UX updates
- `MAJOR` (`x.0.0`): breaking storage/architecture changes

Update `package.json`, `android/app/build.gradle.kts`, `src/app/layout.jsx`, and `README.md` together on every release.

## License

By contributing to CarpeDiem, you agree that your contributions will be licensed under the [MIT License](LICENSE).
