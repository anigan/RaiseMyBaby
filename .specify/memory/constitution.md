<!--
Sync Impact Report
- Version change: (template) → 1.0.0
- Modified principles: all placeholders replaced (initial ratification)
- Added sections: Core Principles I–VII, Technical & Platform Constraints, Development Workflow & Quality Gates
- Removed sections: none
- Follow-up TODOs: none
-->
# Baby's First Year Constitution

## Core Principles

### I. Local-First Privacy (NON-NEGOTIABLE)
All baby and family data (logs, photos, prescriptions, growth records) MUST be stored only on the
device. The app MUST NOT send data to any server operated by the app publisher, and MUST NOT
include analytics, advertising, or tracking SDKs. The only permitted off-device transfer is a
user-initiated (or user-enabled automatic) backup to the user's own Google Drive, stored in the
hidden app-data folder and restorable on a new device.
Rationale: newborn health data is highly sensitive; parents must stay in full control of it.

### II. Medical-Grade Calculations
Age, corrected age, growth percentiles, unit conversions, and feeding schedule math MUST be
implemented as pure, deterministic functions with automated tests. Growth charts MUST use the
official WHO Child Growth Standards (LMS method). Corrected age MUST be applied for babies born
before 37 weeks. The app MUST display a clear disclaimer that it does not replace medical advice,
and MUST NOT present OCR-extracted prescription data as final without parent review.
Rationale: parents make care decisions from these numbers; errors cause real harm.

### III. Tired-Parent UX
Every core logging action (start/end feed, wet/poop diaper, pump session) MUST be completable in
three taps or fewer from the home screen, operable one-handed, with large touch targets (≥48dp),
readable at night, and tolerant of interruptions (no data lost on backgrounding). The visual style
MUST be cute and baby-friendly (soft pastel palette, rounded shapes, friendly copy) without
compromising contrast (WCAG AA) or clarity.
Rationale: users are sleep-deprived and often holding a baby.

### IV. Reliable Reminders
Feeding, pumping, and vaccination reminders MUST be scheduled with local notifications that fire
when the app is closed and survive device reboots. Reminders MUST reschedule automatically when a
feed is logged or the schedule changes. Where the user opts in, reminders MAY also be added to the
system calendar and alarm clock. Permission denials MUST degrade gracefully with clear guidance.
Rationale: a missed feed or vaccine is the failure mode that matters most.

### V. Unit-Agnostic Data
Data MUST be stored internally in SI units (ml, kg, cm). Display and input MUST support both
metric and imperial (ml/oz, kg/lb+oz, cm/in), selectable independently per measurement type,
and switching units MUST never alter stored values.
Rationale: a single canonical representation prevents conversion drift and corruption.

### VI. Multi-Baby Ready
The data model MUST scope every record to a baby. The user MUST be able to add multiple babies
(e.g., twins) and switch the active baby quickly; reminders and charts are per baby.
Rationale: twins and siblings are common and must not require separate installs.

### VII. Simplicity & Production Readiness
Prefer Expo SDK modules over third-party libraries; add a dependency only when an Expo module
cannot meet the need. The app MUST build a signed Android App Bundle (AAB) via EAS Build with no
local Android SDK required, MUST target the current Google Play target API level, and MUST pass
type-checking and unit tests before release.
Rationale: a small dependency surface keeps the app maintainable and shippable.

## Technical & Platform Constraints

- Platform: Android (primary). Stack: Expo SDK 57 (stable), React Native, TypeScript (strict),
  Expo Router (file-based routes under `app/src/app`).
- State: lightweight store persisted to on-device storage (SQLite-backed key-value store);
  photos are copied into the app's private document directory.
- Permissions requested only at the moment of need: notifications, exact alarms, camera, photo
  library, calendar, alarm clock intent.
- Backup: Google Sign-In with the `drive.appdata` scope only; backup is a single versioned JSON
  archive (plus photos) and restore MUST validate the schema version before replacing local data.
- Offline: every feature except Drive backup MUST work with no network connection.

## Development Workflow & Quality Gates

- Spec-driven: features flow through Spec Kit (`/speckit-specify` → `/speckit-plan` →
  `/speckit-tasks` → `/speckit-implement`). Specs live under `specs/`.
- Gates before a release build: `npx tsc --noEmit` passes, unit tests for `src/lib` pass,
  `npx expo-doctor` reports no blocking issues.
- Calculation code in `app/src/lib` MUST NOT import React Native or Expo modules.

## Governance

This constitution supersedes other project practices. Amendments require updating this file with
a Sync Impact Report, a semantic version bump (MAJOR: principle removal/redefinition; MINOR: new
principle or materially expanded guidance; PATCH: clarifications), and review of dependent specs
and plans for compliance. Every plan MUST include a Constitution Check against these principles;
any deviation MUST be justified in the plan's Complexity Tracking section.

**Version**: 1.0.0 | **Ratified**: 2026-12-07 | **Last Amended**: 2026-12-07
