import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, ChipGroup, H2, Muted, NumberField, P, Row, Screen } from '@/components/ui';
import { correctedAgeDays, describeAge, isPreterm } from '@/lib/age';
import { isPlanReviewDue, planReviewDue, suggestPlan, withPlan } from '@/lib/feedingGuide';
import { latestWeight } from '@/lib/growth';
import type { FeedingPlan, IntervalFrom } from '@/lib/types';
import { formatVolume, mlTo, parseNum, toMl, volumeLabel } from '@/lib/units';
import { normalisePlan, validatePlan } from '@/lib/validate';
import { rescheduleFeed, schedulePlanReview } from '@/services/reminders';
import { useStore } from '@/store';
import { colors, space } from '@/theme';

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
const round1 = (n: number) => Math.round(n * 10) / 10;

export default function PlanScreen() {
  const { babyId } = useLocalSearchParams<{ babyId?: string }>();
  const baby = useStore((s) => s.babies.find((b) => b.id === (babyId ?? s.settings.activeBabyId)) ?? s.babies[0]);
  const units = useStore((s) => s.settings.units);
  const weightKg = useStore((s) => (baby ? latestWeight(s.growth, baby.id) : undefined));
  const upsert = useStore((s) => s.upsert);
  const [volume, setVolume] = useState(() => (baby ? String(round1(mlTo(baby.feeding.volumePerFeedMl, units.volume))) : ''));
  const [interval, setIntervalH] = useState(() => (baby ? String(baby.feeding.intervalHours) : ''));
  const [from, setFrom] = useState<IntervalFrom>(baby?.feeding.intervalFrom ?? 'start');
  const [errors, setErrors] = useState<string[]>([]);

  if (!baby) return null;
  const now = new Date();
  const s = suggestPlan(baby, now, weightKg);
  const due = planReviewDue(baby);
  const reviewDue = isPlanReviewDue(baby, now);
  const history = [...(baby.planHistory ?? [])].reverse();

  const commit = async (feeding: FeedingPlan) => {
    const errs = validatePlan(feeding);
    setErrors(errs);
    if (errs.length) return;
    upsert('babies', withPlan(baby, { ...baby, feeding: normalisePlan(feeding) }));
    await rescheduleFeed(baby.id);
    await schedulePlanReview(baby.id);
    router.back();
  };

  const saveEdits = () => {
    const v = parseNum(volume);
    commit({
      ...baby.feeding,
      volumePerFeedMl: v == null ? NaN : Math.round(toMl(v, units.volume)),
      intervalHours: parseNum(interval) ?? NaN,
      intervalFrom: from,
    });
  };

  return (
    <Screen edges={['bottom']}>
      <Stack.Screen options={{ title: `${baby.name}'s feeding plan` }} />
      {reviewDue ? (
        <Card color={colors.lemonSoft}>
          <H2>📈 Time for a check-in</H2>
          <P>{baby.name} is growing! Check the amount and timing still feel right, then save or keep the plan.</P>
        </Card>
      ) : null}

      <Card color={colors.blueSoft}>
        <H2>🍼 Current plan</H2>
        <P>
          {formatVolume(baby.feeding.volumePerFeedMl, units)} every {baby.feeding.intervalHours} h (from the{' '}
          {baby.feeding.intervalFrom} of a feed)
        </P>
        {baby.feeding.formulaName ? <Muted>Formula: {baby.feeding.formulaName}</Muted> : null}
        <Muted>
          Age {describeAge(Math.max(0, correctedAgeDays(baby, now)))}
          {isPreterm(baby) ? ' (corrected)' : ''}
          {due ? ` · next check-in ${fmtDate(due.toISOString())}` : ' · check-ins off'}
        </Muted>
      </Card>

      <Card color={colors.mintSoft}>
        <H2>📖 Typical for {s.band.label.toLowerCase()}</H2>
        <P>
          {formatVolume(s.band.minMl, units)}–{formatVolume(s.band.maxMl, units)} every {s.band.minHours}–{s.band.maxHours} h
        </P>
        <Muted>
          Suggested: {formatVolume(s.volumePerFeedMl, units)} every {s.intervalHours} h
          {s.basis === 'weight' ? ' (based on latest weight)' : ''}. Breastfed babies feed on cue — follow your care team.
        </Muted>
        <Button
          variant="soft"
          title="Apply suggestion"
          icon="✨"
          style={{ marginTop: space.sm }}
          onPress={() => commit({ ...baby.feeding, volumePerFeedMl: s.volumePerFeedMl, intervalHours: s.intervalHours })}
        />
      </Card>

      <Card>
        <H2>✏️ Adjust</H2>
        <Row>
          <NumberField style={{ flex: 1 }} label="Volume" value={volume} onChangeText={setVolume} suffix={volumeLabel(units)} />
          <NumberField style={{ flex: 1 }} label="Every" value={interval} onChangeText={setIntervalH} suffix="hours" />
        </Row>
        <ChipGroup
          color={colors.blue}
          options={[
            { value: 'start', label: '▶️ From start' },
            { value: 'end', label: '⏹️ From end' },
          ]}
          value={from}
          onChange={setFrom}
        />
        {errors.map((e) => (
          <P key={e} style={{ color: colors.danger }}>⚠️ {e}</P>
        ))}
        <View style={{ gap: space.sm, marginTop: space.md }}>
          <Button title="Save new plan" onPress={saveEdits} />
          <Button title="Looks good — keep it" variant="ghost" onPress={() => commit(baby.feeding)} />
          <Button title="All feeding & reminder settings" variant="ghost" icon="⚙️" onPress={() => router.push(`/baby/${baby.id}`)} />
        </View>
      </Card>

      {history.length ? (
        <Card>
          <H2>🗓️ Plan history</H2>
          {history.map((h, i) => (
            <View key={h.date + i} style={{ paddingVertical: space.sm, borderTopWidth: i ? 1 : 0, borderTopColor: colors.border }}>
              <P>
                {formatVolume(h.volumePerFeedMl, units)} every {h.intervalHours} h · from {h.intervalFrom}
              </P>
              <Muted>
                {i === 0 ? 'Current · ' : ''}since {fmtDate(h.date)}
                {h.formulaName ? ` · ${h.formulaName}` : ''}
              </Muted>
            </View>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}
