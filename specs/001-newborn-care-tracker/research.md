# Research: Newborn Care Tracker

## R1. App framework
- **Decision**: Expo SDK 57 (stable), React Native 0.86, Expo Router, EAS Build. There is no Android SDK installed locally.
- **Rationale**:
  - Cross-platform-ready TypeScript.
  - Config plugins avoid hand-editing `android/`.
  - EAS produces a signed AAB in the cloud.
- **Alternatives**: Flutter (not installed); native Kotlin (needs a local SDK and slower UI work); Expo canary 59 (unstable).

## R2. Local persistence
- **Decision**: zustand + `persist` with `createJSONStorage(() => expo-sqlite/kv-store)`.
- **Rationale**: Data volume is small (~15k rows), and a single JSON state is simple to back up and restore. kv-store runs on SQLite, so it is durable and synchronous-capable.
- **Alternatives**: Full SQLite schema (more code, not needed at this scale); AsyncStorage (an extra dependency with a 6 MB limit on Android).

## R3. Photos
- **Decision**: Copy the picked or captured image into `Paths.document/photos/<id>.jpg` using the `expo-file-system` File API. Store the relative filename and delete the file with its log.
- **Rationale**: App-private storage, so photos stay out of the gallery (privacy), and they survive cache clears.

## R4. Reminders
- **Decision**:
  - Use `expo-notifications` DATE triggers on channels `feeds`, `pumps` and `vaccines` (importance MAX), and declare `SCHEDULE_EXACT_ALARM`.
  - On every feed, pump or plan change, cancel that baby's pending feed and pump reminder (deterministic identifiers) and reschedule.
  - Reconcile on app start.
  - Optionally hand off to the system Clock via the `android.intent.action.SET_ALARM` intent (`com.android.alarm.permission.SET_ALARM`).
- **Rationale**: Notifications work offline and survive reboot (RECEIVE_BOOT_COMPLETED is auto-added). The Clock alarm gives a loud wake-up option for night feeds.
- **Alternatives**: A custom foreground alarm service (needs native code; Play policy risk with USE_EXACT_ALARM).

## R5. Calendar
- **Decision**: Use `expo-calendar/legacy`, which is stable, documented and has id-based APIs that persist easily.
  - Find or create a local "RaiseMyBaby" calendar.
  - Create vaccine events with alarm offsets.
  - Store the event id so the event can be updated or deleted later.

## R6. Prescription OCR
- **Decision**: On-device ML Kit via `expo-text-extractor`, an Expo module that expo-doctor validated for the New Architecture. It replaced `@react-native-ml-kit/text-recognition`, which is untested on the New Architecture. → `parsePrescription` (regex vaccine dictionary and day-first date parsing) → user review screen. Nothing is saved without confirmation.
- **Rationale**: Offline and private. Handwriting accuracy is limited, so the review step is mandatory.
- **Alternatives**: A cloud vision API, rejected under Constitution I.

## R7. Growth reference
- **Decision**: WHO Child Growth Standards LMS (0–24 months) for weight-, length- and head-circumference-for-age, by sex.
  - Interpolate L, M and S by fractional month.
  - Compute z using the WHO restricted LMS beyond ±3 SD.
  - Plot the 3rd, 15th, 50th, 85th and 97th percentile curves with react-native-svg.
  - For preterm babies (<37 weeks), offer corrected age, up to 24 months.

## R8. Backup
- **Decision**: Google Sign-In (original module, free) with scope `drive.appdata`, then the Drive REST v3 multipart upload of `rmb-backup.json` to `appDataFolder`.
  - The JSON contains state, schemaVersion and base64 photos.
  - Restore downloads the file, validates it, writes the photos and replaces the state, then reschedules reminders.
- **Rationale**: The user owns the data and the file is invisible to other apps. It needs no server.
- **Requirement**: Android and Web OAuth clients in Google Cloud. The web client id goes in `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`. The SHA-1 comes from the EAS keystore.

## R9. Dependency conflict
- **Decision**: Use `--legacy-peer-deps` (also set in `.npmrc` so EAS installs the same way).
- **Rationale**: The ERESOLVE comes from expo-router's optional peer `react-dom@19.3.1` versus `react@19.2.3`, not from our libraries. `react-dom@19.2.3` is now pinned.

## R10. Testing
- **Decision**: Use the `jest-expo` preset for `src/lib/__tests__`. Device behaviour (notifications, OCR, Drive) is checked manually via quickstart.md.
