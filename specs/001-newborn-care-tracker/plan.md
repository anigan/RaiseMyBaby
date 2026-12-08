# Implementation Plan: Newborn Care Tracker ("RaiseMyBaby")

**Branch**: `001-newborn-care-tracker` | **Date**: 2026-12-08 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-newborn-care-tracker/spec.md`

## Summary

An offline-first Android app for parents of newborns. It tracks feeds (bottle and latch), pumping and diapers (with poop photos). It schedules reliable feed, pump and vaccine reminders, including system alarm clock and calendar hand-off. It calculates the post-latch formula top-up, reads a doctor's prescription with on-device OCR, and plots WHO growth percentiles by actual and corrected age. All data stays on the device, with optional backup to the user's own Google Drive app-data folder. The app is built with Expo SDK 57 (React Native, TypeScript, Expo Router) and shipped as an AAB via EAS Build.

## Technical Context

**Language/Version**: TypeScript 6.0 (strict), React 19.2, React Native 0.86 (New Architecture)

**Primary Dependencies**:
- App framework: Expo SDK 57 and expo-router 57.
- State: zustand 5, persisted to `expo-sqlite/kv-store`.
- Device features: expo-notifications, expo-calendar, expo-intent-launcher (SET_ALARM), expo-image-picker, expo-file-system (new File API).
- Backup and OCR: @react-native-google-signin/google-signin v17, expo-text-extractor 2 (on-device ML Kit, New-Architecture compatible).
- UI: react-native-svg (charts), Fredoka and Nunito Google Fonts, date-fns 4.

**Storage**:
- Local only: JSON state in SQLite kv-store, plus image files in `Paths.document/photos`.
- Optional backup to Google Drive `appDataFolder` (single JSON file with base64 photos).

**Testing**: Jest via `jest-expo` preset for pure `src/lib` unit tests; `tsc --noEmit`; `expo-doctor`; manual device scenarios in quickstart.md

**Target Platform**: Android 8.0+ (minSdk 26), target/compile SDK 36; phones

**Project Type**: mobile-app (single Expo project in `app/`)

**Performance Goals**: cold start < 2 s on mid-range device; logging actions ≤ 2 taps; 60 fps scrolling history

**Constraints**:
- Fully offline except Drive backup.
- No analytics, ads or servers.
- Reminders must survive app kill and reboot (exact alarms).
- A Google OAuth web client ID is supplied at build time (`EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`).

**Scale/Scope**: 1–5 babies per device, ~20 log entries/day/baby for up to 2 years (~15k entries); ~15 screens

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | How the plan complies | Status |
|---|---|---|
| I. Local-First Privacy | Data lives in kv-store and app-private files. The only network call is a user-initiated Drive appDataFolder backup (drive.appdata scope). There is no analytics SDK. | ✅ |
| II. Medical-Grade Calculations | WHO LMS tables come from the official CDC/WHO CSVs. Age, growth, feeding and top-up maths live in pure `src/lib` with unit tests. The disclaimer is shown in onboarding and settings. | ✅ |
| III. Tired-Parent UX | One-tap quick actions on Home, large touch targets, haptics, and a dark-friendly pastel theme. | ✅ |
| IV. Reliable Reminders | Exact DATE triggers on a high-importance channel, plus SCHEDULE_EXACT_ALARM. Reminders reschedule on every relevant log edit and on app start. There is also an optional system alarm via the SET_ALARM intent. | ✅ |
| V. Unit-Agnostic Data | Values are stored in SI (ml, kg, cm). `units.ts` converts only for display and input. | ✅ |
| VI. Multi-Baby Ready | Every log carries a `babyId`. There is an active-baby switcher, and reminders are per baby. | ✅ |
| VII. Simplicity & Production Readiness | One Expo project and a minimal dependency set. EAS has preview (APK) and production (AAB) profiles. Quality gates are tsc, jest and expo-doctor. | ✅ |

No violations, so Complexity Tracking is empty.

**Post-design re-check (after Phase 1)**: ✅ The data model keeps SI units and `babyId` on every entity. The backup contract carries only the user's data, to the user's own Drive. `src/lib` has no React Native or Expo imports.

## Project Structure

### Documentation (this feature)

```text
specs/001-newborn-care-tracker/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── backup-schema.md
│   └── reminders.md
└── tasks.md            # /speckit-tasks
```

### Source Code (repository root)

```text
app/                         # Expo project (EAS root)
├── app.json                 # name, package com.raisemybaby.com, plugins, permissions
├── eas.json                 # development / preview / production
├── assets/                  # icon, adaptive icon, splash, notification icon
└── src/
    ├── app/                 # expo-router routes
    │   ├── _layout.tsx      # fonts, theme, notification bootstrap, onboarding gate
    │   ├── onboarding.tsx
    │   ├── (tabs)/          # index (Home), history, growth, vaccines, settings
    │   ├── feed.tsx  diaper.tsx  pump.tsx  topup.tsx  growth-entry.tsx
    │   ├── baby/[id].tsx    # add / edit baby + feeding plan
    │   └── scan.tsx         # prescription OCR review
    ├── components/          # Card, Button, Chip, Field, BabyAvatar, GrowthChart, ...
    ├── theme/               # colors, typography
    ├── store/               # zustand store + selectors
    ├── services/            # notifications, alarm, calendar, photos, ocr, backup
    ├── lib/                 # PURE logic: age, growth, feeding, units, prescription, types
    └── data/who.ts          # WHO LMS tables
    └── __tests__/           # jest unit tests for src/lib
```

**Structure Decision**: A single Expo mobile project in `app/`. Pure domain logic in `src/lib` is isolated from React Native and Expo so it stays unit-testable (constitution quality gate). Native integrations sit behind thin service modules.

## Complexity Tracking

None.
