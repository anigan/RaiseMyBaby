import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { DateTimeField } from '@/components/DateTimeField';
import { Button, Card, Field, Muted, Screen, ToggleRow } from '@/components/ui';
import type { AppointmentKind, Vaccine } from '@/lib/types';
import { setSystemAlarm } from '@/services/alarm';
import { deleteCalendarEvent, upsertCalendarEvent } from '@/services/calendar';
import { cancelVaccine, scheduleVaccine } from '@/services/reminders';
import { newId, useActiveBaby, useStore } from '@/store';
import { colors, space } from '@/theme';

function defaultDue() {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  d.setHours(9, 0, 0, 0);
  return d;
}

export default function VaccineScreen() {
  const params = useLocalSearchParams<{ id?: string; kind?: string }>();
  const id = params.id;
  const baby = useActiveBaby();
  const existing = useStore((s) => s.vaccines.find((v) => v.id === id));
  const upsert = useStore((s) => s.upsert);
  const remove = useStore((s) => s.remove);
  const [name, setName] = useState(existing?.name ?? '');
  const [due, setDue] = useState(existing ? new Date(existing.due) : defaultDue());
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [done, setDone] = useState(existing?.done ?? false);
  const [addToCalendar, setAddToCalendar] = useState(!!existing?.calendarEventId);
  const [busy, setBusy] = useState(false);
  const kind: AppointmentKind = existing?.kind ?? (params.kind === 'checkup' ? 'checkup' : 'vaccine');
  const checkup = kind === 'checkup';

  const babyId = existing?.babyId ?? baby?.id;
  if (!babyId) return null;

  const save = async (alarm = false) => {
    if (!name.trim())
      return checkup
        ? Alert.alert('Name needed', 'e.g. "6-month check-up".')
        : Alert.alert('Vaccine name needed', 'Type the vaccine name, e.g. "6-in-1 (1st dose)".');
    setBusy(true);
    try {
      let v: Vaccine = {
        id: existing?.id ?? newId(),
        babyId,
        kind,
        name: name.trim(),
        due: due.toISOString(),
        done,
        doneDate: done ? existing?.doneDate ?? new Date().toISOString() : undefined,
        notes: notes.trim() || undefined,
        source: existing?.source ?? 'manual',
        scheduleKey: existing?.scheduleKey,
        calendarEventId: existing?.calendarEventId,
        alarmSet: existing?.alarmSet,
      };
      if (addToCalendar) {
        const who = useStore.getState().babies.find((b) => b.id === babyId)?.name ?? 'Baby';
        v.calendarEventId = await upsertCalendarEvent({
          eventId: v.calendarEventId,
          title: `${checkup ? '🩺' : '💉'} ${who}: ${v.name}`,
          start: due,
          notes: v.notes,
        });
      } else if (v.calendarEventId) {
        await deleteCalendarEvent(v.calendarEventId);
        v.calendarEventId = undefined;
      }
      if (done) await cancelVaccine(v);
      v = { ...v, notificationIds: done ? [] : await scheduleVaccine(v) };
      if (alarm) {
        const at = new Date(due.getTime() - 60 * 60_000);
        v.alarmSet = await setSystemAlarm(at, `${checkup ? 'Check-up' : 'Vaccine'}: ${v.name}`);
      }
      upsert('vaccines', v);
      router.back();
    } finally {
      setBusy(false);
    }
  };

  const del = () =>
    Alert.alert(checkup ? 'Delete this check-up?' : 'Delete this vaccine?', existing?.name, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          if (!existing) return;
          await cancelVaccine(existing);
          await deleteCalendarEvent(existing.calendarEventId);
          remove('vaccines', existing.id);
          router.back();
        },
      },
    ]);

  const within24h = due.getTime() - Date.now() < 24 * 3600_000 && due.getTime() > Date.now();

  return (
    <Screen edges={['bottom']}>
      <Stack.Screen options={{ title: checkup ? 'Well-child check-up' : 'Vaccination' }} />
      <Card>
        <Field
          label={checkup ? 'Check-up' : 'Vaccine'}
          value={name}
          onChangeText={setName}
          placeholder={checkup ? 'e.g. 6-month check-up' : 'e.g. 6-in-1 (1st dose)'}
        />
        <DateTimeField label="Appointment" value={due} onChange={setDue} />
        <Field label="Notes" value={notes} onChangeText={setNotes} placeholder="Clinic, doctor, batch no…" multiline />
        <ToggleRow label={checkup ? 'Done ✅' : 'Given ✅'} value={done} onChange={setDone} />
        <ToggleRow label="Add to phone calendar 📅" value={addToCalendar} onChange={setAddToCalendar} hint="Uses your phone's calendar app." />
      </Card>
      <Muted style={{ marginBottom: space.md }}>
        🔔 You&apos;ll get a reminder the evening before (6 pm) and 2 hours before the appointment.
      </Muted>
      <Button title={busy ? 'Saving…' : 'Save'} disabled={busy} onPress={() => save()} />
      {within24h && !done ? (
        <Button title="Save + set clock alarm (1 h before)" icon="⏰" variant="soft" disabled={busy} onPress={() => save(true)} />
      ) : null}
      {existing ? <Button title="Delete" icon="🗑️" variant="ghost" color={colors.danger} onPress={del} /> : null}
    </Screen>
  );
}
