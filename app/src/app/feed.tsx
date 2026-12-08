import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { DateTimeField } from '@/components/DateTimeField';
import { Button, Card, ChipGroup, Field, H2, Label, Muted, NumberField, Screen } from '@/components/ui';
import type { FeedKind, FeedLog, Side } from '@/lib/types';
import { mlTo, parseNum, toMl, volumeLabel } from '@/lib/units';
import { rescheduleFeed } from '@/services/reminders';
import { newId, useActiveBaby, useStore, useUnits } from '@/store';
import { colors, space } from '@/theme';

export default function FeedScreen() {
  const params = useLocalSearchParams<{ id?: string; babyId?: string }>();
  const existing = useStore((s) => (params.id ? s.feeds.find((f) => f.id === params.id) : undefined));
  const active = useActiveBaby();
  const baby = useStore((s) => s.babies.find((b) => b.id === (existing?.babyId ?? params.babyId))) ?? active;
  const units = useUnits();
  const upsert = useStore((s) => s.upsert);
  const remove = useStore((s) => s.remove);

  const plan = baby?.feeding;
  const canLatch = !!plan && plan.milkType !== 'formula' && plan.breastMethod !== 'pumping';
  const [kind, setKind] = useState<FeedKind>(existing?.kind ?? (canLatch && plan?.milkType === 'breast' && plan.breastMethod === 'latching' ? 'latch' : 'bottle'));
  const [start, setStart] = useState(existing ? new Date(existing.start) : new Date());
  const [end, setEnd] = useState<Date | undefined>(existing?.end ? new Date(existing.end) : undefined);
  const [side, setSide] = useState<Side | undefined>(existing?.side);
  const conv = (ml?: number) => (ml == null ? '' : String(mlTo(ml, units.volume)));
  const defaultMl = plan?.volumePerFeedMl;
  const [breast, setBreast] = useState(
    existing ? conv(existing.breastMilkMl) : plan?.milkType === 'breast' ? conv(defaultMl) : '',
  );
  const [formula, setFormula] = useState(existing ? conv(existing.formulaMl) : plan?.milkType === 'formula' ? conv(defaultMl) : '');
  const [note, setNote] = useState(existing?.note ?? '');

  if (!baby || !plan) return null;
  const vu = volumeLabel(units);
  const showBreastMl = plan.milkType !== 'formula';
  const showFormulaMl = plan.milkType !== 'breast';

  const save = async (opts: { startTimer?: boolean } = {}) => {
    const b = parseNum(breast);
    const f = parseNum(formula);
    if (kind === 'bottle' && !b && !f) {
      Alert.alert('How much?', 'Enter the amount your baby drank.');
      return;
    }
    if ((b != null && b < 0) || (f != null && f < 0)) return;
    if (end && end < start) {
      Alert.alert('Check the times', 'The end time is before the start time.');
      return;
    }
    const log: FeedLog = {
      id: existing?.id ?? newId(),
      babyId: baby.id,
      kind,
      start: start.toISOString(),
      end: kind === 'latch' ? (opts.startTimer ? undefined : end?.toISOString() ?? new Date().toISOString()) : end?.toISOString(),
      breastMilkMl: kind === 'bottle' && b ? Math.round(toMl(b, units.volume)) : undefined,
      formulaMl: f ? Math.round(toMl(f, units.volume)) : undefined,
      side: kind === 'latch' ? side : undefined,
      latchTransferMl: existing?.latchTransferMl,
      latchTransferMethod: existing?.latchTransferMethod,
      note: note.trim() || undefined,
    };
    upsert('feeds', log);
    await rescheduleFeed(baby.id, { setClockAlarm: !existing });
    if (kind === 'latch' && log.end && plan.topUpCalcEnabled && !existing) {
      router.replace({ pathname: '/topup', params: { feedId: log.id } });
    } else {
      router.back();
    }
  };

  const del = () =>
    Alert.alert('Delete this feed?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          remove('feeds', existing!.id);
          await rescheduleFeed(baby.id);
          router.back();
        },
      },
    ]);

  return (
    <Screen edges={['bottom']}>
      {canLatch ? (
        <ChipGroup
          color={colors.blue}
          options={[
            { value: 'bottle', label: '🍼 Bottle' },
            { value: 'latch', label: '🤱 Breastfeed' },
          ]}
          value={kind}
          onChange={setKind}
        />
      ) : null}
      <Card color={colors.blueSoft}>
        <DateTimeField label={kind === 'latch' ? 'Started' : 'Time'} value={start} onChange={setStart} max={new Date()} />
        {kind === 'latch' ? (
          <>
            {existing || end ? (
              <DateTimeField label="Ended" value={end ?? new Date()} onChange={setEnd} min={start} max={new Date()} />
            ) : (
              <Muted style={{ marginBottom: space.md }}>Start a live timer, or save now to log a feed that has just ended.</Muted>
            )}
            <Label>Side</Label>
            <ChipGroup
              color={colors.blue}
              options={[
                { value: 'left', label: '⬅️ Left' },
                { value: 'right', label: 'Right ➡️' },
                { value: 'both', label: '↔️ Both' },
              ]}
              value={side}
              onChange={setSide}
            />
          </>
        ) : (
          <>
            {showBreastMl ? <NumberField label="Expressed breast milk" value={breast} onChangeText={setBreast} suffix={vu} /> : null}
            {showFormulaMl ? (
              <NumberField label={`Formula${plan.formulaName ? ` (${plan.formulaName})` : ''}`} value={formula} onChangeText={setFormula} suffix={vu} />
            ) : null}
            <Muted>Target: {mlTo(plan.volumePerFeedMl, units.volume)} {vu} per feed</Muted>
          </>
        )}
      </Card>
      <Field label="Note" value={note} onChangeText={setNote} placeholder="Optional" multiline />
      {kind === 'latch' && !existing && !end ? (
        <>
          <H2>Breastfeeding now?</H2>
          <Button title="Start timer" icon="▶️" onPress={() => save({ startTimer: true })} />
          <Button title="Save as finished" variant="soft" onPress={() => save()} />
        </>
      ) : (
        <Button title="Save feed" icon="💾" onPress={() => save()} />
      )}
      {existing ? <Button title="Delete" variant="ghost" icon="🗑️" onPress={del} /> : null}
    </Screen>
  );
}
