# How to record CoreTech workflow videos

Automatic MP4 capture was **not available** in the 7 Dec 2026 debugging session
(no running emulator/device UI, and `ffmpeg` / `scrcpy` were not installed).
Do not drop placeholder or AI-generated clips here.

Save files in this folder using these names:

| File | Workflow |
|---|---|
| `01-authentication.mp4` | Splash, login, failed login, register, logout |
| `02-dashboard-navigation.mp4` | Drawer, tabs, dashboard KPIs, transactions |
| `03-products-inventory.mp4` | Product list, details, add/edit, stock |
| `04-sales-purchases.mp4` | Create sale, create purchase, receive, invoices |
| `05-profile-settings.mp4` | Profile, password, account, preferences |
| `06-notifications-activities.mp4` | Bell, inbox, activity feed |
| `07-theme-rtl.mp4` | Light/dark and English LTR / Urdu RTL |

## Option A — Android emulator or USB device (`scrcpy`)

```bat
winget install Genymobile.scrcpy
adb devices
scrcpy --record Debug_Reports\Videos\01-authentication.mp4
```

Stop recording with Ctrl+C. Repeat per workflow.

## Option B — Windows Game Bar (emulator window focused)

1. Click the emulator or Android Studio preview window.
2. `Win + G` to open Game Bar.
3. `Win + Alt + R` to start/stop recording.
4. Default output: `%USERPROFILE%\Videos\Captures`
5. Copy/rename the file into this folder.

## Option C — Android Studio

Device Manager → running emulator → **…** → **Record & Playback** → Record.
Export MP4 into this folder.

## Option D — OBS Studio

Capture the emulator window only (not the whole desktop) so the clip is the app UI.

## Before recording

1. Start API: `cd CT_backend && npm start` (confirm `GET /health` is 200).
2. Point the app at a reachable host in `src/config/apiEnv.ts`:
   - Android emulator: `ACTIVE_API_HOST = 'emulator'` (`10.0.2.2`)
   - Phone on Wi-Fi: `ACTIVE_API_HOST = 'pc'` and set `host` to this PC’s current IPv4
3. `npx react-native start` then `npx react-native run-android`
4. Do not record tokens, OTPs, or `.env` contents on screen.
