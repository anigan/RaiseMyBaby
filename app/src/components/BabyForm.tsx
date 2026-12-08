import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { gestationTotalDays, isPreterm, parseLocalDate, toLocalDateString } from '@/lib/age';
import { DEFAULT_REVIEW_WEEKS, suggestPlan } from '@/lib/feedingGuide';
import type { Baby, FeedingPlan, Units } from '@/lib/types';
import { cmTo, formatVolume, kgTo, mlTo, parseNum, toCm, toKg, toMl, volumeLabel } from '@/lib/units';
import { DEFAULT_PLAN, normalisePlan, validateBaby } from '@/lib/validate';
import { newId } from '@/store';
import { babyAvatars, babyColors, colors, space } from '@/theme';
import { DateTimeField } from './DateTimeField';
import { FormulaPicker } from './FormulaPicker';
import { Button, Card, ChipGroup, Field, H2, Label, Muted, NumberField, P, Row, ToggleRow, tap } from './ui';

const str = (n: number | undefined) => (n == null ? '' : String(n));

export function newBabyDraft(index: number): Baby {
  return {
    id: newId(),
    name: '',
    sex: 'girl',
    birthDate: toLocalDateString(new Date()),
    gestationWeeks: 40,
    gestationDays: 0,
    avatar: babyAvatars[index % babyAvatars.length],
    color: babyColors[index % babyColors.length],
    feeding: { ...DEFAULT_PLAN },
    createdAt: new Date().toISOString(),
  };
}

export function BabyForm({
  initial,
  units,
  submitLabel,
  onSubmit,
  latestWeightKg,
}: {
  initial: Baby;
  units: Units;
  submitLabel: string;
  onSubmit: (b: Baby) => void;
  latestWeightKg?: number;
}) {
  const [b, setB] = useState<Baby>(initial);
  const [plan, setPlan] = useState<FeedingPlan>(initial.feeding);
  const [errors, setErrors] = useState<string[]>([]);
  const [txt, setTxt] = useState({
    gw: str(initial.gestationWeeks),
    gd: str(initial.gestationDays),
    weight: str(initial.birthWeightKg != null ? kgTo(initial.birthWeightKg, units.weight) : undefined),
    length: str(initial.birthLengthCm != null ? cmTo(initial.birthLengthCm, units.length) : undefined),
    head: str(initial.birthHeadCm != null ? cmTo(initial.birthHeadCm, units.length) : undefined),
    volume: str(mlTo(initial.feeding.volumePerFeedMl, units.volume)),
    interval: str(initial.feeding.intervalHours),
    lead: str(initial.feeding.reminderLeadMin),
    pumpInterval: str(initial.feeding.pumpIntervalHours),
    rate: str(initial.feeding.latchRateMlPerMin),
  });
  const set = (k: keyof typeof txt) => (v: string) => setTxt((t) => ({ ...t, [k]: v }));
  const p = <K extends keyof FeedingPlan>(k: K, v: FeedingPlan[K]) => setPlan((x) => ({ ...x, [k]: v }));

  const hasBreast = plan.milkType !== 'formula';
  const method = plan.breastMethod ?? 'latching';
  const preview = { gestationWeeks: parseNum(txt.gw) ?? 0, gestationDays: parseNum(txt.gd) ?? 0 };
  const suggestion = suggestPlan(
    { birthDate: b.birthDate, ...preview },
    new Date(),
    latestWeightKg ?? (parseNum(txt.weight) != null ? toKg(parseNum(txt.weight)!, units.weight) : undefined),
  );

  const submit = () => {
    const w = parseNum(txt.weight);
    const l = parseNum(txt.length);
    const h = parseNum(txt.head);
    const vol = parseNum(txt.volume);
    const feeding = normalisePlan({
      ...plan,
      volumePerFeedMl: vol == null ? NaN : Math.round(toMl(vol, units.volume)),
      intervalHours: parseNum(txt.interval) ?? NaN,
      reminderLeadMin: parseNum(txt.lead) ?? 0,
      pumpIntervalHours: parseNum(txt.pumpInterval) ?? DEFAULT_PLAN.pumpIntervalHours,
      latchRateMlPerMin: parseNum(txt.rate) ?? DEFAULT_PLAN.latchRateMlPerMin,
    });
    const next: Baby = {
      ...b,
      name: b.name.trim(),
      gestationWeeks: parseNum(txt.gw) ?? NaN,
      gestationDays: parseNum(txt.gd) ?? 0,
      birthWeightKg: w == null ? undefined : toKg(w, units.weight),
      birthLengthCm: l == null ? undefined : toCm(l, units.length),
      birthHeadCm: h == null ? undefined : toCm(h, units.length),
      feeding,
    };
    const errs = validateBaby(next, toLocalDateString(new Date()));
    setErrors(errs);
    if (!errs.length) onSubmit(next);
  };

  return (
    <View style={{ gap: space.md }}>
      <Card>
        <H2>👶 About baby</H2>
        <Field label="Name" value={b.name} onChangeText={(name) => setB({ ...b, name })} placeholder="e.g. Mia" />
        <Label>Sex (for growth charts)</Label>
        <ChipGroup
          options={[{ value: 'girl', label: '👧 Girl' }, { value: 'boy', label: '👦 Boy' }]}
          value={b.sex}
          onChange={(sex) => setB({ ...b, sex })}
        />
        <DateTimeField
          label="Birth date"
          mode="date"
          value={parseLocalDate(b.birthDate)}
          max={new Date()}
          onChange={(d) => setB({ ...b, birthDate: toLocalDateString(d) })}
        />
        <Label>Gestational age at birth</Label>
        <Row>
          <NumberField style={{ flex: 1 }} value={txt.gw} onChangeText={set('gw')} suffix="weeks" />
          <NumberField style={{ flex: 1 }} value={txt.gd} onChangeText={set('gd')} suffix="days" />
        </Row>
        <Muted>
          {isPreterm(preview)
            ? `🌱 Born early (${Math.floor(gestationTotalDays(preview) / 7)}w${gestationTotalDays(preview) % 7}d) — we'll show corrected age too.`
            : 'Full term is 37 weeks or more.'}
        </Muted>
        <Label>Avatar</Label>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.md }}>
          {babyAvatars.map((a) => (
            <Pressable
              key={a}
              accessibilityLabel={`Avatar ${a}`}
              onPress={() => { tap(); setB({ ...b, avatar: a }); }}
              style={{
                width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center',
                backgroundColor: b.avatar === a ? b.color + '66' : colors.white,
                borderWidth: 2, borderColor: b.avatar === a ? b.color : colors.border,
              }}
            >
              <Text style={{ fontSize: 24 }}>{a}</Text>
            </Pressable>
          ))}
        </View>
        <Row style={{ marginBottom: space.sm }}>
          {babyColors.map((c) => (
            <Pressable
              key={c}
              accessibilityLabel={`Colour ${c}`}
              onPress={() => { tap(); setB({ ...b, color: c }); }}
              style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: c, borderWidth: b.color === c ? 3 : 0, borderColor: colors.text }}
            />
          ))}
        </Row>
      </Card>

      <Card>
        <H2>📏 Birth measurements (optional)</H2>
        <NumberField label="Weight" value={txt.weight} onChangeText={set('weight')} suffix={units.weight} />
        <NumberField label="Length" value={txt.length} onChangeText={set('length')} suffix={units.length} />
        <NumberField label="Head circumference" value={txt.head} onChangeText={set('head')} suffix={units.length} />
      </Card>

      <Card color={colors.blueSoft}>
        <H2>🍼 Feeding</H2>
        <Label>Milk</Label>
        <ChipGroup
          color={colors.blue}
          options={[
            { value: 'breast', label: '🤱 Breast milk' },
            { value: 'formula', label: '🍼 Formula' },
            { value: 'both', label: '💞 Both' },
          ]}
          value={plan.milkType}
          onChange={(v) => p('milkType', v)}
        />
        {plan.milkType !== 'breast' ? (
          <FormulaPicker value={plan.formulaName ?? ''} onChange={(v) => p('formulaName', v)} />
        ) : null}
        {hasBreast ? (
          <>
            <Label>Mum is…</Label>
            <ChipGroup
              color={colors.blue}
              options={[
                { value: 'latching', label: 'Latching' },
                { value: 'pumping', label: 'Pumping' },
                { value: 'both', label: 'Both' },
              ]}
              value={method}
              onChange={(v) => p('breastMethod', v)}
            />
          </>
        ) : null}
        <Card color={colors.white} style={{ marginBottom: space.md }}>
          <Muted>
            📖 Typical at {suggestion.band.label.toLowerCase()}
            {isPreterm(preview) ? ' (corrected age)' : ''}: {formatVolume(suggestion.band.minMl, units)}–
            {formatVolume(suggestion.band.maxMl, units)} every {suggestion.band.minHours}–{suggestion.band.maxHours} h
          </Muted>
          <Button
            variant="ghost"
            title={`Use ${formatVolume(suggestion.volumePerFeedMl, units)} every ${suggestion.intervalHours} h`}
            onPress={() =>
              setTxt((t) => ({
                ...t,
                volume: String(Math.round(mlTo(suggestion.volumePerFeedMl, units.volume) * 10) / 10),
                interval: String(suggestion.intervalHours),
              }))
            }
          />
        </Card>
        <NumberField label="Volume per feed" value={txt.volume} onChangeText={set('volume')} suffix={volumeLabel(units)} />
        <NumberField label="Feed every" value={txt.interval} onChangeText={set('interval')} suffix="hours" />
        <Label>Count the interval from the…</Label>
        <ChipGroup
          color={colors.blue}
          options={[
            { value: 'start', label: '▶️ Start of feed' },
            { value: 'end', label: '⏹️ End of feed' },
          ]}
          value={plan.intervalFrom}
          onChange={(v) => p('intervalFrom', v)}
        />
        <Label>Remind me to review this plan every…</Label>
        <ChipGroup
          color={colors.blue}
          options={[
            { value: 0, label: 'Off' },
            { value: 1, label: '1 wk' },
            { value: 2, label: '2 wks' },
            { value: 3, label: '3 wks' },
            { value: 4, label: '4 wks' },
          ]}
          value={b.planReviewWeeks ?? DEFAULT_REVIEW_WEEKS}
          onChange={(v) => setB({ ...b, planReviewWeeks: v })}
        />
        <Muted>Feeding needs change every few weeks — you can update the plan any time.</Muted>
      </Card>

      <Card color={colors.lilacSoft}>
        <H2>⏰ Reminders</H2>
        <ToggleRow label="Remind me when a feed is due" value={plan.remindersEnabled} onChange={(v) => p('remindersEnabled', v)} />
        {plan.remindersEnabled ? (
          <>
            <NumberField label="Remind me this many minutes early" value={txt.lead} onChangeText={set('lead')} suffix="min" />
            <Label>Style</Label>
            <ChipGroup
              color={colors.lilac}
              options={[
                { value: 'notification', label: '🔔 Notification' },
                { value: 'alarm', label: '⏰ + Clock alarm' },
              ]}
              value={plan.reminderStyle}
              onChange={(v) => p('reminderStyle', v)}
            />
            {plan.reminderStyle === 'alarm' ? <Muted>Each logged feed also adds an alarm to your phone's Clock app.</Muted> : null}
          </>
        ) : null}
        {hasBreast && method !== 'latching' ? (
          <>
            <ToggleRow label="Pumping reminders" value={plan.pumpRemindersEnabled} onChange={(v) => p('pumpRemindersEnabled', v)} />
            {plan.pumpRemindersEnabled ? (
              <NumberField label="Pump every" value={txt.pumpInterval} onChangeText={set('pumpInterval')} suffix="hours" />
            ) : null}
          </>
        ) : null}
        {plan.milkType === 'both' && method !== 'pumping' ? (
          <>
            <ToggleRow
              label="Formula top-up calculator"
              hint="After latching, estimate how much formula to offer."
              value={plan.topUpCalcEnabled}
              onChange={(v) => p('topUpCalcEnabled', v)}
            />
            {plan.topUpCalcEnabled ? (
              <NumberField label="Estimated milk transfer while latching" value={txt.rate} onChangeText={set('rate')} suffix="ml/min" />
            ) : null}
          </>
        ) : null}
      </Card>

      {errors.length ? (
        <Card color={colors.peachSoft}>
          {errors.map((e) => (
            <P key={e}>⚠️ {e}</P>
          ))}
        </Card>
      ) : null}
      <Button title={submitLabel} onPress={submit} />
    </View>
  );
}
