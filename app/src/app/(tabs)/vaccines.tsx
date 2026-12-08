import { format } from 'date-fns';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { BabySwitcher } from '@/components/BabySwitcher';
import { Button, Card, Chip, ChipGroup, EmptyState, H1, H2, Muted, P, Row, Screen, ToggleRow, tap } from '@/components/ui';
import type { Vaccine } from '@/lib/types';
import { generateFromSchedule, isCheckup } from '@/lib/vaccineSchedule';
import { CHECKUP_SCHEDULE } from '@/data/checkups';
import { getSchedule, VACCINE_SCHEDULES, type ScheduleId } from '@/data/vaccineSchedules';
import { cancelVaccine, scheduleVaccine } from '@/services/reminders';
import { newId, useActiveBaby, useStore } from '@/store';
import { colors, fonts, space } from '@/theme';

type Segment = 'vaccines' | 'checkups';

export default function HealthTab() {
  const baby = useActiveBaby();
  const all = useStore((s) => s.vaccines);
  const upsert = useStore((s) => s.upsert);
  const [picking, setPicking] = useState(false);
  const [sid, setSid] = useState<ScheduleId | undefined>();
  const [markPast, setMarkPast] = useState(true);
  const [conditional, setConditional] = useState(false);
  const [busy, setBusy] = useState(false);
  const [segment, setSegment] = useState<Segment>('vaccines');
  const checkups = segment === 'checkups';

  if (!baby) return <Screen><EmptyState emoji="💉" text="Add a baby first." /></Screen>;

  const vaccines = all.filter((v) => v.babyId === baby.id && isCheckup(v) === checkups).sort((a, b) => a.due.localeCompare(b.due));
  const now = Date.now();
  const overdue = vaccines.filter((v) => !v.done && new Date(v.due).getTime() < now);
  const upcoming = vaccines.filter((v) => !v.done && new Date(v.due).getTime() >= now);
  const done = vaccines.filter((v) => v.done).reverse();
  const chosen = getSchedule(sid ?? baby.vaccineScheduleId);

  const toggleDone = async (v: Vaccine) => {
    const next: Vaccine = v.done
      ? { ...v, done: false, doneDate: undefined }
      : { ...v, done: true, doneDate: new Date().toISOString() };
    if (next.done) await cancelVaccine(next);
    upsert('vaccines', { ...next, notificationIds: next.done ? [] : await scheduleVaccine(next) });
  };

  const apply = async () => {
    if (!chosen) return;
    setBusy(true);
    try {
      const created = generateFromSchedule(chosen, {
        babyId: baby.id,
        birthDate: baby.birthDate,
        existing: all,
        markPastDone: markPast,
        includeConditional: conditional,
        newId,
        kind: 'vaccine',
      });
      for (const v of created) {
        upsert('vaccines', { ...v, notificationIds: v.done ? [] : await scheduleVaccine(v) });
      }
      upsert('babies', { ...baby, vaccineScheduleId: chosen.id });
      setPicking(false);
      Alert.alert(
        created.length ? `Added ${created.length} vaccines 💉` : 'Already up to date',
        created.length
          ? "Reminders are set for the evening before and 2 hours before each dose. Edit any date to match your clinic's appointment."
          : 'Every dose from this schedule is already in the list.',
      );
    } finally {
      setBusy(false);
    }
  };

  const applyCheckups = async () => {
    setBusy(true);
    try {
      const created = generateFromSchedule(CHECKUP_SCHEDULE, {
        babyId: baby.id,
        birthDate: baby.birthDate,
        existing: all,
        markPastDone: true,
        newId,
        kind: 'checkup',
      });
      for (const v of created) {
        upsert('vaccines', { ...v, notificationIds: v.done ? [] : await scheduleVaccine(v) });
      }
      Alert.alert(
        created.length ? `Added ${created.length} check-ups 🩺` : 'Already up to date',
        created.length
          ? 'Past visits are marked done. Reminders are set for upcoming ones — tap a visit to set the real appointment time.'
          : 'All routine visits are already in the list.',
      );
    } finally {
      setBusy(false);
    }
  };

  const item = (v: Vaccine, tone: string) => (
    <Pressable
      key={v.id}
      onPress={() => { tap(); router.push({ pathname: '/vaccine', params: { id: v.id } }); }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm }}
    >
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: v.done }}
        accessibilityLabel={`Mark ${v.name} ${v.done ? 'not done' : 'done'}`}
        onPress={() => { tap(); toggleDone(v); }}
        hitSlop={10}
      >
        <Text style={{ fontSize: 26 }}>{v.done ? '✅' : '⬜'}</Text>
      </Pressable>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text }}>{v.name}</Text>
        <Muted style={{ color: tone }}>
          {v.done && v.doneDate ? `Given ${format(new Date(v.doneDate), 'd MMM yyyy')}` : format(new Date(v.due), 'EEE d MMM yyyy, h:mm a')}
          {v.calendarEventId ? ' · 📅' : ''}
        </Muted>
        {v.notes ? <Muted>{v.notes.length > 60 ? `${v.notes.slice(0, 60)}…` : v.notes}</Muted> : null}
      </View>
      <Text style={{ color: colors.muted, fontSize: 18 }}>›</Text>
    </Pressable>
  );

  return (
    <Screen>
      <BabySwitcher />
      <H1>🩺 Health</H1>
      <ChipGroup
        color={colors.lilac}
        options={[
          { value: 'vaccines', label: '💉 Vaccines' },
          { value: 'checkups', label: '🩺 Check-ups' },
        ]}
        value={segment}
        onChange={(s) => { setSegment(s); setPicking(false); }}
      />
      {checkups ? null : (
      <Row style={{ flexWrap: 'wrap' }}>
        <Button style={{ flex: 1 }} title="Schedule" icon="🗓️" variant="soft" onPress={() => setPicking((x) => !x)} />
        <Button style={{ flex: 1 }} title="Scan" icon="📷" variant="soft" onPress={() => router.push('/scan')} />
        <Button style={{ flex: 1 }} title="Add" icon="➕" variant="soft" onPress={() => router.push('/vaccine')} />
      </Row>
      )}
      {checkups ? (
        <Row style={{ flexWrap: 'wrap' }}>
          <Button style={{ flex: 1 }} title={busy ? 'Adding…' : 'Add visits to 5 y'} icon="🗓️" variant="soft" disabled={busy} onPress={applyCheckups} />
          <Button style={{ flex: 1 }} title="Add" icon="➕" variant="soft" onPress={() => router.push({ pathname: '/vaccine', params: { kind: 'checkup' } })} />
        </Row>
      ) : null}

      {picking && !checkups ? (
        <Card color={colors.lilacSoft}>
          <H2>Add a vaccination schedule</H2>
          <Muted>Pick the country you get vaccines in. Dates count from {baby.name}&apos;s birthday.</Muted>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginVertical: space.md }}>
            {VACCINE_SCHEDULES.map((s) => (
              <Chip key={s.id} label={`${s.flag} ${s.id.toUpperCase()}`} selected={chosen?.id === s.id} onPress={() => setSid(s.id)} color={colors.lilac} />
            ))}
          </View>
          {chosen ? (
            <>
              <P>{chosen.flag} {chosen.name}</P>
              <Muted>Source: {chosen.source} · checked {chosen.checked}</Muted>
              <View style={{ marginVertical: space.sm }}>
                {chosen.doses.filter((d) => conditional || !d.conditional).map((d) => (
                  <Muted key={d.key}>• {d.age}: {d.name}{d.conditional ? ' (if advised)' : ''}</Muted>
                ))}
              </View>
              <ToggleRow label="Mark past doses as given" value={markPast} onChange={setMarkPast} hint="Turn off if baby missed doses and needs catch-up." />
              <ToggleRow label="Include 'if advised' doses" value={conditional} onChange={setConditional} hint="Seasonal, risk-group or brand-dependent doses." />
              <Button title={busy ? 'Adding…' : 'Add to my list'} disabled={busy} onPress={apply} />
            </>
          ) : null}
          <Muted style={{ marginTop: space.sm }}>
            ⚠️ Schedules change and differ by region and clinic. Always follow the plan your doctor or nurse gives you — edit any date as needed.
          </Muted>
        </Card>
      ) : null}

      {!vaccines.length && !picking ? (
        checkups ? (
          <EmptyState emoji="🩺" text="Add routine well-child visits from birth to 5 years, then set each date to match your clinic." />
        ) : (
          <EmptyState emoji="🗓️" text="Add your country's schedule, scan a prescription, or add vaccines one by one." />
        )
      ) : null}
      {checkups ? (
        <Muted>
          Visits follow the US AAP Bright Futures schedule ({CHECKUP_SCHEDULE.doses.length} visits to age 5). Other countries
          offer fewer reviews (e.g. UK: 6–8 weeks, 1 year, 2–2½ years) — delete or move any visit to match your clinic.
        </Muted>
      ) : null}

      {overdue.length ? (
        <Card color={colors.peachSoft}>
          <H2>⏰ Overdue</H2>
          {overdue.map((v) => item(v, colors.danger))}
        </Card>
      ) : null}
      {upcoming.length ? (
        <Card color={colors.blueSoft}>
          <H2>📌 Upcoming</H2>
          {upcoming.map((v) => item(v, colors.muted))}
        </Card>
      ) : null}
      {done.length ? (
        <Card color={colors.mintSoft}>
          <H2>🌟 Done</H2>
          {done.map((v) => item(v, colors.muted))}
        </Card>
      ) : null}
    </Screen>
  );
}
