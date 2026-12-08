import { Stack, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { Card, EmptyState, H1, H2, Muted, P, Screen } from '@/components/ui';
import { GUIDE_ARTICLES, GUIDE_CATEGORIES, GUIDE_DISCLAIMER } from '@/data/guide';
import { colors, fonts, space } from '@/theme';

function ageRange(from?: number, to?: number) {
  const fmt = (m: number) => (m >= 24 && m % 12 === 0 ? `${m / 12} y` : `${m} mo`);
  if (from == null && to == null) return undefined;
  if (to == null) return `From ${fmt(from ?? 0)}`;
  return `${fmt(from ?? 0)} – ${fmt(to)}`;
}

export default function GuideArticleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const a = GUIDE_ARTICLES.find((x) => x.id === id);
  if (!a) return <Screen edges={['bottom']}><EmptyState emoji="📚" text="Article not found." /></Screen>;
  const cat = GUIDE_CATEGORIES.find((c) => c.id === a.category);
  const range = ageRange(a.ageFromMonths, a.ageToMonths);

  return (
    <Screen edges={['bottom']}>
      <Stack.Screen options={{ title: cat ? `${cat.emoji} ${cat.label}` : 'Guide' }} />
      <View style={{ alignItems: 'center', marginBottom: space.sm }}>
        <Text style={{ fontSize: 56 }}>{a.emoji}</Text>
        <H1 style={{ textAlign: 'center' }}>{a.title}</H1>
        {range ? <Muted>👶 {range}</Muted> : null}
      </View>
      <P>{a.summary}</P>
      {a.sections.map((s, i) => (
        <Card key={i}>
          {s.heading ? <H2>{s.heading}</H2> : null}
          {s.text ? <P>{s.text}</P> : null}
          {s.bullets?.map((b) => (
            <View key={b} style={{ flexDirection: 'row', gap: space.sm, marginTop: 4 }}>
              <Text style={{ color: colors.primaryDark, fontFamily: fonts.bodyBold }}>•</Text>
              <P style={{ flex: 1 }}>{b}</P>
            </View>
          ))}
        </Card>
      ))}
      {a.seeDoctor?.length ? (
        <Card color={colors.peachSoft}>
          <H2>🚩 Call your doctor or get help if…</H2>
          {a.seeDoctor.map((b) => (
            <View key={b} style={{ flexDirection: 'row', gap: space.sm, marginTop: 4 }}>
              <Text style={{ color: colors.danger, fontFamily: fonts.bodyBold }}>•</Text>
              <P style={{ flex: 1 }}>{b}</P>
            </View>
          ))}
        </Card>
      ) : null}
      <Muted>Sources: {a.sources.join(' · ')}</Muted>
      <Muted style={{ marginTop: space.sm }}>{GUIDE_DISCLAIMER}</Muted>
    </Screen>
  );
}
