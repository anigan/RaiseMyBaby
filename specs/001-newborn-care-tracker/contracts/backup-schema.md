# Contract: Google Drive backup file

- **Location**: Google Drive `appDataFolder`, file name `rmb-backup.json` (single file, overwritten).
- **Scope**: `https://www.googleapis.com/auth/drive.appdata`

```jsonc
{
  "app": "com.raisemybaby.com",
  "schemaVersion": 1,
  "exportedAt": 1765190000000,
  "data": {
    "babies": [/* Baby */],
    "feeds": [/* FeedLog */],
    "pumps": [/* PumpLog */],
    "diapers": [/* DiaperLog; photoUri holds file name only, e.g. "abc.jpg" */],
    "growth": [/* GrowthLog */],
    "vaccines": [/* Vaccine; notificationIds/calendarEventId are device-local and reset on restore */],
    "settings": {/* Settings minus device-local fields (calendarId) */}
  },
  "photos": { "abc.jpg": "<base64>" }
}
```

## Rules
- Restore MUST reject the file if `app` doesn't match or if `schemaVersion` is greater than the supported version.
- Restore replaces all local data, but only after the user confirms.
- After restore, the app reschedules every future reminder, and Settings → Calendar can re-sync calendar events.
- An export or import via the share sheet uses the same JSON. This is a manual fallback for when Google Sign-In isn't configured.
