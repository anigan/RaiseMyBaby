import { format, isToday, isYesterday, startOfDay } from 'date-fns';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { BabySwitcher } from '@/components/BabySwitcher';
import { Card, ChipGroup, EmptyState, H1, H2, Muted, Row, Screen, tap } from '@/components/ui';
import { feedVolumeMl, formatDuration } from '@/lib/feeding';
import { poopColor } from '@/lib/poop';
import { formatVolume } from '@/lib/units';
import { photoUri } from '@/services/photos';
import { useActiveBaby, useStore, useUnits } from '@/store';
import { colors, fonts, radius, space } from '@/theme';

type Filter = 'all' | 'feeds' | 'diapers' | 'pumps';
interface Entry {
  key: string;
  at: Date;
  emoji: string;
  title: string;
  sub?: string;
  photo?: string;
  dot?: string;
  onPress: () => void;
}

const DAYS_SHOWN = 14;

export default function HistoryTab() {
  const baby = useActiveBaby();
  const units = useUnits();
  const feeds = useStore((s) => s.feeds);
  const diapers = useStore((s) => s.diapers);
  const pumps = useStore((s) => s.pumps);
  const [filter, setFilter] = useState<Filter>('all');

  const days = useMemo(() => {
    if (!baby) return [];
    const since = startOfDay(Date.now() - (DAYS_SHOWN - 1) * 86_400_000).getTime();
    const entries: Entry[] = [];
    const totals = new Map<number, { ml: number; feeds: number; wet: number; poop: number }>();
    const dayKey = (d: Date) => startOfDay(d).getTime();
    const bump = (d: Date, patch: Partial<{ ml: number; feeds: number; wet: number; poop: number }>) => {
      const k = dayKey(d);
      const t = totals.get(k) ?? { ml: 0, feeds: 0, wet: 0, poop: 0 };
      totals.set(k, {
        ml: t.ml + (patch.ml ?? 0),
        feeds: t.feeds + (patch.feeds ?? 0),
        wet: t.wet + (patch.wet ?? 0),
        poop: t.poop + (patch.poop ?? 0),
      });
    };

    for (const f of feeds) {
      if (f.babyId !== baby.id) continue;
      const at = new Date(f.start);
      if (at.getTime() < since) continue;
      const ml = feedVolumeMl(f);
      bump(at, { ml, feeds: 1 });
      if (filter !== 'all' && filter !== 'feeds') continue;
      const parts: string[] = [];
      if (f.kind === 'latch') {
        parts.push(f.end ? formatDuration(new Date(f.end).getTime() - at.getTime()) : 'in progress');
        if (f.side) parts.push(f.side);
        if (f.latchTransferMl) parts.push(`~${formatVolume(f.latchTransferMl, units)} ${f.latchTransferMethod === 'weighed' ? 'weighed' : 'est.'}`);
        if (f.formulaMl) parts.push(`+${formatVolume(f.formulaMl, units)} formula`);
      } else {
        if (f.breastMilkMl) parts.push(`${formatVolume(f.breastMilkMl, units)} breast milk`);
        if (f.formulaMl) parts.push(`${formatVolume(f.formulaMl, units)} formula`);
      }
      entries.push({
        key: `f${f.id}`,
        at,
        emoji: f.kind === 'latch' ? '🤱' : '🍼',
        title: f.kind === 'latch' ? 'Breastfeed' : `Bottle · ${formatVolume(ml, units)}`,
        sub: [parts.join(' · '), f.note].filter(Boolean).join(' — '),
        onPress: () => router.push({ pathname: '/feed', params: { id: f.id } }),
      });
    }
    for (const d of diapers) {
      if (d.babyId !== baby.id) continue;
      const at = new Date(d.time);
      if (at.getTime() < since) continue;
      bump(at, { wet: d.wet ? 1 : 0, poop: d.poop ? 1 : 0 });
      if (filter !== 'all' && filter !== 'diapers') continue;
      entries.push({
        key: `d${d.id}`,
        at,
        emoji: d.poop ? '💩' : '💧',
        title: d.wet && d.poop ? 'Wet + poop' : d.poop ? 'Poop' : 'Wet',
        sub: [d.poopColor ? poopColor(d.poopColor)?.label : undefined, d.poopTexture, d.note].filter(Boolean).join(' · '),
        dot: d.poopColor ? poopColor(d.poopColor)?.swatch : undefined,
        photo: d.photoUri,
        onPress: () => router.push({ pathname: '/diaper', params: { id: d.id } }),
      });
    }
    for (const p of pumps) {
      if (p.babyId !== baby.id || (filter !== 'all' && filter !== 'pumps')) continue;
      const at = new Date(p.time);
      if (at.getTime() < since) continue;
      const total = (p.leftMl ?? 0) + (p.rightMl ?? 0);
      entries.push({
        key: `p${p.id}`,
        at,
        emoji: '🧴',
        title: `Pumped · ${formatVolume(total, units)}`,
        sub: [p.durationMin ? `${p.durationMin} min` : '', p.note].filter(Boolean).join(' · '),
        onPress: () => router.push({ pathname: '/pump', params: { id: p.id } }),
      });
    }

    entries.sort((a, b) => b.at.getTime() - a.at.getTime());
    const groups = new Map<number, Entry[]>();
    for (const e of entries) {
      const k = dayKey(e.at);
      groups.set(k, [...(groups.get(k) ?? []), e]);
    }
    const keys = [...new Set([...groups.keys(), ...totals.keys()])].sort((a, b) => b - a);
    return keys.map((k) => ({ day: new Date(k), entries: groups.get(k) ?? [], totals: totals.get(k) }));
  }, [baby, feeds, diapers, pumps, filter, units]);

  if (!baby) return <Screen><EmptyState emoji="📖" text="Add a baby first." /></Screen>;

  const dayLabel = (d: Date) => (isToday(d) ? 'Today' : isYesterday(d) ? 'Yesterday' : format(d, 'EEE d MMM'));
  const hasEntries = days.some((d) => d.entries.length);

  return (
    <Screen>
      <BabySwitcher />
      <H1>📖 History</H1>
      <ChipGroup
        options={[
          { value: 'all', label: 'All' },
          { value: 'feeds', label: '🍼 Feeds' },
          { value: 'diapers', label: '🧷 Diapers' },
          { value: 'pumps', label: '🧴 Pumping' },
        ]}
        value={filter}
        onChange={setFilter}
      />
      {!hasEntries ? <EmptyState emoji="🌱" text={`Nothing logged in the last ${DAYS_SHOWN} days.`} /> : null}
      {days.map(({ day, entries, totals }) =>
        entries.length ? (
          <Card key={day.getTime()}>
            <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <H2>{dayLabel(day)}</H2>
              {totals ? (
                <Muted style={{ textAlign: 'right' }}>
                  🍼 {totals.feeds} · {formatVolume(totals.ml, units)}
                  {'\n'}💧 {totals.wet} · 💩 {totals.poop}
                </Muted>
              ) : null}
            </Row>
            {entries.map((e) => (
              <Pressable
                key={e.key}
                onPress={() => { tap(); e.onPress(); }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm, borderTopWidth: 1, borderTopColor: colors.border }}
              >
                <Text style={{ fontFamily: fonts.bodyBold, color: colors.muted, width: 62 }}>{format(e.at, 'h:mm a')}</Text>
                <Text style={{ fontSize: 22 }}>{e.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Row gap={6}>
                    {e.dot ? <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: e.dot, borderWidth: 1, borderColor: colors.border }} /> : null}
                    <Text style={{ fontFamily: fonts.bodyBold, color: colors.text }}>{e.title}</Text>
                  </Row>
                  {e.sub ? <Muted>{e.sub}</Muted> : null}
                </View>
                {e.photo ? (
                  <Image source={{ uri: photoUri(e.photo) }} style={{ width: 40, height: 40, borderRadius: radius.sm }} contentFit="cover" />
                ) : null}
              </Pressable>
            ))}
          </Card>
        ) : null,
      )}
      <Muted style={{ textAlign: 'center' }}>Showing the last {DAYS_SHOWN} days. Tap any entry to edit.</Muted>
    </Screen>
  );
}
