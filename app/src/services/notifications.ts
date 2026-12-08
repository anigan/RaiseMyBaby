import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export const CHANNELS = {
  feeds: { id: 'feeds', name: 'Feed reminders' },
  pumps: { id: 'pumps', name: 'Pumping reminders' },
  vaccines: { id: 'vaccines', name: 'Vaccine & check-up reminders' },
} as const;
export type ChannelId = keyof typeof CHANNELS;

let initialised = false;

export async function initNotifications() {
  if (initialised) return;
  initialised = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
  if (Platform.OS === 'android') {
    for (const c of Object.values(CHANNELS)) {
      await Notifications.setNotificationChannelAsync(c.id, {
        name: c.name,
        importance: Notifications.AndroidImportance.MAX,
        sound: 'default',
        vibrationPattern: [0, 400, 200, 400],
        enableVibrate: true,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      });
    }
  }
}

export async function ensureNotificationPermission(): Promise<boolean> {
  await initNotifications();
  const current = await Notifications.getPermissionsAsync();
  if (current.status === 'granted') return true;
  if (!current.canAskAgain) return false;
  const res = await Notifications.requestPermissionsAsync();
  return res.status === 'granted';
}

/** Schedules (or replaces) a one-off reminder. Returns undefined when the time has already passed. */
export async function scheduleAt(
  identifier: string,
  channel: ChannelId,
  date: Date,
  title: string,
  body: string,
  url?: string,
): Promise<string | undefined> {
  await cancelReminder(identifier);
  if (date.getTime() <= Date.now() + 5_000) return undefined;
  try {
    return await Notifications.scheduleNotificationAsync({
      identifier,
      content: {
        title,
        body,
        sound: 'default',
        data: url ? { url } : {},
        priority: Notifications.AndroidNotificationPriority.MAX,
        color: '#F48FB1',
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: CHANNELS[channel].id },
    });
  } catch (e) {
    console.warn('Failed to schedule reminder', identifier, e);
    return undefined;
  }
}

export async function cancelReminder(identifier: string) {
  try {
    await Notifications.cancelScheduledNotificationAsync(identifier);
  } catch {
    // not scheduled
  }
}

export async function sendTestNotification() {
  await ensureNotificationPermission();
  await Notifications.scheduleNotificationAsync({
    content: { title: '🍼 Test reminder', body: 'Reminders are working!', sound: 'default' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 5, channelId: CHANNELS.feeds.id },
  });
}

export async function scheduledCount() {
  return (await Notifications.getAllScheduledNotificationsAsync()).length;
}
