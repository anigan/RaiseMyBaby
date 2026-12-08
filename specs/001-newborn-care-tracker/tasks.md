# Tasks: Newborn Care Tracker ("RaiseMyBaby")

**Input**: Design documents from `/specs/001-newborn-care-tracker/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Unit tests for pure `src/lib` logic are required by the Constitution quality gates (II, VII). Device behaviour is validated manually via quickstart.md.

All paths are relative to `app/`.

## Phase 1: Setup

- [x] T001 Configure `package.json`: main `expo-router/entry`, name `raisemybaby`, scripts (`test`, `typecheck`, `lint`, `doctor`), jest preset `jest-expo`; add `.npmrc` with `legacy-peer-deps=true`
- [x] T002 Configure `app.json` (name "RaiseMyBaby", slug, scheme `babysfirstyear`, android.package `com.raisemybaby.com`, versionCode, permissions incl. SCHEDULE_EXACT_ALARM, com.android.alarm.permission.SET_ALARM, CAMERA, READ/WRITE_CALENDAR, POST_NOTIFICATIONS; blockedPermissions RECORD_AUDIO; plugins expo-router, expo-notifications, expo-calendar, expo-image-picker, expo-sqlite, expo-font, expo-build-properties (minSdk 26), google-signin, splash-screen; typedRoutes)
- [x] T003 [P] Create `eas.json` with development, preview (APK), and production (AAB, autoIncrement) profiles
- [x] T004 [P] Update `tsconfig.json` (strict, `@/*` → `src/*`), and delete the template `App.tsx` and `index.ts`
- [x] T005 [P] Generate the pastel app icon, adaptive icon, splash, and notification icon in `assets/`

## Phase 2: Foundational

- [x] T006 Update `src/lib/types.ts`: add `Settings.onboarded`, `Settings.disclaimerAccepted`, and DiaperLog/Vaccine fields so it matches data-model.md
- [x] T007 [P] Create the theme (pastel colours, radii, spacing, Fredoka/Nunito typography) in `src/theme/index.ts`
- [x] T008 [P] Create shared UI components in `src/components/` (Screen, Card, Button, Chip/ChipGroup, Field/NumberField, DateTimeField, Segmented, BabyAvatar, EmptyState, Disclaimer)
- [x] T009 Implement the zustand store persisted to `expo-sqlite/kv-store` in `src/store/index.ts`. It covers CRUD for babies, feeds, pumps, diapers, growth, vaccines and settings; a cascade delete per data-model.md Relationships; validation per data-model.md (`Baby.gestationWeeks`, `FeedingPlan.volumePerFeedMl`, `FeedingPlan.intervalHours`, `DiaperLog.wet`/`DiaperLog.poop`, `GrowthLog` measurements); and selectors (active baby, logs by baby and day)
- [x] T010 [P] Implement the notifications service (channels feeds/pumps/vaccines, permission, handler, schedule/cancel by identifier per contracts/reminders.md) in `src/services/notifications.ts`
- [x] T011 Create the root layout (fonts, splash, theme, notification tap → `router.push(data.url)`, onboarding gate) in `src/app/_layout.tsx`, and the tab layout in `src/app/(tabs)/_layout.tsx`
- [x] T012 [P] Add unit tests for units, age, feeding and growth in `src/__tests__/` (round-trip SC-005; corrected age; nextFeedDue start/end; WHO median → 50th percentile, SC-004)

**Checkpoint**: The app boots to onboarding or the tabs, and `npx jest` passes.

## Phase 3: US1 — Set up a baby and feeding plan (P1) 🎯 MVP

**Independent test**: Complete onboarding; Home shows the baby with actual and corrected age.

- [x] T013 [US1] Create the baby form component (Baby fields per data-model.md `Baby.*`, FeedingPlan fields per data-model.md `FeedingPlan.*` with conditional formula/breast/pump/top-up sections) in `src/components/BabyForm.tsx`
- [x] T014 [US1] Build the onboarding wizard (welcome + disclaimer FR-019 → baby → feeding plan → permissions) in `src/app/onboarding.tsx`
- [x] T015 [US1] Build the add/edit/delete baby screen in `src/app/baby/[id].tsx`, and the baby switcher in the Home header

## Phase 4: US2 — Log feeds and next-feed reminders (P1)

**Independent test**: Log a bottle feed; Home shows the next-feed countdown and a notification is scheduled.

- [x] T016 [US2] Implement the alarm-intent service (SET_ALARM) in `src/services/alarm.ts`
- [x] T017 [US2] Implement reminder orchestration `rescheduleFeed(baby)` / `reschedulePump(baby)` / `rescheduleAll()` in `src/services/reminders.ts`
- [x] T018 [US2] Build the feed screen (bottle breast/formula volumes, latch timer with side, start/stop, edit past times) in `src/app/feed.tsx` per data-model.md `FeedLog.*`
- [x] T019 [US2] Build the Home dashboard (age, time since last feed, next due, in-progress feed, quick actions, today's totals, set-alarm button) in `src/app/(tabs)/index.tsx` (FR-018)

## Phase 5: US3 — Diapers with photo (P1)

**Independent test**: Tapping "Wet" logs one entry; a poop with a photo is saved, and deleting the entry removes the file.

- [x] T020 [P] [US3] Implement the photo service (capture/pick, copy to `Paths.document/photos`, delete, resolve uri) in `src/services/photos.ts` (FR-010)
- [x] T021 [US3] Build the diaper screen (wet/poop toggles, colour/texture chips, photo) in `src/app/diaper.tsx` per data-model.md `DiaperLog.*`
- [x] T022 [US3] Build the History tab (daily timeline of feeds, diapers and pumps with delete and photo thumbnail, plus day totals) in `src/app/(tabs)/history.tsx` (FR-021)

## Phase 6: US4 — Top-up calculator (P2)

- [x] T023 [US4] Build the top-up screen (latch minutes × rate or test-weigh, target from the plan, then "log top-up as formula feed") in `src/app/topup.tsx` (FR-007)

## Phase 7: US5 — Pumping (P2)

- [x] T024 [US5] Build the pump screen (left/right ml, time, save → reschedulePump) in `src/app/pump.tsx` per data-model.md `PumpLog.*`

## Phase 8: US6 — Growth chart (P2)

- [x] T025 [P] [US6] Build the SVG GrowthChart component (percentile bands, points, axes) in `src/components/GrowthChart.tsx`
- [x] T026 [US6] Build the Growth tab (metric selector, actual/corrected toggle, latest percentiles, list) in `src/app/(tabs)/growth.tsx`, and the entry screen in `src/app/growth-entry.tsx` per data-model.md `GrowthLog.*`

## Phase 9: US7 — Vaccines from prescription (P2)

- [x] T027 [P] [US7] Implement the OCR service (on-device ML Kit via `expo-text-extractor`, New-Architecture safe, with graceful failure) in `src/services/ocr.ts`
- [x] T028 [P] [US7] Implement the calendar service (find/create local calendar, create/delete event) in `src/services/calendar.ts`
- [x] T029 [P] [US7] Add unit tests for `parsePrescription` in `src/__tests__/vaccines-ocr-backup.test.ts`
- [x] T030 [US7] Build the scan/review screen (camera/gallery → OCR → editable list → save with reminders and calendar) in `src/app/scan.tsx` (FR-012, FR-013)
- [x] T031 [US7] Build the Vaccines tab (upcoming/done, add manual, mark done, delete) in `src/app/(tabs)/vaccines.tsx` per data-model.md `Vaccine.*`

## Phase 10: US8 — Units & appearance (P3)

- [x] T032 [US8] Build the Settings tab (units per data-model.md `Settings.units`, babies, reminders test, disclaimer, about) in `src/app/(tabs)/settings.tsx`

## Phase 11: US9 — Drive backup (P3)

- [x] T033 [US9] Implement the backup service (serialize/validate per contracts/backup-schema.md, photos base64, Google Sign-In, Drive appDataFolder upload/download, share-sheet export/import fallback) in `src/services/backup.ts`
- [x] T034 [US9] Add a Backup section in Settings (sign in, back up now, restore with confirm, last backup time) in `src/app/(tabs)/settings.tsx`
- [x] T035 [P] [US9] Add unit tests for backup validation in `src/__tests__/vaccines-ocr-backup.test.ts` (requires the pure validator in `src/lib/backup.ts`)

## Phase 12: Polish

- [x] T036 Run `npx tsc --noEmit`, `npx jest` and `npx expo-doctor`, and fix the issues
- [x] T037 [P] Write `README.md` (features, build/deploy with EAS, Google OAuth setup, Play Store checklist, privacy policy text)

## Phase 13: Plan changes, formula search, vaccine schedules (FR-022 – FR-025)

- [x] T038 [P] Add the age-band feeding guide (`suggestPlan`, `withPlan` history, `planReviewDue`) in `src/lib/feedingGuide.ts` (FR-022, FR-023)
- [x] T039 [P] Add the bundled formula catalogue in `src/data/formulas.ts`, plus punctuation-insensitive prefix search in `src/lib/formulaSearch.ts` (FR-024)
- [x] T040 [P] Add bundled vaccine schedules (US, UK, IN, CA, AU, WHO, with source and checked date) in `src/data/vaccineSchedules.ts`, and `generateFromSchedule` in `src/lib/vaccineSchedule.ts` (FR-025)
- [x] T041 Add the FormulaPicker component, the "typical for age" card, and the review-interval chips to `src/components/BabyForm.tsx`
- [x] T042 Build the feeding-plan screen (current plan, suggestion, adjust, keep, history) in `src/app/plan.tsx`, add the review-due banner on Home, and add the `schedulePlanReview` reminder
- [x] T043 Add the schedule picker (preview, mark past as done, include conditional) to the Vaccines tab
- [x] T044 [P] Add unit tests for feedingGuide, formulaSearch and vaccineSchedule in `src/__tests__/plan-formula-growth.test.ts` and `src/__tests__/vaccines-ocr-backup.test.ts`

## Phase 14: RaiseMyBaby, checkpoints to 5 years, baby guide (FR-026 – FR-031)

- [x] T045 Rename the app to RaiseMyBaby (app.json name/slug/scheme, UI copy, calendar, backup, README) (FR-026)
- [x] T046 [P] Regenerate `src/data/who.ts` for 0–60 months from WHO anthro tables; extend `MAX_MONTHS`, chart ranges and axis ticks (FR-027)
- [x] T047 [P] Extend all bundled vaccine schedules to 5 years in `src/data/vaccineSchedules.ts` (FR-028)
- [x] T048 Add `src/data/checkups.ts`, `Vaccine.kind`, check-up reminders, and turn the Vaccines tab into the Health tab with Vaccines | Check-ups segments (FR-029)
- [x] T049 [P] Add CDC milestone data in `src/data/milestones.ts`, helpers in `src/lib/milestones.ts`, and the Milestones segment in the Growth tab (FR-030)
- [x] T050 [P] Add guide articles in `src/data/guide.ts`, search in `src/lib/guide.ts`, the Guide tab and the article screen `src/app/guide/[id].tsx` (FR-031)
- [x] T051 [P] Add unit tests in `src/__tests__/checkpoints-guide.test.ts`

## Dependencies

Setup → Foundational → US1 → US2 (needs a baby) → US3 … US9 (independent after US1; US4/US5 reuse the reminders service from US2) → Polish.

## Parallel examples

- Phase 2: T007, T008, T010 and T012 run together.
- US7: T027, T028 and T029 run together.

## Implementation strategy

MVP = Phases 1–5 (setup, onboarding, feeds and reminders, diapers). Then add P2 stories, then P3, then polish.
