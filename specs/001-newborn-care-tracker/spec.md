# Feature Specification: Newborn Care Tracker ("RaiseMyBaby")

**Feature Branch**: `001-newborn-care-tracker`

**Created**: 2026-12-07

**Status**: Draft

**Input**: User description: "A production-ready Android app to tackle feeding cycles and diaper
changes of newborns. It takes: (1) age of the baby at birth; (2) volume per feed; (3) feeding
schedule — after how many hours of the previous feed, from the beginning or the end of the feed;
(4) whether on formula, breast milk or both, and if formula, the formula name; (5) whether the
mother is pumping or latching, and if pumping whether she wants pumping reminders; (6) if
latching, whether she wants to calculate how much formula to feed after latching; (7) ability to
read a doctor's prescription and set reminders for vaccination; (8) calendar and alarm clock
access; (9) poop recorder with the option to take a picture; (10) wet diaper/urine recorder;
(11) growth chart based on corrected age and actual age from weight, height and head
circumference; (12) multiple measurement systems; (13) cute and baby friendly. Support only local
storage with backup to Google Drive. Support multiple babies."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Set up a baby and feeding plan (Priority: P1)

A new parent opens the app for the first time, adds their baby (name, sex, date of birth,
gestational age at birth in weeks + days, optional birth weight/length/head circumference), and
describes how the baby is fed: breast milk, formula, or both; formula brand name if formula is
used; target volume per feed; feed interval in hours, measured from either the start or the end of
the previous feed; whether the mother latches, pumps, or both; whether she wants pumping
reminders; and whether she wants the post-latch formula top-up calculator.

**Why this priority**: Every other feature (reminders, top-up, corrected age, charts) depends on
this profile.

**Independent Test**: Complete onboarding on a fresh install and confirm the home screen shows the
baby's actual age, corrected age (if preterm), and the configured feeding plan.

**Acceptance Scenarios**:

1. **Given** a fresh install, **When** the parent completes onboarding with gestation 34w 2d,
   **Then** the home screen shows both actual age and corrected age.
2. **Given** the parent chooses "Formula", **When** they continue, **Then** they are asked for the
   formula name and breast-feeding questions are skipped.
3. **Given** the parent chooses "Breast milk" and "Pumping", **When** they continue, **Then** they
   are asked whether they want pumping reminders and at what interval.
4. **Given** the parent chooses "Latching" (or "Both") **When** they continue, **Then** they are
   asked whether they want the formula top-up calculator.
5. **Given** a baby exists, **When** the parent adds a second baby, **Then** they can switch the
   active baby from the home screen in one tap.

---

### User Story 2 - Log feeds and get next-feed reminders (Priority: P1)

The parent logs a bottle feed (breast milk and/or formula volume) or a latch session (side, start
and end time) with one tap to start and one tap to stop. The app shows when the next feed is due,
counted from the start or end of the last feed per the plan, and reminds the parent before it is
due via a notification, and optionally via the phone's alarm clock and calendar.

**Why this priority**: Tracking feeding cycles is the core purpose of the app.

**Independent Test**: Log a feed, close the app, and verify a reminder fires at
(last feed start/end + interval − lead time).

**Acceptance Scenarios**:

1. **Given** a 3-hour interval from start of feed, **When** a feed starts at 09:00, **Then** the
   next feed is shown as due at 12:00 and a reminder is scheduled.
2. **Given** a 3-hour interval from end of feed, **When** a feed runs 09:00–09:40, **Then** the
   next feed is due at 12:40.
3. **Given** a reminder is scheduled, **When** a new feed is logged, **Then** the old reminder is
   cancelled and a new one is scheduled.
4. **Given** the parent opted in to alarm-clock reminders, **When** they log a feed, **Then** they
   can set a system alarm for the next feed in one tap.
5. **Given** the app is closed or the phone rebooted, **When** the reminder time arrives, **Then**
   the reminder still fires.

---

### User Story 3 - Record diapers: wet and poop with photo (Priority: P1)

The parent records a wet diaper, a poop diaper, or both in at most two taps. For poop, they may
pick a colour and texture and take or attach a photo (e.g., to show a doctor). The app shows
today's wet and poop counts.

**Why this priority**: Diaper output is the main indicator that a newborn is feeding enough.

**Independent Test**: Record a wet and a poop diaper with a photo; confirm today's counts update and
the photo is viewable from history.

**Acceptance Scenarios**:

1. **Given** the home screen, **When** the parent taps "Wet", **Then** a wet diaper is recorded
   with the current time and today's wet count increments.
2. **Given** the poop form, **When** the parent taps "Take photo", **Then** the camera opens and the
   photo is attached to the entry and stored on the device.
3. **Given** an entry exists, **When** the parent deletes it, **Then** its photo is also deleted.

---

### User Story 4 - Post-latch formula top-up calculator (Priority: P2)

After a latching session, a mother who opted in sees how much formula to top up: target volume per
feed minus the estimated milk transferred. Transfer is computed from a test-weigh (baby weight
before and after the feed, 1 g ≈ 1 ml) when available, otherwise from latch minutes × a
configurable transfer rate.

**Why this priority**: Directly requested and valuable for mixed-feeding families, but builds on
feed logging.

**Independent Test**: With target 90 ml, enter a before/after weigh of 4,000 g / 4,035 g and
confirm the suggested top-up is 55 ml.

**Acceptance Scenarios**:

1. **Given** target 90 ml and a test-weigh gain of 35 g, **Then** the top-up shown is 55 ml.
2. **Given** no weigh, 15 minutes latching at 2 ml/min and target 60 ml, **Then** top-up is 30 ml.
3. **Given** transfer exceeds target, **Then** top-up is 0 and the app says no top-up is needed.

---

### User Story 5 - Pumping log and reminders (Priority: P2)

A pumping mother logs pump sessions (time, duration, left/right volume) and, if opted in, receives
recurring pumping reminders at a chosen interval measured from the last pump session.

**Why this priority**: Requested explicitly; pumping cadence protects milk supply.

**Independent Test**: Enable pump reminders every 3 hours, log a session, confirm a reminder is
scheduled 3 hours later.

**Acceptance Scenarios**:

1. **Given** pump reminders on at 3 h, **When** a session is logged at 10:00, **Then** a reminder
   is scheduled for 13:00 and replaces any earlier pump reminder.

---

### User Story 6 - Growth chart with actual and corrected age (Priority: P2)

The parent enters weight, length/height, and head circumference measurements. The app plots them
on WHO growth-standard percentile curves (3rd, 15th, 50th, 85th, 97th) by sex, and lets the parent
toggle between actual age and corrected age. Each measurement shows its percentile.

**Why this priority**: Requested explicitly; important for preterm babies.

**Independent Test**: For a girl born at 32 weeks, add a measurement at 12 weeks actual age; confirm
the corrected-age view plots it at 4 weeks and shows a percentile.

**Acceptance Scenarios**:

1. **Given** a measurement, **When** the parent toggles "Corrected age", **Then** points shift left
   by the number of weeks born before 40 weeks.
2. **Given** a term baby (≥37 weeks), **Then** corrected age equals actual age and the toggle
   explains this.
3. **Given** a corrected age below 0 (before due date), **Then** the point is not plotted and the
   app explains why.

---

### User Story 7 - Vaccination reminders from a prescription (Priority: P2)

The parent photographs a doctor's prescription or vaccination card. The app reads the text
on-device, proposes vaccine names and dates, and lets the parent review/edit them before saving.
Reminders are set for each vaccine (the day before and the morning of), optionally added to the
phone calendar and alarm clock. The parent can also add vaccines manually and mark them as done.

**Why this priority**: Requested explicitly; missing a vaccine appointment is high-impact.

**Independent Test**: Scan a printed list "BCG 12/01/2027, Hep B 12/01/2027, PCV 15 Feb 2027" and
confirm three editable proposals with those dates.

**Acceptance Scenarios**:

1. **Given** a photo of a prescription, **When** text is recognised, **Then** the parent sees a
   review list with checkboxes and editable names/dates before anything is saved.
2. **Given** no vaccines are recognised, **Then** the app shows the raw text and lets the parent add
   entries manually.
3. **Given** a saved vaccine with calendar sync on, **Then** a calendar event with alerts is
   created; deleting the vaccine removes the event and reminders.

---

### User Story 8 - Units and appearance preferences (Priority: P3)

The parent chooses units independently for volume (ml / fl oz), weight (kg / lb + oz), and length
(cm / in). All screens, inputs and charts respect the choice.

**Independent Test**: Switch weight to lb, confirm a stored 3.5 kg entry shows 7 lb 11.5 oz and the
stored value is unchanged when switched back.

**Acceptance Scenarios**:

1. **Given** 120 ml stored, **When** volume unit is oz, **Then** it shows 4.1 oz.

---

### User Story 9 - Backup and restore to Google Drive (Priority: P3)

All data lives on the phone. The parent can sign in with Google and back up all data (including
diaper photos) to their own Google Drive (hidden app folder), and restore it on a new phone.
Optional automatic backup runs when the app is opened at most once per day.

**Independent Test**: Back up, reinstall, restore; confirm all babies, logs, and photos return.

**Acceptance Scenarios**:

1. **Given** signed in, **When** "Back up now" is tapped, **Then** the backup completes and the last
   backup time is shown.
2. **Given** a backup exists, **When** "Restore" is tapped and confirmed, **Then** local data is
   replaced and reminders are rescheduled.
3. **Given** a backup from an incompatible future version, **Then** restore is refused with a
   clear message and local data is untouched.

### Edge Cases

- Feed logged in the past (forgot to log): next-due is computed from the logged time; if already
  overdue, the app shows "overdue by X" and no past reminder is scheduled.
- A feed is left "in progress" for >3 hours: the app prompts to stop it, and next-due uses start.
- Notification permission denied: reminders show an in-app banner explaining how to enable them.
- Exact-alarm permission denied on Android 12+: reminders fall back to inexact timing with a notice.
- Measurements beyond 24 months or before corrected age 0 are kept but not plotted.
- Ambiguous numeric dates in prescriptions (e.g., 03/04/2027) are read day-first and always shown
  for review.
- Deleting a baby deletes all of its records, photos and reminders after confirmation.
- Restore while offline or with expired sign-in shows a retry message; no local data is lost.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Users MUST be able to create, edit and delete multiple baby profiles with name, sex,
  date of birth, gestational age at birth (weeks + days), and optional birth measurements.
- **FR-002**: System MUST calculate and display actual age and, for babies born before 37 weeks,
  corrected age (actual age − (40 weeks − gestational age)).
- **FR-003**: Users MUST be able to configure per baby: milk type (breast / formula / both),
  formula name, target volume per feed, feed interval in hours (0.5 h steps, 1–8 h), and whether the
  interval counts from the start or end of the previous feed.
- **FR-004**: Users MUST be able to specify breast-feeding method (latching / pumping / both),
  opt in/out of pumping reminders with an interval, and opt in/out of the top-up calculator.
- **FR-005**: Users MUST be able to log bottle feeds (breast-milk ml, formula ml) and latch
  sessions (side, start, end) with a running timer, and edit/delete feed entries.
- **FR-006**: System MUST compute the next feed due time per FR-003 and schedule a local reminder a
  configurable number of minutes before it, replacing any previous feed reminder for that baby.
- **FR-007**: System MUST offer a top-up calculation: max(0, target − transfer), rounded up to 5 ml,
  with transfer from a test-weigh or latch minutes × rate.
- **FR-008**: Users MUST be able to log pump sessions and receive pump reminders per FR-004.
- **FR-009**: Users MUST be able to record wet and/or poop diapers with time, optional poop colour,
  texture, note, and a photo taken with the camera or chosen from the gallery.
- **FR-010**: Photos MUST be stored in app-private storage and deleted with their entry.
- **FR-011**: Users MUST be able to record weight, length and head circumference measurements and
  view them on WHO percentile charts (0–24 months) by sex, toggling actual vs corrected age, with
  the percentile of each measurement shown.
- **FR-012**: Users MUST be able to scan a prescription image, review recognised vaccines and
  dates, edit them, and save selected entries; text recognition MUST run on the device.
- **FR-013**: System MUST schedule vaccine reminders (day before at 18:00, and 2 hours before the
  appointment) and optionally create a calendar event with alerts and a system alarm.
- **FR-014**: Users MUST be able to add a feed reminder to the system alarm clock in one tap, and
  opt in to creating calendar events for vaccines.
- **FR-015**: Users MUST be able to choose units for volume, weight and length independently;
  stored values MUST be unit-independent.
- **FR-016**: All data MUST be stored only on the device; no publisher server, analytics or ads.
- **FR-017**: Users MUST be able to back up all data and photos to their Google Drive app-data
  folder and restore from it, with schema-version validation; optional daily auto-backup.
- **FR-018**: The home screen MUST show the active baby, time since last feed, next feed due
  (with countdown or overdue), today's feed volume total, today's wet/poop counts, and quick
  actions for feed, diaper, and pump.
- **FR-019**: The app MUST show a medical disclaimer during onboarding and in settings.
- **FR-020**: The visual design MUST be cute and baby-friendly (pastel colours, rounded shapes,
  friendly illustrations/emoji, playful rounded font) while meeting WCAG AA contrast.
- **FR-021**: Users MUST be able to view a history timeline of feeds, diapers and pumps per day.
- **FR-022**: The feeding plan MUST be changeable at any time. Each change to volume, interval,
  anchor, milk type or formula MUST be recorded in a dated plan history. The app MUST show a
  typical age-based guide (by corrected age, weight-based when a weight is known) that the user
  can apply with one tap, with a disclaimer.
- **FR-023**: Users MUST be able to set a per-baby plan-review interval (off / 1–4 weeks, default
  2 weeks). When due, the app MUST show a review prompt on the home screen and send a local
  notification; reviewing (keeping or changing the plan) resets the timer.
- **FR-024**: The formula name MUST be chosen with a searchable, offline list of common formulas
  (US, UK, India, Canada, Australia) matched by brand, product and type (e.g. "reflux", "soy").
  Free-text names not in the list MUST still be accepted.
- **FR-025**: The app MUST bundle reference vaccination schedules for birth to 2 years: USA (CDC),
  UK (NHS), India (IAP), Canada (generic), Australia (NIP) and WHO (EPI). Users MUST be able to
  apply a schedule to a baby. This generates editable vaccine entries with due dates computed from
  chronological age at birth. Doses already present are skipped. Past doses can optionally be
  marked done. Reminders are scheduled only for future doses. Every schedule MUST state its source
  and that the clinic's advice takes precedence.
- **FR-026**: The app MUST be named **RaiseMyBaby** everywhere it is shown (launcher, onboarding,
  settings, calendar, backup files).
- **FR-027**: Growth charts MUST cover birth to 60 months using the WHO Child Growth Standards
  (length before 24 months, standing height from 24 months). The chart range MUST grow with the
  child's age (3, 6, 12, 24, 36, 60 months).
- **FR-028**: Bundled vaccination schedules MUST extend to 5 years (pre-school boosters and yearly
  flu where routine). Re-applying a schedule MUST only add the doses that are missing.
- **FR-029**: The app MUST offer routine well-child check-ups from birth to 5 years (AAP Bright
  Futures periodicity: 3–5 days, 1, 2, 4, 6, 9, 12, 15, 18, 24, 30 months, 3, 4, 5 years). They
  are stored as appointments of kind "check-up", get the same reminders, calendar and alarm
  options as vaccines, and are shown in a separate "Check-ups" segment of the Health tab.
- **FR-030**: The app MUST show developmental milestone checklists at 2, 4, 6, 9, 12, 15, 18
  months, 2 years, 30 months, 3, 4 and 5 years (CDC "Learn the Signs. Act Early.", 2022), grouped
  by social/emotional, language, cognitive and movement. Parents can tick milestones; the date is
  stored on the baby. For babies born before 37 weeks, corrected age MUST be used until age 2.
  Each stage MUST show ideas to support development and "talk to your doctor if" signs.
- **FR-031**: The app MUST include an offline, searchable baby guide (Guide tab) with articles
  covering at least: starting solids, burping, holding positions, breastfeeding holds, the startle
  (Moro) reflex and other newborn reflexes, safe sleep, swaddling, tummy time, crying and colic,
  fever, teething, dental care, safety, toddler topics (potty training, tantrums, screen time) and
  parent wellbeing. Articles MUST be filterable by category, suggested by the child's age, list
  their sources and red flags, and show a not-medical-advice disclaimer.

### Key Entities

- **Baby**: identity, sex, birth date, gestational age, birth measurements, avatar/colour, feeding
  plan.
- **Feeding Plan**: milk type, formula name, volume per feed, interval and anchor (start/end),
  reminder preferences, breast-feeding method, pump reminder settings, top-up settings.
- **Feed Entry**: baby, kind (bottle/latch), start, end, breast-milk volume, formula volume, side,
  estimated/weighed latch transfer, note.
- **Pump Entry**: baby, time, duration, left/right volume.
- **Diaper Entry**: baby, time, wet, poop, colour, texture, photo, note.
- **Growth Measurement**: baby, date, weight, length, head circumference.
- **Plan Change**: date, volume per feed, interval, anchor, milk type, formula name.
- **Vaccine / Appointment**: baby, kind (vaccine or check-up), name, appointment date/time, done
  flag, source (manual/prescription/schedule), schedule dose key, linked reminders and calendar
  event.
- **Vaccine Schedule** (bundled, read-only): id, region, source and date, doses (key, name, age).
- **Check-up Schedule** (bundled, read-only): well-child visits birth–5 years.
- **Milestone Stage** (bundled, read-only): age, milestones by domain, tips, act-early signs. Ticked
  milestones are stored on the Baby as key → date.
- **Guide Article** (bundled, read-only): id, emoji, title, category, age range, keywords, sections,
  red flags, sources.
- **Settings**: units, active baby, calendar sync, backup account and last backup time.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time user completes onboarding (baby + feeding plan) in under 2 minutes.
- **SC-002**: Logging a wet diaper takes ≤ 2 taps; starting a feed ≤ 2 taps; stopping ≤ 1 tap.
- **SC-003**: 100% of scheduled feed reminders fire within 1 minute of their target time on a
  device with notification and exact-alarm permission granted, including after reboot.
- **SC-004**: Growth percentiles match WHO reference values within ±1 percentile point.
- **SC-005**: Unit conversions round-trip without changing stored values.
- **SC-006**: The app works fully offline except Drive backup/restore.
- **SC-007**: A backup and restore on a new device reproduces 100% of records and photos.
- **SC-008**: Prescription review lets a parent save a 5-vaccine schedule in under 1 minute.

## Assumptions

- Android is the target platform for v1; the app is distributed via Google Play.
- English UI for v1.
- Growth charts cover 0–24 months (WHO standards); older ages are out of scope for v1.
- Corrected age is applied for all babies born before 37 weeks and until 24 months actual age.
- Default feed reminder lead time is 10 minutes; default pump interval 3 hours; default latch
  transfer estimate 2 ml/min (editable).
- Prescription reading is best-effort; the parent always confirms the result.
- The parent supplies a Google Cloud OAuth client ID for Drive backup during release setup.
- The app does not provide medical advice; values are informational.
