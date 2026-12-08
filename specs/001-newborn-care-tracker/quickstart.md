# Quickstart & Validation

## Prerequisites
- Node 20+, an Expo account (`npx eas-cli login`), and an Android phone (Android 8+).
- Optional, for Drive backup: a Google Cloud project with the Drive API enabled, an Android OAuth client (package `com.raisemybaby.com` plus the EAS SHA-1), and a Web OAuth client. Put the Web client ID into `app/.env` as `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=...`.

## Automated gates
```powershell
cd app
npm install --legacy-peer-deps
npx tsc --noEmit
npx jest
npx expo-doctor
```
Expected: no type errors, all unit tests pass, and doctor reports no blocking issues.

## Build
```powershell
npx eas-cli build -p android --profile development   # dev client APK
npx eas-cli build -p android --profile preview       # installable APK
npx eas-cli build -p android --profile production    # Play Store AAB
```

## Manual scenarios (on device)
1. **Onboarding (US1)**: Add a girl born at 34+2 weeks, on both milk types, latching with pumping, 60 ml every 3 h from the start of the feed. Home shows both actual and corrected age.
2. **Feed reminder (US2)**: Log a bottle feed, then close the app. A notification arrives at feed start + 3 h − lead. Tap **Set alarm** and confirm the Clock app opens prefilled.
3. **Diaper (US3)**: Tap **Wet**; one entry is added. Add a poop with a photo, then delete the entry. The photo file is removed.
4. **Top-up (US4)**: Latch 10 min at 2 ml/min against a 60 ml target. The app suggests 40 ml.
5. **Pump (US5)**: Log a pump with left 50 and right 40. A pump reminder is scheduled 3 h later.
6. **Growth (US6)**: Enter 3.2 kg at 1 month. The point appears on the chart and its percentile is shown. Toggle corrected age.
7. **Vaccines (US7)**: Scan a typed prescription containing "DTaP-IPV-Hib ... 12/01/2027". Review, then save. The vaccine appears with two notifications and a calendar event.
8. **Units (US8)**: Switch to oz, lb and in. The values display converted. Switch back; the values are unchanged.
9. **Backup (US9)**: Back up, uninstall, reinstall, then restore. All records and photos are present.
