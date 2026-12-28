# Privacy Policy for CarpeDiem

**Effective Date:** December 28, 2026  
**Developer:** Abhishek (`abhishek-092`)  
**Contact:** [astatyncodes@gmail.com](mailto:astatyncodes@gmail.com)

CarpeDiem is an open-source, **local-first**, **offline** real-life RPG planner. Your privacy is built directly into the app's architecture.

## 1. Data We Collect
**None.** CarpeDiem does not collect, transmit, sell, or share any personal data, analytics, telemetry, crash reports, or usage statistics.

## 2. Where Your Data Is Stored
All data you create (display name, quests, streaks, roadmaps, XP, gold, equipment, and preferences) is stored **exclusively on your device**:
- **Android APK:** On-device app storage (`filesDir/carpediem-state.json`) and local WebView IndexedDB. The APK declares **no `INTERNET` permission** and cannot send data over the network.
- **Web App:** Your browser's local IndexedDB / `localStorage`.

## 3. Permissions Used (Android)
- **`VIBRATE`:** Optional haptic feedback when completing quests (can be turned off in Settings).
- **`POST_NOTIFICATIONS`:** Optional local morning and evening check-in reminders (disabled by default; never sent from an external server).

## 4. Backups & Data Control
You can export your complete save as a JSON file, import a previous backup, or permanently erase all local data at any time from **Settings → Local storage & backup**.

## 5. Third-Party Services
CarpeDiem contains no ads, no third-party trackers, no analytics SDKs, and no cloud accounts.

## 6. Changes & Contact
Because CarpeDiem is open source, any future change to this policy will be committed publicly in this repository. For questions, email [astatyncodes@gmail.com](mailto:astatyncodes@gmail.com) or open an issue at [github.com/Abhishek-092/Carpediem](https://github.com/Abhishek-092/Carpediem/issues).
