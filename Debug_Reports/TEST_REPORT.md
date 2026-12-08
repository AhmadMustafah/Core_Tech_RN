# CoreTech ERP — debugging and test report

**Session date:** 7 December 2026  
**Scope:** React Native app (`Core_Tech_RN`) + live `CT_backend`  
**Honesty rule:** Only results that actually ran are marked pass/fail. UI workflows were **not** executed on a device.

---

## 1. What could and could not run

| Surface | Status | Evidence |
|---|---|---|
| Live API health | Pass | `GET http://127.0.0.1:5000/health` → 200, `status: ok` |
| Live API workflow script | Pass | `node scripts/verify-api.js` → “Verification passed…” |
| Backend unit tests | Pass | 7/7 `tests/unit.test.js` |
| Backend security tests | Pass | 5/5 `tests/api.security.test.js` |
| TypeScript (app) | Pass | `npx tsc --noEmit` exit 0 |
| React Native Jest | Blocked | `@react-native/jest-preset` missing |
| Android emulator | Blocked | AVD `Resizable_Experimental` missing system image `android-36.1/google_apis_ps16k/x86_64` |
| USB / `adb` device | Blocked | `adb devices` empty after daemon start |
| Metro + `run-android` | Not started | No target device |
| Screen recordings | Not created | No app UI and no recorder on PATH |

Videos were **not** fabricated. See `Videos/HOW_TO_RECORD.md`.

---

## 2. Issues found

### 2.1 Android emulator cannot boot (blocks all UI testing)

**Cause:** Emulator 35.6.11 looks up  
`Sdk\system-images\android-36.1\google_apis_ps16k\x86_64\`  
and reports it is not a valid directory. `ANDROID_SDK_ROOT` was unset when launched from this session.

**Fix (manual, not applied here):** In Android Studio SDK Manager install the matching system image, or create a new AVD, then:

```bat
set ANDROID_SDK_ROOT=%LOCALAPPDATA%\Android\Sdk
"%LOCALAPPDATA%\Android\Sdk\emulator\emulator.exe" -avd <avd_name>
```

**Retest:** Not possible until the image exists.

### 2.2 Dev API host vs this PC’s LAN address

**Cause:** `src/config/apiEnv.ts` uses `pc` → `http://192.168.18.90:5000/api`.  
This machine’s IPv4 in the session was **192.168.18.110**. A physical phone using the checked-in host will miss the API.

**Fix applied:** documented hosts and added an `emulator` target (`10.0.2.2`). Android `localhost` is rewritten to `10.0.2.2`.  
`ACTIVE_API_HOST` is still `'pc'` so an existing phone on `.90` is not silently retargeted. Update `pc.host` to the current IPv4 when testing on Wi-Fi.

### 2.3 `localhost` on Android emulator is the emulator itself

**Cause:** `http://localhost:5000` from an AVD does not reach the Windows API.

**Fix applied:** `getApiBaseUrl()` maps Android + `localhost` → `http://10.0.2.2:5000/api`.

### 2.4 React Native Jest cannot start

**Cause:** `jest.config.js` uses preset `@react-native/jest-preset`, which is not installed.

**Fix:** not applied (would add a dependency). App unit files `src/__tests__/loadingSlice.test.ts` and `apiErrors.test.ts` remain unexecuted.

---

## 3. API / auth / data operations actually tested (live MongoDB)

Backend was started with the project `.env` (secrets not copied into this report).  
`verify-api.js` registered a throwaway tenant, exercised flows, then **deleted** the sale, purchase, customer, supplier, and product it created.

| Workflow | Result |
|---|---|
| Unauthenticated `GET /products` | 401, no stack in body |
| Register + login + `/auth/me` + profile update | Pass |
| Refresh rotation; reuse of old refresh token | 401 as required |
| Forgot-password does not return OTP | Pass |
| Tenant isolation (`GET /products/:id` with other tenant token) | 404 |
| Product PUT cannot mass-assign `stockQuantity` / `$set` | Pass |
| Sale decrements stock; purchase receive increments; adjust in | Pass |
| Pending purchase does not change stock until receive | Pass |
| Dashboard summary, activities, reports, settings, notifications, movements, transactions | Pass |
| Staff role 403 on reports and user list | Pass |
| Sale delete restores stock | Pass |
| Logout without refresh token | 400; logout with token | Pass |

Security suite additionally confirmed health is public, request id header, and server-side sale totals.

**Not claimed:** any on-device navigation, form focus, RTL layout, theme toggle, progress-bar animation, or crash-free UI.

---

## 4. App code paths that remain untested on a device

These need the recordings listed in `Videos/HOW_TO_RECORD.md`:

1. Authentication — splash, onboarding, login errors, OTP reset  
2. Dashboard and navigation — tabs, drawer, KPI taps  
3. Products and inventory — search, filters, FAB, forms  
4. Sales and purchases — menus, line items, duplicate-submit guard, top progress bar  
5. Profile and settings — theme, language, session timeout UI  
6. Notifications and activities  
7. Dark/light and Urdu RTL  

---

## 5. Fixes in this session

| Change | Why |
|---|---|
| `src/config/apiEnv.ts` — `emulator` host + Android localhost → `10.0.2.2` | Real connectivity bug for emulator/localhost |

No schema, API contract, or existing tenant data was modified except the verify script’s own rows (created and deleted).

---

## 6. Remaining blockers

1. Install an Android system image and boot an AVD (or plug in a phone with USB debugging).  
2. Align `API_HOSTS.pc.host` with the PC’s current IPv4 for Wi-Fi devices.  
3. Start Metro and `run-android`, then record the seven workflows.  
4. Install `@react-native/jest-preset` (or change Jest config) to run RN unit tests.  
5. Optional: install `scrcpy` for device screen recording.

---

## 7. Files in this report

- `TEST_REPORT.md` — this file  
- `logs/session-2026-12-07.txt` — probe and command log (no secrets)  
- `Videos/HOW_TO_RECORD.md` — external recorder instructions  
- `Videos/` — **empty of MP4s** (none captured)
