import { startActivityAsync } from 'expo-intent-launcher';
import { Alert, Linking } from 'react-native';

const PACKAGE = 'com.raisemybaby.com';

/**
 * Adds an alarm to the phone's Clock app via the standard SET_ALARM intent.
 * Clock alarms are daily-time based, so only alarms within the next 24 h make sense.
 */
export async function setSystemAlarm(at: Date, message: string, skipUi = false): Promise<boolean> {
  try {
    await startActivityAsync('android.intent.action.SET_ALARM', {
      extra: {
        'android.intent.extra.alarm.HOUR': at.getHours(),
        'android.intent.extra.alarm.MINUTES': at.getMinutes(),
        'android.intent.extra.alarm.MESSAGE': message,
        'android.intent.extra.alarm.SKIP_UI': skipUi,
        'android.intent.extra.alarm.VIBRATE': true,
      },
    });
    return true;
  } catch {
    Alert.alert('No alarm app found', 'Your phone did not accept the alarm. Notification reminders are still active.');
    return false;
  }
}

/** Android 12+: lets the user allow exact alarms so reminders fire on time. */
export async function openExactAlarmSettings() {
  try {
    await startActivityAsync('android.settings.REQUEST_SCHEDULE_EXACT_ALARM', { data: `package:${PACKAGE}` });
  } catch {
    await Linking.openSettings();
  }
}

/** Opens the system calendar app at a given time. */
export async function openCalendarAt(at: Date) {
  try {
    await Linking.openURL(`content://com.android.calendar/time/${at.getTime()}`);
  } catch {
    Alert.alert('Calendar', 'Could not open your calendar app.');
  }
}
