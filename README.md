# CarpeDiem: Seize the Day

[![License: MIT](https://img.shields.io/badge/License-MIT-amber.svg)](LICENSE)
[![Version](https://img.shields.io/badge/Release-v2.4.0-orange.svg)](https://github.com/Abhishek-092/Carpediem/releases)
[![Android](https://img.shields.io/badge/Android-7.0%2B-green.svg)](https://github.com/Abhishek-092/Carpediem/raw/main/public/CarpeDiem.apk)
[![Offline First](https://img.shields.io/badge/Storage-Local--First%20%2F%20Offline-blue.svg)](#architecture--future-sync)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-Support-FFDD00?logo=buy-me-a-coffee&logoColor=000000)](https://buymeacoffee.com/astatyn)

**Seize the day.** CarpeDiem is an open-source, **local-first** real-life RPG planner for daily, weekly, monthly, quarterly, and yearly quests. Turn everyday tasks and streaks into XP, gold, evolving gear, and steady momentum, with **no cloud database**, **no login wall**, and **full offline support** on both web and Android.

> **[Download CarpeDiem for Android (Direct APK, 6.14 MB)](https://github.com/Abhishek-092/Carpediem/raw/main/public/CarpeDiem.apk)** · [All Releases](https://github.com/Abhishek-092/Carpediem/releases) · [RPG Mechanics](docs/rpg-mechanics/README.md) · [Contributing](CONTRIBUTING.md)

---

## Key Features

- **100% Local-First & Private**: All progress saves directly on your device using IndexedDB (plus atomic JSON file storage inside the Android APK). Zero tracking, zero cloud backend required.
- **Backup & Restore Anytime**: Export and import your entire save file as versioned JSON from **Settings → Local storage & backup** (with native Android Share support).
- **Evolving RPG Hero**: Choose between **Knight**, **Wizard**, and **Ranger**, each with 5 distinct evolution tiers and custom weapon/shield/bow art.
- **Shop, Inventory & Active Perks**: Buy ornaments across 5 equipment slots (one item per slot). Equipped items render on your Hero and activate real perks; unequipped items grant zero perks.
- **CheezWhiz Guide**: A miniature hooded wizard companion who stays visible on the loading screen and home view. Tap him to hear *"Are you ready to seize the day, my son?"* in a deep old-wizard voice.
- **Smart Auto-Tagging**: Typing quests like `"study cybersecurity and work on communication skills"` automatically assigns matching attribute tags so the right stats grow without manual busywork.
- **Burning Streak Cards & Grace Buffer**: Active streaks burn with a smooth GPU-accelerated ember animation and include a forgiving grace buffer so a single missed day does not wipe your progress.
- **Deadlines, Roadmaps & Focus Timer**: Track upcoming deadlines with countdowns, split big goals into phased roadmaps, and run 15/25/45-minute focus sessions for bonus XP.
- **Distinct Achievement Medals**: Earn category-shaped Bronze, Silver, and Gold SVG medals instead of repetitive trophies.

---

## RPG Mechanics

All RPG rules, formulas, class evolutions, equipment catalog, quest tiers, and auto-tagging details live in a dedicated documentation folder:

- **[RPG Mechanics Overview](docs/rpg-mechanics/README.md)** (XP curve, design principles, CheezWhiz)
- **[Classes, Evolutions & Equipment](docs/rpg-mechanics/classes-and-equipment.md)** (Knight, Wizard, Ranger, 5 slots, 10 ornaments)
- **[Quests, Streaks, Attributes & Auto-Tagging](docs/rpg-mechanics/quests-streaks-and-tags.md)** (Errand/Quest/Challenge/Boss, formulas, Grace Buffer, accountability modes, auto-tag rules)

---

## Download & Install (Android APK & PWA)

CarpeDiem ships a signed, standalone, offline Android APK directly in the repository:

- **One-click direct download:** [Download `CarpeDiem.apk` (6.14 MB)](https://github.com/Abhishek-092/Carpediem/raw/main/public/CarpeDiem.apk)
- **Raw mirror link:** `https://raw.githubusercontent.com/Abhishek-092/Carpediem/main/public/CarpeDiem.apk`
- **GitHub Releases:** [github.com/Abhishek-092/Carpediem/releases](https://github.com/Abhishek-092/Carpediem/releases)
- **Hosted web build:** Also served at `/download` when running or hosting the web app.

> **Tip:** Clicking the direct download link above immediately downloads `CarpeDiem.apk` instead of opening GitHub's file viewer.

### Download & Device Criteria

| Property | Value |
| :--- | :--- |
| **Package ID** | `app.carpediem` |
| **Version** | `2.4.0` (versionCode `6`) |
| **APK Size** | `6.21 MB` (`6,512,503` bytes) |
| **Minimum Android** | Android **7.0** (API `24`) |
| **Target Android** | Android **15** (API `35`) |
| **Network Required** | **None** (100% offline; no `INTERNET` permission declared) |
| **Permissions** | `VIBRATE` (haptics), `POST_NOTIFICATIONS` (optional local reminders) |
| **Storage Location** | On-device IndexedDB + `filesDir/carpediem-state.json` |
| **Signing** | Signed with standard Android debug key for direct sideloading |

### Install on Android (APK)

1. Tap **[Download `CarpeDiem.apk`](https://github.com/Abhishek-092/Carpediem/raw/main/public/CarpeDiem.apk)** on your Android phone (the file downloads directly).
2. Open the downloaded file and allow **Install unknown apps** for your browser or file manager if prompted.
3. Launch **CarpeDiem**. Everything runs offline immediately with no sign-in required.
4. *(Recommended)* Occasionally export a JSON backup from **Settings → Local storage & backup** to keep a portable copy of your progress.

### Install as a Web App (PWA)

1. Open the hosted web build in Chrome (Android/Desktop) or Safari (iOS).
2. Select **Add to Home screen** / **Install app**.
3. The service worker caches all routes (`carpediem-v5`) for fast offline use (network-first for page navigations, cache-first for static assets).

> **Security & Verification Note:** For Play Store distribution or custom builds, fork the repo and sign with your own release keystore. You can verify the bundled APK signature anytime with `apksigner verify public/CarpeDiem.apk`.

---

## Architecture & Future Sync

```text
carpediem/
├── android/                  # Native Kotlin WebView shell (offline asset loader + native bridges)
├── docs/
│   └── rpg-mechanics/        # Complete RPG mechanics, formulas, gear, and auto-tagging docs
├── public/
│   ├── CarpeDiem.apk         # Signed standalone offline Android APK
│   └── sw.js                 # Offline service worker for PWA installs
├── scripts/
│   └── sync-android.mjs      # Copies static Next.js out/ export into Android assets
└── src/
    ├── app/                  # Next.js App Router pages (Today, Roadmaps, Shop, Inventory, Profile, Milestones, Download)
    ├── components/           # Layout shell, HeroAvatar, PipMascot (CheezWhiz), EquipmentArt, AchievementMedal, TaskBoard
    ├── context/              # Local-first AuthContext (instant device hydration, zero login wall)
    └── lib/
        ├── storage/localDb.js # IndexedDB + memory mirror + native Android file bridge + JSON export/import
        ├── db.js             # RPG engine (quests, streaks, XP, rewards, inventory, gear, modules)
        ├── constants.js      # Quest tiers, tags, auto-tag engine, achievements, CheezWhiz messages
        ├── equipment.js      # Knight/Wizard/Ranger paths, tiers, equipment catalog, perk calculator
        ├── haptics.js        # Native Android + Web Vibration API feedback
        └── notifications.js  # Native Android + Web/PWA local reminders
```

### Planned Open-Source Cloud Sync (Optional)

Future releases can layer optional **Google Drive `appDataFolder` sync** directly on top of `exportAllData()` and `importAllData()` in `src/lib/storage/localDb.js`. That keeps CarpeDiem completely free of hosted databases while letting users sync progress privately inside their own Google account.

---

## Local Development

### Prerequisites

- **Node.js** 18+ (tested on Node 20+/25)
- **JDK 17 or 21** + **Android SDK** (only required if rebuilding the Android APK)

### Run the Web App

No `.env` file or Firebase project is required:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build & Serve Static Export

```bash
npm run build
npm run start
```

`npm run build` generates the complete offline static site inside `out/` (`output: "export"`, `trailingSlash: true`). `npm run start` launches the lightweight zero-dependency static server (`scripts/serve-out.mjs`) at [http://127.0.0.1:3000](http://127.0.0.1:3000). Use `PORT=3001 npm run start` if port `3000` is busy.

### Rebuild the Android APK from Source

1. Build the static export and copy assets into the Android project:
   ```bash
   npm run build
   npm run sync:android
   ```
2. Compile the signed release APK (ensure `android/local.properties` points `sdk.dir` to your local Android SDK):
   ```bash
   gradle -p android assembleRelease
   ```
   The APK is output to `android/app/build/outputs/apk/release/app-release.apk`. Copy it to `public/CarpeDiem.apk` to update the repository download link.

---

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md) before opening a pull request. Because CarpeDiem is local-first with zero required credentials, getting started takes under a minute:

1. Fork the repository and create a feature branch.
2. Keep changes focused, accessible, and mobile-friendly (minimum `40px` touch targets on mobile, `>= 11px` readable typography, zero network dependencies for core features).
3. Run `npm run lint` and `npm run build` before opening a pull request.
4. Update the relevant document in [`docs/rpg-mechanics/`](docs/rpg-mechanics/README.md) whenever formulas, gear, classes, or auto-tagging rules change.

## Tech Stack

- **[Next.js 14](https://nextjs.org/)** (App Router, static export)
- **[React 18](https://react.dev/)**, **[Tailwind CSS 3](https://tailwindcss.com/)**, **[Framer Motion](https://www.framer.com/motion/)**
- **[Lucide React](https://lucide.dev/)**, **[Chart.js](https://www.chartjs.org/)** & **[react-chartjs-2](https://reactcharts.co/)**
- **Storage**: Browser **IndexedDB** + native Android file persistence (zero cloud database)
- **Android Shell**: Native **Kotlin** `WebView` with offline asset interception (`app.carpediem`)
- **Typography**: `Cinzel`, `Bricolage Grotesque`, `DM Sans`, and `JetBrains Mono` (with clean offline system fallbacks)

## Report a Bug & Contact

Found a bug or want to reach the developer?

- **GitHub Issues:** [Report a bug](https://github.com/Abhishek-092/Carpediem/issues/new?template=bug_report.md) or [request a feature](https://github.com/Abhishek-092/Carpediem/issues/new?template=feature_request.md)
- **Email:** [astatyncodes@gmail.com](mailto:astatyncodes@gmail.com)
- **Support:** [Buy Me a Coffee](https://buymeacoffee.com/astatyn)
- **In-app:** Open **Settings → Report a bug or contact developer**

## License

This project is licensed under the **[MIT License](LICENSE)**. Copyright (c) 2026 Abhishek (`abhishek-092`).
