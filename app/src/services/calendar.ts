import * as Calendar from 'expo-calendar/legacy';
import { Alert } from 'react-native';
import { useStore } from '@/store';

const CAL_TITLE = "RaiseMyBaby";

async function ensurePermission(): Promise<boolean> {
  const { status } = await Calendar.requestCalendarPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert('Calendar permission needed', 'Allow calendar access to add appointments to your calendar.');
    return false;
  }
  return true;
}

async function ensureCalendarId(): Promise<string> {
  const { settings, updateSettings } = useStore.getState();
  const cals = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  if (settings.calendarId && cals.some((c) => c.id === settings.calendarId)) return settings.calendarId;
  const existing = cals.find((c) => c.title === CAL_TITLE && c.allowsModifications);
  if (existing) {
    updateSettings({ calendarId: existing.id });
    return existing.id;
  }
  const id = await Calendar.createCalendarAsync({
    title: CAL_TITLE,
    name: 'babysfirstyear',
    color: '#F48FB1',
    entityType: Calendar.EntityTypes.EVENT,
    source: { isLocalAccount: true, name: CAL_TITLE, type: Calendar.SourceType.LOCAL },
    ownerAccount: 'personal',
    accessLevel: Calendar.CalendarAccessLevel.OWNER,
  });
  updateSettings({ calendarId: id });
  return id;
}

/** Creates or updates a calendar event with alarms 1 day and 2 hours before. Returns the event id. */
export async function upsertCalendarEvent(opts: {
  eventId?: string;
  title: string;
  start: Date;
  durationMin?: number;
  notes?: string;
}): Promise<string | undefined> {
  if (!(await ensurePermission())) return undefined;
  const details = {
    title: opts.title,
    startDate: opts.start,
    endDate: new Date(opts.start.getTime() + (opts.durationMin ?? 30) * 60_000),
    notes: opts.notes,
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    alarms: [
      { relativeOffset: -24 * 60, method: Calendar.AlarmMethod.ALERT },
      { relativeOffset: -120, method: Calendar.AlarmMethod.ALERT },
    ],
  };
  try {
    if (opts.eventId) {
      await Calendar.updateEventAsync(opts.eventId, details);
      return opts.eventId;
    }
  } catch {
    // event deleted externally — fall through and recreate
  }
  try {
    const calId = await ensureCalendarId();
    return await Calendar.createEventAsync(calId, details);
  } catch (e) {
    Alert.alert('Calendar', 'Could not add the event to your calendar.');
    console.warn(e);
    return undefined;
  }
}

export async function deleteCalendarEvent(eventId: string | undefined) {
  if (!eventId) return;
  try {
    await Calendar.deleteEventAsync(eventId);
  } catch {
    // already gone
  }
}
