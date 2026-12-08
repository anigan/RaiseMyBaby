# RaiseMyBaby 🍼

A cute, offline-first Android app for tracking a newborn's feeds, pumping, diapers, growth and vaccinations.
All data stays on the phone, with optional backup to the parent's own Google Drive (a private app folder).

Package: `com.raisemybaby.com` · Expo SDK 57 · React Native 0.86 · TypeScript · Expo Router

## Features

- **Feeding plan:** volume per feed, interval counted from the start or end of the last feed, and breast milk, formula or both.
  - Searchable formula list.
  - The plan changes with age: the app suggests a typical plan for the baby's (corrected) age and weight, keeps a plan history, and reminds you to review the plan every 1–4 weeks.
- **Reminders:** feed and pumping reminders as notifications or the phone's alarm clock. Vaccine reminders fire the evening before and 2 hours before. Calendar events are optional.
- **Latching:** formula top-up calculator using an estimate from minutes × rate or by weighing before and after the feed.
- **Diapers:** wet and poop logs, with poop colour, texture and an optional photo.
- **Growth:** WHO percentile charts from birth to 5 years for weight, length/height and head circumference, by actual or corrected age.
- **Milestones:** CDC developmental checklists from 2 months to 5 years, with tips and "talk to your doctor" signs.
- **Health (vaccines & check-ups):**
  - Bundled vaccine schedules to 5 years for the US, UK, India, Canada, Australia and WHO.
  - Well-child check-up visits from birth to 5 years, with the same reminders.
  - On-device OCR of prescriptions and immunisation cards.
  - Manual entry.
- **Guide:** 41 offline, searchable articles (starting solids, burping, holds, the startle reflex, sleep, teething, potty training and more), with age-based suggestions.
- **Units:** ml or oz, kg or lb+oz, and cm or in, set independently.
- **Backup:** Google Drive backup and restore, auto-backup, and a backup file you can export and import.

## Develop

```powershell
cd app
npm install --legacy-peer-deps
npx expo start            # needs a development build (native modules), see below
npm run typecheck; npm test; npx expo-doctor   # quality gates
```

Install new packages with `npx expo install <pkg> -- --legacy-peer-deps`.

## Build (EAS)

```powershell
npm i -g eas-cli
eas login
eas init                                         # links the project, writes extra.eas.projectId
eas build -p android --profile development       # dev client APK
eas build -p android --profile preview           # installable test APK
eas build -p android --profile production        # signed .aab for Google Play
eas submit -p android --profile production       # uploads to the internal track
```

## Google Drive backup setup

1. In Google Cloud Console, create a project and **enable the Google Drive API**.
2. Configure the OAuth consent screen with the scope `https://www.googleapis.com/auth/drive.appdata`. This is a non-sensitive scope, so no verification is needed.
3. Create the OAuth clients:
   - **Web application** client: its ID becomes `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`.
   - **Android** clients with package `com.raisemybaby.com`, one for each SHA-1:
     - The EAS upload key, from `eas credentials`.
     - The **Play App Signing** key, from Play Console → App integrity.
4. Set the variable for builds: `eas env:create --name EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID --value <id> --environment production` (repeat for the preview environment).

Without the variable the Drive section is hidden and you can only back up to a file.

## Google Play checklist

- [ ] Fill in the **Data safety** form:
  - No data is collected or shared; everything is stored on the device.
  - Optional backup goes to the user's own Google Drive.
- [ ] Publish a privacy policy URL. A template is below.
- [ ] Complete the **Exact alarm** declaration for `SCHEDULE_EXACT_ALARM`: time-critical feed and pumping reminders the user sets.
- [ ] Health apps declaration: this is a "baby care tracker", not a medical device. In-app disclaimers are shown.
- [ ] Target audience is **adults (parents)**. The app is not designed for children.
- [ ] Prepare store assets: a 512×512 icon, a 1024×500 feature graphic, and at least 2 phone screenshots.
- [ ] Bump `version` in `app.json` for each release. `versionCode` auto-increments remotely.

### Privacy policy (template)

> RaiseMyBaby stores everything you enter (baby profiles, feeds, diapers, photos, growth and vaccines) only on your device. We have no servers and collect no analytics.
>
> If you turn on Google Drive backup, a copy is saved to a hidden app folder in **your** Google Drive. Only this app can see that folder, and you can delete it at any time from Drive → Settings → Manage apps.
>
> Prescription scans are processed on-device. Camera, calendar and notification permissions are used only for the features that request them.
>
> Contact: <your email>.

## Medical disclaimer

Feeding volumes, growth percentiles and vaccine schedules are general guidance only. Always follow your paediatrician or clinic.
