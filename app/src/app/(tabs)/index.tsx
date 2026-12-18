import { format, isSameDay } from 'date-fns';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Text, View } from 'react-native';
import { BabySwitcher } from '@/components/BabySwitcher';
import { SyncBadge } from '@/components/SyncBadge';
import { useNow } from '@/components/useNow';
import { BabyAvatar, Button, Card, EmptyState, H1, H2, Muted, P, Row, Screen, Tile } from '@/components/ui';
import { actualAgeDays, correctedAgeDays, describeAge, isPreterm } from '@/lib/age';
import { feedVolumeMl, formatDuration, latestFeed, nextFeedDue } from '@/lib/feeding';
import { isPlanReviewDue } from '@/lib/feedingGuide';
import { latestPump, nextPumpDue } from '@/lib/reminders';
import { formatVolume } from '@/lib/units';
import { rescheduleFeed } from '@/services/reminders';
import { useActiveBaby, useStore, useUnits } from '@/store';
import { colors, fonts, space } from '@/theme';

export default function Home() {
  const baby = useActiveBaby();
  const units = useUnits();
  const feeds = useStore((s) => s.feeds);
  const pumps = useStore((s) => s.pumps);
  const diapers = useStore((s) => s.diapers);
  const upsert = useStore((s) => s.upsert);
  const now = useNow(15_000);

  const stats = useMemo(() => {
    if (!baby) return undefined;
    const todayFeeds = feeds.filter((f) => f.babyId === baby.id && isSameDay(new Date(f.start), now));
    const todayDiapers = diapers.filter((d) => d.babyId === baby.id && isSameDay(new Date(d.time), now));
    return {
      feeds: todayFeeds.length,
      volume: todayFeeds.reduce((a, f) => a + feedVolumeMl(f), 0),
      wet: todayDiapers.filter((d) => d.wet).length,
      poop: todayDiapers.filter((d) => d.poop).length,
    };
  }, [baby, feeds, diapers, now]);

  if (!baby || !stats) {
    return (
      <Screen>
        <EmptyState emoji="👶" text="Add a baby to get started." />
        <Button title="Add a baby" onPress={() => router.push('/baby/new')} />
      </Screen>
    );
  }

  const plan = baby.feeding;
  const last = latestFeed(feeds, baby.id);
  const running = last && !last.end && last.kind === 'latch' ? last : undefined;
  const due = running && plan.intervalFrom === 'end' ? undefined : nextFeedDue(last, plan);
  const diff = due ? due.getTime() - now.getTime() : 0;
  const overdue = !!due && diff < 0;
  const showPump = plan.milkType !== 'formula' && plan.breastMethod !== 'latching';
  const pumpDue = showPump ? nextPumpDue(latestPump(pumps, baby.id), plan) : undefined;
  const actual = actualAgeDays(baby.birthDate, now);

  const stopLatch = async () => {
    if (!running) return;
    upsert('feeds', { ...running, end: new Date().toISOString() });
    await rescheduleFeed(baby.id, { setClockAlarm: true });
    if (plan.topUpCalcEnabled) router.push({ pathname: '/topup', params: { feedId: running.id } });
  };

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between' }}>
        <Muted style={{ fontFamily: fonts.bodyBold }}>{greeting(now)} 👋</Muted>
        <SyncBadge />
      </Row>
      <BabySwitcher />
      <Row>
        <BabyAvatar baby={baby} size={60} />
        <View style={{ flex: 1 }}>
          <H1>{baby.name}</H1>
          <Muted>
            {describeAge(actual)} old
            {isPreterm(baby) ? ` · corrected ${describeAge(correctedAgeDays(baby, now))}` : ''}
          </Muted>
        </View>
      </Row>

      {isPlanReviewDue(baby, now) ? (
        <Card color={colors.lemonSoft} onPress={() => router.push({ pathname: '/plan', params: { babyId: baby.id } })}>
          <H2>📈 Time to review the feeding plan</H2>
          <Muted>{baby.name} is growing — tap to check amounts and timing.</Muted>
        </Card>
      ) : null}

      <Card color={overdue ? colors.peachSoft : colors.blueSoft}>
        {running ? (
          <>
            <H2>🤱 Latching in progress</H2>
            <Text style={{ fontFamily: fonts.title, fontSize: 40, color: colors.text }}>
              {formatDuration(now.getTime() - new Date(running.start).getTime())}
            </Text>
            <Muted>Started {format(new Date(running.start), 'h:mm a')}{running.side ? ` · ${running.side}` : ''}</Muted>
            <Button title="Stop feed" icon="⏹️" onPress={stopLatch} style={{ marginTop: space.md }} />
          </>
        ) : due ? (
          <>
            <Muted>{overdue ? 'Feed was due' : 'Next feed'}</Muted>
            <Text style={{ fontFamily: fonts.title, fontSize: 40, color: overdue ? colors.danger : colors.text }}>
              {overdue ? `${formatDuration(diff)} ago` : `in ${formatDuration(diff)}`}
            </Text>
            <P>
              🕒 {format(due, 'h:mm a')} · {formatVolume(plan.volumePerFeedMl, units)}
              {plan.formulaName && plan.milkType !== 'breast' ? ` · ${plan.formulaName}` : ''}
            </P>
            <Muted>
              Every {plan.intervalHours} h from the {plan.intervalFrom} of the last feed
              {plan.remindersEnabled ? ' · 🔔 on' : ' · 🔕 off'}
            </Muted>
            <Button
              title="Feeding plan"
              icon="📈"
              variant="ghost"
              onPress={() => router.push({ pathname: '/plan', params: { babyId: baby.id } })}
            />
          </>
        ) : (
          <>
            <H2>🍼 No feeds yet</H2>
            <Muted>Log the first feed and we&apos;ll count down to the next one.</Muted>
          </>
        )}
      </Card>

      <Row gap={space.md}>
        <Tile emoji="🍼" label="Feed" color={colors.blueSoft} onPress={() => router.push('/feed')} sub={last ? format(new Date(last.start), 'h:mm a') : undefined} />
        <Tile emoji="💧" label="Wet" color={colors.mintSoft} onPress={() => router.push({ pathname: '/diaper', params: { type: 'wet' } })} />
        <Tile emoji="💩" label="Poop" color={colors.lemonSoft} onPress={() => router.push({ pathname: '/diaper', params: { type: 'poop' } })} />
      </Row>
      <Row gap={space.md}>
        {showPump ? (
          <Tile emoji="🧴" label="Pump" color={colors.lilacSoft} onPress={() => router.push('/pump')} sub={pumpDue ? `due ${format(pumpDue, 'h:mm a')}` : undefined} />
        ) : null}
        {plan.topUpCalcEnabled ? <Tile emoji="🧮" label="Top-up" color={colors.peachSoft} onPress={() => router.push('/topup')} /> : null}
        <Tile emoji="📏" label="Measure" color={colors.primarySoft} onPress={() => router.push('/growth-entry')} />
      </Row>

      <Card>
        <H2>☀️ Today</H2>
        <Row style={{ justifyContent: 'space-around' }}>
          <Stat n={String(stats.feeds)} label="feeds" />
          <Stat n={formatVolume(stats.volume, units)} label="milk" />
          <Stat n={String(stats.wet)} label="wet" />
          <Stat n={String(stats.poop)} label="poop" />
        </Row>
        {stats.wet < 6 && now.getHours() >= 20 && actual >= 5 ? (
          <Muted style={{ marginTop: space.sm }}>💡 Most babies over 5 days have 6+ wet diapers a day. Ask your midwife or doctor if you&apos;re worried.</Muted>
        ) : null}
      </Card>
    </Screen>
  );
}

function Stat({ n, label }: { n: string; label: string }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontFamily: fonts.title, fontSize: 22, color: colors.text }}>{n}</Text>
      <Muted>{label}</Muted>
    </View>
  );
}

function greeting(d: Date) {
  const h = d.getHours();
  if (h < 5) return 'Night shift';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
