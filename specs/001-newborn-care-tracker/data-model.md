# Data Model

All quantities are stored in SI units: ml, kg and cm. Timestamps are ISO-8601 datetime strings. Calendar dates are local `yyyy-mm-dd` strings.

Source of truth: `app/src/lib/types.ts`.

## Baby
| Field | Type | Rules |
|---|---|---|
| id | string | uuid |
| name | string | 1–40 chars |
| sex | 'boy' \| 'girl' | required (WHO curves are sex-specific) |
| birthDate | yyyy-mm-dd | ≤ today |
| gestationWeeks / gestationDays | int | 22–44 weeks, 0–6 days; preterm if total < 259 days |
| birthWeightKg / birthLengthCm / birthHeadCm | number? | positive |
| avatar, color | string | emoji + pastel hex |
| feeding | FeedingPlan | the current plan, see below |
| planHistory | PlanChange[]? | oldest first; the last entry mirrors `feeding` (FR-022) |
| planReviewWeeks | number? | 0 = off, otherwise 1–4; defaults to 2 (FR-023) |
| planReviewedAt | ISO? | set whenever the plan is saved or confirmed |
| vaccineScheduleId | string? | 'us' \| 'uk' \| 'in' \| 'ca' \| 'au' \| 'who' (FR-025) |
| milestonesAchieved | Record<string, ISO>? | milestone key → date ticked (FR-030) |
| createdAt | ISO | |

## FeedingPlan (embedded in Baby)
| Field | Type | Rules |
|---|---|---|
| milkType | 'breast' \| 'formula' \| 'both' | |
| formulaName | string? | picked from the searchable catalogue or typed freely (FR-024) |
| volumePerFeedMl | number | 5–300 |
| intervalHours | number | 0.5–8 |
| intervalFrom | 'start' \| 'end' | anchor for the next feed |
| remindersEnabled, reminderStyle ('notification' \| 'alarm'), reminderLeadMin | | lead 0–60 |
| breastMethod | 'latching' \| 'pumping' \| 'both' \| undefined | undefined when formula only |
| pumpRemindersEnabled, pumpIntervalHours | | 1–8 h |
| topUpCalcEnabled, latchRateMlPerMin | | rate 0.5–15 |

## PlanChange (embedded in Baby.planHistory)
`date (ISO), milkType, formulaName?, volumePerFeedMl, intervalHours, intervalFrom`
- A new entry is appended only when one of these fields changes (`withPlan`).

## FeedLog
`id, babyId, kind ('bottle'|'latch'), start, end?, breastMilkMl?, formulaMl?, side? ('left'|'right'|'both'), latchTransferMl?, latchTransferMethod? ('weighed'|'estimated'), note?`
- State transition: a latch feed is *in progress* while `end` is undefined. Stopping it sets `end` and triggers a reschedule.

## PumpLog
`id, babyId, time, durationMin?, leftMl?, rightMl?, note?`

## DiaperLog
`id, babyId, time, wet: boolean, poop: boolean, poopColor?, poopTexture?, photoUri? (file name), note?`
- Rule: at least one of `wet` or `poop` must be set. `photoUri` is only allowed when `poop` is true.
- Deleting a DiaperLog deletes its photo file.

## GrowthLog
`id, babyId, date (yyyy-mm-dd), weightKg?, lengthCm?, headCm?`
- Rule: at least one measurement is required.

## Vaccine
`id, babyId, kind? ('vaccine'|'checkup', default 'vaccine'; FR-029), name, due (ISO), done, doneDate?, notes?, source ('manual'|'prescription'|'schedule'), scheduleKey? ('<scheduleId>:<doseKey>'), notificationIds?, calendarEventId?, alarmSet?`
- Applying a schedule skips doses whose `scheduleKey` already exists for that baby.
- State transitions:
  - scheduled → done: cancel the notifications.
  - Deleting: cancel the notifications and delete the calendar event.
- Device-local fields (`notificationIds`, `calendarEventId`, `alarmSet`, `Settings.calendarId`) are stripped from backups and rebuilt on restore.

## Settings
`units { volume: 'ml'|'oz', weight: 'kg'|'lb', length: 'cm'|'in' }, activeBabyId?, calendarId?, lastBackupAt?, backupAccount?, autoBackup, onboarded, disclaimerAccepted`

## Bundled reference data (read-only, `app/src/data/`)
- `formulas.ts`: `Formula { brand, name, types[], regions[] }`
- `vaccineSchedules.ts`: `VaccineSchedule { id, name, source, checked, doses: ScheduleDose { key, name, age, at {months?, weeks?, days?}, conditional?, note? }[] }`
- WHO growth LMS tables (0–60 months, `who.ts`)
- `checkups.ts`: `CHECKUP_SCHEDULE` (AAP Bright Futures, birth–5 years), the same shape as a VaccineSchedule
- `milestones.ts`: `MilestoneStage { key, label, months, milestones: { key, domain, text }[], tips, actEarly }` (CDC 2022)
- `guide.ts`: `GuideArticle { id, emoji, title, category, summary, ageFromMonths?, ageToMonths?, keywords?, sections, seeDoctor?, sources }`

## Relationships
Baby 1—* FeedLog, PumpLog, DiaperLog, GrowthLog, Vaccine. Deleting a baby cascades to all of its logs, photos and reminders.
