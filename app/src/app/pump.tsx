import { format } from 'date-fns';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { DateTimeField } from '@/components/DateTimeField';
import { Button, Card, Field, Muted, NumberField, Row, Screen } from '@/components/ui';
import type { PumpLog } from '@/lib/types';
import { formatVolume, mlTo, parseNum, toMl, volumeLabel } from '@/lib/units';
import { reschedulePump } from '@/services/reminders';
import { newId, useActiveBaby, useStore, useUnits } from '@/store';
import { colors, space } from '@/theme';

export default function PumpScreen() {
  const params = useLocalSearchParams<{ id?: string; babyId?: string }>();
  const existing = useStore((s) => (params.id ? s.pumps.find((p) => p.id === params.id) : undefined));
  const active = useActiveBaby();
  const baby = useStore((s) => s.babies.find((b) => b.id === (existing?.babyId ?? params.babyId))) ?? active;
  const units = useUnits();
  const upsert = useStore((s) => s.upsert);
  const remove = useStore((s) => s.remove);
  const conv = (ml?: number) => (ml == null ? '' : String(Math.round(mlTo(ml, units.volume) * 10) / 10));
  const [time, setTime] = useState(existing ? new Date(existing.time) : new Date());
  const [duration, setDuration] = useState(existing?.durationMin != null ? String(existing.durationMin) : '');
  const [left, setLeft] = useState(conv(existing?.leftMl));
  const [right, setRight] = useState(conv(existing?.rightMl));
  const [note, setNote] = useState(existing?.note ?? '');

  if (!baby) return null;
  const vu = volumeLabel(units);
  const l = parseNum(left);
  const r = parseNum(right);
  const totalMl = toMl((l ?? 0) + (r ?? 0), units.volume);

  const save = async () => {
    if ([l, r, parseNum(duration)].some((x) => x != null && x < 0)) return Alert.alert('Check the numbers', 'Amounts cannot be negative.');
    const log: PumpLog = {
      id: existing?.id ?? newId(),
      babyId: baby.id,
      time: time.toISOString(),
      durationMin: parseNum(duration),
      leftMl: l != null ? Math.round(toMl(l, units.volume)) : undefined,
      rightMl: r != null ? Math.round(toMl(r, units.volume)) : undefined,
      note: note.trim() || undefined,
    };
    upsert('pumps', log);
    const next = await reschedulePump(baby.id);
    if (next && baby.feeding.pumpRemindersEnabled && !existing) {
      Alert.alert('Saved 🧴', `Next pumping reminder at ${format(next, 'h:mm a')}.`);
    }
    router.back();
  };

  const del = () =>
    Alert.alert('Delete this session?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          remove('pumps', existing!.id);
          await reschedulePump(baby.id);
          router.back();
        },
      },
    ]);

  return (
    <Screen edges={['bottom']}>
      <Card color={colors.lilacSoft}>
        <DateTimeField label="Started" value={time} onChange={setTime} max={new Date()} />
        <NumberField label="Duration" value={duration} onChangeText={setDuration} suffix="min" />
        <Row>
          <NumberField style={{ flex: 1 }} label="Left" value={left} onChangeText={setLeft} suffix={vu} />
          <NumberField style={{ flex: 1 }} label="Right" value={right} onChangeText={setRight} suffix={vu} />
        </Row>
        <Muted>Total: {formatVolume(totalMl, units)} 💜</Muted>
      </Card>
      <Field label="Note" value={note} onChangeText={setNote} placeholder="Optional" multiline />
      {!baby.feeding.pumpRemindersEnabled ? (
        <Muted style={{ marginBottom: space.md }}>Tip: turn on pumping reminders in {baby.name}&apos;s profile.</Muted>
      ) : null}
      <Button title="Save session" icon="💾" onPress={save} />
      {existing ? <Button title="Delete" variant="ghost" icon="🗑️" onPress={del} /> : null}
    </Screen>
  );
}
