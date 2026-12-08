import { format } from 'date-fns';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BabySwitcher } from '@/components/BabySwitcher';
import { GrowthChart, type ChartPoint } from '@/components/GrowthChart';
import { Milestones } from '@/components/Milestones';
import { Button, Card, ChipGroup, EmptyState, H1, H2, Muted, Row, Screen, tap } from '@/components/ui';
import { actualAgeDays, correctedAgeDays, daysToMonths, isPreterm, parseLocalDate } from '@/lib/age';
import { describePercentile, MAX_MONTHS, percentileFor, type Metric } from '@/lib/growth';
import type { Baby } from '@/lib/types';
import { cmTo, formatLength, formatWeight, kgTo } from '@/lib/units';
import { useActiveBaby, useStore, useUnits } from '@/store';
import { colors, fonts, space } from '@/theme';

type Basis = 'actual' | 'corrected';

const METRICS: { value: Metric; label: string }[] = [
  { value: 'weight', label: '⚖️ Weight' },
  { value: 'length', label: '📏 Length' },
  { value: 'head', label: '🧠 Head' },
];

function ageMonths(baby: Baby, date: string, basis: Basis) {
  const at = parseLocalDate(date);
  return daysToMonths(basis === 'corrected' ? correctedAgeDays(baby, at) : actualAgeDays(baby.birthDate, at));
}

export default function GrowthTab() {
  const baby = useActiveBaby();
  const units = useUnits();
  const all = useStore((s) => s.growth);
  const [metric, setMetric] = useState<Metric>('weight');
  const preterm = !!baby && isPreterm(baby);
  const [basis, setBasis] = useState<Basis>(preterm ? 'corrected' : 'actual');
  const [view, setView] = useState<'chart' | 'milestones'>('chart');

  if (!baby) return <Screen><EmptyState emoji="📈" text="Add a baby first." /></Screen>;

  const entries = all.filter((g) => g.babyId === baby.id).sort((a, b) => b.date.localeCompare(a.date));
  const valueOf = (kg?: number, len?: number, head?: number) => (metric === 'weight' ? kg : metric === 'length' ? len : head);
  const convert = (v: number) => (metric === 'weight' ? kgTo(v, units.weight) : cmTo(v, units.length));
  const unit = metric === 'weight' ? units.weight : units.length;

  const points: ChartPoint[] = [];
  const birthVal = valueOf(baby.birthWeightKg, baby.birthLengthCm, baby.birthHeadCm);
  if (birthVal != null) points.push({ months: ageMonths(baby, baby.birthDate, basis), value: convert(birthVal) });
  for (const g of entries) {
    const v = valueOf(g.weightKg, g.lengthCm, g.headCm);
    if (v != null) points.push({ months: ageMonths(baby, g.date, basis), value: convert(v) });
  }
  const nowMonths = ageMonths(baby, format(new Date(), 'yyyy-MM-dd'), basis);
  const maxMonths = Math.min(MAX_MONTHS, nowMonths <= 2.5 ? 3 : nowMonths <= 5 ? 6 : nowMonths <= 11 ? 12 : nowMonths <= 23 ? 24 : nowMonths <= 35 ? 36 : 60);

  const latest = entries.find((g) => valueOf(g.weightKg, g.lengthCm, g.headCm) != null);
  const latestVal = latest ? valueOf(latest.weightKg, latest.lengthCm, latest.headCm) : undefined;
  const latestPct =
    latest && latestVal != null ? percentileFor(baby.sex, metric, ageMonths(baby, latest.date, basis), latestVal) : undefined;

  return (
    <Screen>
      <BabySwitcher />
      <H1>📈 Growth</H1>
      <ChipGroup
        color={colors.primary}
        options={[
          { value: 'chart', label: '📈 Chart' },
          { value: 'milestones', label: '🌱 Milestones' },
        ]}
        value={view}
        onChange={setView}
      />
      {view === 'milestones' ? <Milestones baby={baby} /> : (
      <>
      <ChipGroup options={METRICS} value={metric} onChange={setMetric} color={colors.mint} />
      <ChipGroup
        color={colors.lilac}
        options={[
          { value: 'actual', label: '🎂 Actual age' },
          { value: 'corrected', label: '🍼 Corrected age' },
        ]}
        value={basis}
        onChange={setBasis}
      />
      {basis === 'corrected' && !preterm ? (
        <Muted>{baby.name} was born at term, so corrected and actual age are the same.</Muted>
      ) : null}

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <H2>{METRICS.find((m) => m.value === metric)!.label.slice(2).trim()} ({unit})</H2>
          <Muted>WHO {baby.sex === 'girl' ? 'girls' : 'boys'} 0–{maxMonths} mo</Muted>
        </Row>
        <GrowthChart sex={baby.sex} metric={metric} maxMonths={maxMonths} points={points} convert={convert} accent={baby.color} />
        <Muted style={{ textAlign: 'center' }}>Age in months ({basis}) · shaded = 3rd–97th percentile{maxMonths > 24 ? ' · height (standing) from 24 mo' : ''}</Muted>
        {latest && latestVal != null ? (
          <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, marginTop: space.sm, textAlign: 'center' }}>
            Latest: {metric === 'weight' ? formatWeight(latestVal, units) : formatLength(latestVal, units)} · {describePercentile(latestPct)}
          </Text>
        ) : null}
      </Card>

      <Button title="Add measurement" icon="➕" onPress={() => router.push('/growth-entry')} />

      {entries.length ? (
        <Card>
          <H2>📋 Measurements</H2>
          {entries.map((g) => (
            <Pressable
              key={g.id}
              onPress={() => { tap(); router.push({ pathname: '/growth-entry', params: { id: g.id } }); }}
              style={{ paddingVertical: space.sm, borderTopWidth: 1, borderTopColor: colors.border }}
            >
              <Text style={{ fontFamily: fonts.bodyBold, color: colors.text }}>{format(parseLocalDate(g.date), 'd MMM yyyy')}</Text>
              <View style={{ flexDirection: 'row', gap: space.md }}>
                {g.weightKg != null ? <Muted>⚖️ {formatWeight(g.weightKg, units)}</Muted> : null}
                {g.lengthCm != null ? <Muted>📏 {formatLength(g.lengthCm, units)}</Muted> : null}
                {g.headCm != null ? <Muted>🧠 {formatLength(g.headCm, units)}</Muted> : null}
              </View>
            </Pressable>
          ))}
        </Card>
      ) : (
        <EmptyState emoji="📏" text="Add weight, length and head size from check-ups to see the curve." />
      )}
      <Muted>
        Percentiles use the WHO Child Growth Standards. For babies born before 37 weeks, corrected age is usually used
        until age 2. Your health visitor or doctor can interpret the chart for {baby.name}.
      </Muted>
      </>
      )}
    </Screen>
  );
}
