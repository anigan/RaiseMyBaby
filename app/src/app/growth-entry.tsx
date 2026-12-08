import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { DateTimeField } from '@/components/DateTimeField';
import { Button, Card, Muted, NumberField, P, Row, Screen } from '@/components/ui';
import { parseLocalDate, toLocalDateString } from '@/lib/age';
import type { GrowthLog } from '@/lib/types';
import { KG_PER_LB, cmTo, parseNum, toCm } from '@/lib/units';
import { validateGrowth } from '@/lib/validate';
import { newId, useActiveBaby, useStore, useUnits } from '@/store';
import { colors, space } from '@/theme';

export default function GrowthEntryScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = useStore((s) => (id ? s.growth.find((g) => g.id === id) : undefined));
  const active = useActiveBaby();
  const baby = useStore((s) => s.babies.find((b) => b.id === existing?.babyId)) ?? active;
  const units = useUnits();
  const upsert = useStore((s) => s.upsert);
  const remove = useStore((s) => s.remove);
  const lbMode = units.weight === 'lb';

  const initW = existing?.weightKg;
  const initTotalOz = initW != null ? (initW / KG_PER_LB) * 16 : undefined;
  const [date, setDate] = useState(existing ? parseLocalDate(existing.date) : new Date());
  const [kg, setKg] = useState(initW != null && !lbMode ? String(Math.round(initW * 1000) / 1000) : '');
  const [lb, setLb] = useState(initTotalOz != null && lbMode ? String(Math.floor(initTotalOz / 16)) : '');
  const [oz, setOz] = useState(initTotalOz != null && lbMode ? String(Math.round((initTotalOz % 16) * 10) / 10) : '');
  const [len, setLen] = useState(existing?.lengthCm != null ? String(cmTo(existing.lengthCm, units.length)) : '');
  const [head, setHead] = useState(existing?.headCm != null ? String(cmTo(existing.headCm, units.length)) : '');

  if (!baby) return null;

  const weightKg = (): number | undefined => {
    if (!lbMode) return parseNum(kg);
    const l = parseNum(lb);
    const o = parseNum(oz);
    if (l == null && o == null) return undefined;
    return ((l ?? 0) * 16 + (o ?? 0)) / 16 * KG_PER_LB;
  };
  const cm = (t: string) => {
    const n = parseNum(t);
    return n == null ? undefined : toCm(n, units.length);
  };

  const save = () => {
    const entry: GrowthLog = {
      id: existing?.id ?? newId(),
      babyId: baby.id,
      date: toLocalDateString(date),
      weightKg: weightKg(),
      lengthCm: cm(len),
      headCm: cm(head),
    };
    const errs = validateGrowth(entry);
    if (errs.length) return Alert.alert('Check the measurements', errs.join('\n'));
    const w = entry.weightKg;
    if ((w != null && (w < 0.3 || w > 30)) || (entry.lengthCm != null && (entry.lengthCm < 20 || entry.lengthCm > 130))) {
      return Alert.alert('That looks unusual', 'Please double-check the units and numbers.', [
        { text: 'Fix', style: 'cancel' },
        { text: 'Save anyway', onPress: () => { upsert('growth', entry); router.back(); } },
      ]);
    }
    upsert('growth', entry);
    router.back();
  };

  const del = () =>
    Alert.alert('Delete this measurement?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { remove('growth', existing!.id); router.back(); } },
    ]);

  const lu = units.length;
  return (
    <Screen edges={['bottom']}>
      <Card color={colors.mintSoft}>
        <DateTimeField label="Date measured" mode="date" value={date} onChange={setDate} max={new Date()} min={parseLocalDate(baby.birthDate)} />
        {lbMode ? (
          <Row>
            <NumberField style={{ flex: 1 }} label="Weight" value={lb} onChangeText={setLb} suffix="lb" />
            <NumberField style={{ flex: 1 }} label=" " value={oz} onChangeText={setOz} suffix="oz" />
          </Row>
        ) : (
          <NumberField label="Weight" value={kg} onChangeText={setKg} suffix="kg" />
        )}
        <NumberField label="Length / height" value={len} onChangeText={setLen} suffix={lu} />
        <NumberField label="Head circumference" value={head} onChangeText={setHead} suffix={lu} />
        <Muted>Leave blank anything you didn&apos;t measure.</Muted>
      </Card>
      <P style={{ marginBottom: space.md }}>
        💡 Use the numbers from your clinic&apos;s check-up notes or baby&apos;s health record.
      </P>
      <Button title="Save" icon="💾" onPress={save} />
      {existing ? <Button title="Delete" variant="ghost" icon="🗑️" onPress={del} /> : null}
    </Screen>
  );
}
