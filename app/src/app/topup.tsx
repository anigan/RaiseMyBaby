import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';
import { Button, Card, ChipGroup, H2, Muted, NumberField, P, Row, Screen } from '@/components/ui';
import { calcTopUp, minutesBetween } from '@/lib/feeding';
import { formatVolume, mlTo, parseNum, toKg, toMl, volumeLabel } from '@/lib/units';
import { rescheduleFeed } from '@/services/reminders';
import { useActiveBaby, useStore, useUnits } from '@/store';
import { colors, fonts, space } from '@/theme';

type Method = 'estimate' | 'weigh';

export default function TopUpScreen() {
  const { feedId } = useLocalSearchParams<{ feedId?: string }>();
  const feed = useStore((s) => (feedId ? s.feeds.find((f) => f.id === feedId) : undefined));
  const active = useActiveBaby();
  const baby = useStore((s) => s.babies.find((b) => b.id === feed?.babyId)) ?? active;
  const units = useUnits();
  const upsert = useStore((s) => s.upsert);
  const plan = baby?.feeding;
  const r1 = (n: number) => String(Math.round(n * 10) / 10);
  const feedMin = feed?.end ? Math.max(0, Math.round(minutesBetween(feed.start, feed.end))) : undefined;
  const [method, setMethod] = useState<Method>('estimate');
  const [target, setTarget] = useState(plan ? r1(mlTo(plan.volumePerFeedMl, units.volume)) : '');
  const [minutes, setMinutes] = useState(feedMin != null ? String(feedMin) : '');
  const [rate, setRate] = useState(plan ? r1(mlTo(plan.latchRateMlPerMin, units.volume)) : '');
  const [before, setBefore] = useState('');
  const [after, setAfter] = useState('');

  if (!baby || !plan) return null;
  const vu = volumeLabel(units);
  const wu = units.weight === 'kg' ? 'g' : 'oz';
  // Test-weighing uses grams (or ounces of body weight); 1 g of breast milk ≈ 1 ml.
  const toG = (t: string) => {
    const n = parseNum(t);
    if (n == null) return undefined;
    return units.weight === 'kg' ? n : toKg(n / 16, 'lb') * 1000;
  };
  const targetMl = toMl(parseNum(target) ?? 0, units.volume);
  const result =
    method === 'weigh'
      ? calcTopUp({ targetMl, weightBeforeG: toG(before), weightAfterG: toG(after) })
      : calcTopUp({ targetMl, latchMinutes: parseNum(minutes), rateMlPerMin: toMl(parseNum(rate) ?? 0, units.volume) });
  const ready = method === 'weigh' ? toG(before) != null && toG(after) != null : parseNum(minutes) != null;

  const save = async () => {
    if (feed) {
      upsert('feeds', {
        ...feed,
        latchTransferMl: result.transferredMl,
        latchTransferMethod: result.method,
        formulaMl: result.topUpMl || undefined,
      });
      await rescheduleFeed(baby.id);
    }
    router.back();
  };

  return (
    <Screen edges={['bottom']}>
      <Muted>How much formula should {baby.name} have after breastfeeding?</Muted>
      <ChipGroup
        color={colors.peach}
        options={[
          { value: 'estimate', label: '⏱️ Estimate from time' },
          { value: 'weigh', label: '⚖️ Weigh baby' },
        ]}
        value={method}
        onChange={setMethod}
      />
      <Card color={colors.peachSoft}>
        <NumberField label="Target for this feed" value={target} onChangeText={setTarget} suffix={vu} />
        {method === 'estimate' ? (
          <Row>
            <NumberField style={{ flex: 1 }} label="Time latched" value={minutes} onChangeText={setMinutes} suffix="min" />
            <NumberField style={{ flex: 1 }} label="Milk per minute" value={rate} onChangeText={setRate} suffix={`${vu}/min`} />
          </Row>
        ) : (
          <Row>
            <NumberField style={{ flex: 1 }} label="Weight before" value={before} onChangeText={setBefore} suffix={wu} />
            <NumberField style={{ flex: 1 }} label="Weight after" value={after} onChangeText={setAfter} suffix={wu} />
          </Row>
        )}
        {method === 'estimate' ? (
          <Muted>Milk per minute varies a lot. Ask your lactation consultant for a figure, or weigh baby before and after for accuracy.</Muted>
        ) : (
          <Muted>Weigh in the same clothes and diaper on a baby scale accurate to 5–10 g.</Muted>
        )}
      </Card>

      {ready ? (
        <Card color={colors.white} style={{ alignItems: 'center' }}>
          <Muted>Estimated breast milk taken: {formatVolume(result.transferredMl, units)}</Muted>
          <H2 style={{ marginTop: space.sm }}>Suggested top-up</H2>
          <Text style={{ fontFamily: fonts.title, fontSize: 44, color: colors.primaryDark }}>
            {result.topUpMl ? formatVolume(result.topUpMl, units) : 'None 🎉'}
          </Text>
          {plan.formulaName ? <P>of {plan.formulaName}</P> : null}
        </Card>
      ) : null}
      <Muted style={{ marginBottom: space.md }}>
        ℹ️ This is a guide only. Follow your baby&apos;s hunger cues and your midwife, doctor or lactation consultant&apos;s advice.
      </Muted>
      {feed ? <Button title="Save to this feed" icon="💾" disabled={!ready} onPress={save} /> : null}
      <Button title={feed ? 'Skip' : 'Done'} variant="ghost" onPress={() => router.back()} />
    </Screen>
  );
}
