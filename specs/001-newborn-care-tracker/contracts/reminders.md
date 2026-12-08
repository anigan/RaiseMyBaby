# Contract: Reminders

| Reminder | Notification identifier | Channel | Fire time |
|---|---|---|---|
| Next feed | `feed-<babyId>` | `feeds` | nextFeedDue − leadMin |
| Next pump | `pump-<babyId>` | `pumps` | last pump start + pumpIntervalHours |
| Vaccine day-before | `vax-<vaccineId>-eve` | `vaccines` | dueAt − 1 day @ 18:00 |
| Vaccine 2 h before | `vax-<vaccineId>-2h` | `vaccines` | dueAt − 2 h |

## Rules
- Times in the past are not scheduled.
- When a feed is logged or edited, or the feeding plan changes, the app cancels `feed-<babyId>` and reschedules it. Pump reminders follow the same pattern.
- The notification payload carries `data.url` (`/feed?babyId=…`, `/pump?babyId=…`, `/(tabs)/vaccines`). Tapping a notification opens that route.
- **System alarm**: with `reminderStyle = 'alarm'`, or from a one-tap button, the app fires the `android.intent.action.SET_ALARM` intent with HOUR, MINUTES, MESSAGE "Feed <name>" and SKIP_UI=false.
- **Calendar**: vaccine events go to the local calendar "RaiseMyBaby", with alarms at −1440 and −120 minutes.
