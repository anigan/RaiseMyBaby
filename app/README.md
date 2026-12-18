# RaiseMyBaby 🍼

A cute Android app for tracking a newborn's feeds, pumping, diapers, growth and vaccinations.
Parents sign in with Google and everything syncs to their account (Firebase Auth + Cloud Firestore), so they can
switch phones and their data comes straight back. It still works fully offline: Firestore's on-device cache keeps
reads instant and queues writes until the phone is back online.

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
- **Account & sync:** Google sign-in, real-time cloud sync across phones, offline support, a sync status badge, export/import of a backup file, and in-app account deletion.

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

## Firebase setup (Google sign-in + cloud sync)

The app won't build until these are in place.

1. **Create a Firebase project** at https://console.firebase.google.com (the free Spark plan is enough; photos are stored inside Firestore, not Cloud Storage).
2. **Add an Android app** with package name `com.raisemybaby.com`.
3. **Add SHA-1 fingerprints** to that Android app (Project settings → Your apps), one for each signing key:
   - The EAS keys: run `eas credentials -p android` and copy the SHA-1 for each build profile you use.
   - The **Play App Signing** key: Play Console → Test and release → App integrity.
   - For local `expo run:android` builds, the debug keystore: `keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android`.
4. **Enable Google sign-in:** Authentication → Sign-in method → Google → Enable (set a support email).
5. **Create the database:** Firestore Database → Create database (production mode, pick a region close to your users).
6. **Publish the security rules** in `firestore.rules` (each user can only read and write `users/{their uid}`): paste them into Firestore → Rules, or run `npx firebase-tools deploy --only firestore:rules`.
7. **Download `google-services.json`** (after adding the SHA-1s, so it includes the OAuth clients) and save it as `app/google-services.json`. It is not a secret and can be committed.
8. **Set the web client ID.** In `google-services.json`, find the `oauth_client` entry with `"client_type": 3` (or Authentication → Google → Web SDK configuration). Then:
   - Local: copy `.env.example` to `.env` and fill in `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`.
   - EAS: `eas env:create --name EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID --value <id> --environment production` (repeat for `preview` and `development`).
9. **Rebuild the dev client** (`eas build -p android --profile development`): Firebase adds native code, so an old dev client won't work.

If sign-in fails with `DEVELOPER_ERROR`, a SHA-1 is missing or `google-services.json` is out of date.

### How sync works

- Data lives at `users/{uid}` (settings) and `users/{uid}/{babies|feeds|pumps|diapers|growth|vaccines}/{id}`, one document per record. Diaper photos are shrunk to about 1280 px and stored as `users/{uid}/photos/{file}`.
- Reminder and calendar ids are device-specific and never synced; each phone rebuilds its own reminders when data arrives.
- The first time someone signs in on a phone that already has data from an older version, that data is uploaded and merged into their account.
- Signing out clears the phone. Signing in again (on any phone) brings everything back.
- Android Auto Backup to Google Drive is turned off (`allowBackup: false`); the cloud account is the backup.

## Google Play checklist

- [ ] Fill in the **Data safety** form:
  - Collected: name, email and user ID (from Google sign-in, for account management) and app activity/health-related info the parent enters about their baby (for app functionality). Not shared, encrypted in transit, and users can delete it (Settings → Delete account).
- [ ] Add the account deletion URL/instructions in Play Console → App content → Data deletion (the in-app option is Settings → Delete account and all data).
- [ ] Publish a privacy policy URL. A template is below.
- [ ] Complete the **Exact alarm** declaration for `SCHEDULE_EXACT_ALARM`: time-critical feed and pumping reminders the user sets.
- [ ] Health apps declaration: this is a "baby care tracker", not a medical device. In-app disclaimers are shown.
- [ ] Target audience is **adults (parents)**. The app is not designed for children.
- [ ] Prepare store assets: a 512×512 icon, a 1024×500 feature graphic, and at least 2 phone screenshots.
- [ ] Bump `version` in `app.json` for each release. `versionCode` auto-increments remotely.

### Privacy policy (template)

> RaiseMyBaby asks you to sign in with Google. We receive your name, email address and profile photo to identify your account.
>
> Everything you enter (baby profiles, feeds, diapers, photos, growth and vaccines) is stored in Google Cloud Firestore under your account so it syncs across your phones. Only you can access it. We collect no analytics and show no ads.
>
> You can delete your account and all of its data at any time from Settings → Delete account and all data.
>
> Prescription scans are processed on-device. Camera, calendar and notification permissions are used only for the features that request them.
>
> Contact: <your email>.

## Medical disclaimer

Feeding volumes, growth percentiles and vaccine schedules are general guidance only. Always follow your paediatrician or clinic.
