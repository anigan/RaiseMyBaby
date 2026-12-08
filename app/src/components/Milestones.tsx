import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Card, Chip, H2, Muted, P, tap } from '@/components/ui';
import { DOMAIN_LABELS, MILESTONE_SOURCE, MILESTONE_STAGES } from '@/data/milestones';
import { toLocalDateString } from '@/lib/age';
import { currentStageIndex, milestoneAge, stageProgress, toggleMilestone } from '@/lib/milestones';
import type { Baby } from '@/lib/types';
import { useStore } from '@/store';
import { colors, fonts, radius, space } from '@/theme';

export function Milestones({ baby }: { baby: Baby }) {
  const upsert = useStore((s) => s.upsert);
  const age = milestoneAge(baby);
  const current = currentStageIndex(MILESTONE_STAGES, age.months);
  const [sel, setSel] = useState(current);
  const stage = MILESTONE_STAGES[Math.min(sel, MILESTONE_STAGES.length - 1)];
  const achieved = baby.milestonesAchieved;
  const { done, total } = stageProgress(stage, achieved);

  const toggle = (key: string) => {
    tap();
    upsert('babies', { ...baby, milestonesAchieved: toggleMilestone(achieved, key, toLocalDateString(new Date())) });
  };

  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm, paddingVertical: space.xs }}>
        {MILESTONE_STAGES.map((s, i) => {
          const p = stageProgress(s, achieved);
          const complete = p.done === p.total && p.total > 0;
          return (
            <Chip
              key={s.key}
              label={`${complete ? '⭐ ' : i === current ? '📍 ' : ''}${s.label}`}
              selected={i === sel}
              onPress={() => setSel(i)}
              color={colors.mint}
            />
          );
        })}
      </ScrollView>
      {age.corrected ? (
        <Muted>Using {baby.name}&apos;s corrected age (born early) — that&apos;s normal until age 2.</Muted>
      ) : null}

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <H2>🌱 By {stage.label}</H2>
          <Muted>{done}/{total}</Muted>
        </View>
        <View style={{ height: 8, backgroundColor: colors.mintSoft, borderRadius: radius.pill, overflow: 'hidden', marginBottom: space.sm }}>
          <View style={{ width: `${total ? (done / total) * 100 : 0}%`, height: '100%', backgroundColor: colors.mint }} />
        </View>
        {(Object.keys(DOMAIN_LABELS) as (keyof typeof DOMAIN_LABELS)[]).map((domain) => {
          const items = stage.milestones.filter((m) => m.domain === domain);
          if (!items.length) return null;
          return (
            <View key={domain} style={{ marginTop: space.sm }}>
              <Text style={{ fontFamily: fonts.bodyBold, color: colors.muted, marginBottom: space.xs }}>
                {DOMAIN_LABELS[domain].emoji} {DOMAIN_LABELS[domain].label}
              </Text>
              {items.map((m) => {
                const on = !!achieved?.[m.key];
                return (
                  <Pressable
                    key={m.key}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: on }}
                    onPress={() => toggle(m.key)}
                    style={{ flexDirection: 'row', gap: space.sm, paddingVertical: 6, alignItems: 'flex-start' }}
                  >
                    <Text style={{ fontSize: 20 }}>{on ? '✅' : '⬜'}</Text>
                    <Text style={{ flex: 1, fontFamily: fonts.body, fontSize: 15, color: colors.text }}>{m.text}</Text>
                  </Pressable>
                );
              })}
            </View>
          );
        })}
      </Card>

      {stage.tips.length ? (
        <Card color={colors.blueSoft}>
          <H2>💡 Ideas to help {baby.name} grow</H2>
          {stage.tips.map((t) => <P key={t}>• {t}</P>)}
        </Card>
      ) : null}
      {stage.actEarly.length ? (
        <Card color={colors.peachSoft}>
          <H2>🤝 Talk to your doctor if…</H2>
          {stage.actEarly.map((t) => <P key={t}>• {t}</P>)}
          <Muted style={{ marginTop: space.sm }}>
            Every child grows at their own pace. If you are worried, don&apos;t wait — ask early. You know your child best.
          </Muted>
        </Card>
      ) : null}
      <Muted>Checklists: {MILESTONE_SOURCE}.</Muted>
    </>
  );
}
