import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Card, Chip, EmptyState, Field, H1, H2, Muted, Screen, tap } from '@/components/ui';
import { GUIDE_ARTICLES, GUIDE_CATEGORIES, GUIDE_DISCLAIMER, type GuideArticle, type GuideCategory } from '@/data/guide';
import { milestoneAge } from '@/lib/milestones';
import { articlesForAge, searchGuide } from '@/lib/guide';
import { useActiveBaby } from '@/store';
import { colors, fonts, radius, space } from '@/theme';

function ArticleRow({ a }: { a: GuideArticle }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => { tap(); router.push({ pathname: '/guide/[id]', params: { id: a.id } }); }}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.md,
        paddingVertical: space.sm,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 22 }}>{a.emoji}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text }}>{a.title}</Text>
        <Muted numberOfLines={2}>{a.summary}</Muted>
      </View>
      <Text style={{ color: colors.muted, fontSize: 18 }}>›</Text>
    </Pressable>
  );
}

export default function GuideTab() {
  const baby = useActiveBaby();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<GuideCategory | undefined>();
  const results = useMemo(() => searchGuide(GUIDE_ARTICLES, q, cat), [q, cat]);
  const age = baby ? milestoneAge(baby) : undefined;
  const forAge = age && !q && !cat ? articlesForAge(GUIDE_ARTICLES, age.months, 4) : [];

  return (
    <Screen>
      <H1>📚 Baby guide</H1>
      <Field value={q} onChangeText={setQ} placeholder="🔍 Search: solids, burping, reflex, sleep…" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm, paddingBottom: space.sm }}>
        <Chip label="All" selected={!cat} onPress={() => setCat(undefined)} color={colors.lilac} />
        {GUIDE_CATEGORIES.map((c) => (
          <Chip
            key={c.id}
            label={`${c.emoji} ${c.label}`}
            selected={cat === c.id}
            onPress={() => setCat(cat === c.id ? undefined : c.id)}
            color={colors.lilac}
          />
        ))}
      </ScrollView>

      {forAge.length && baby ? (
        <Card color={colors.lemonSoft}>
          <H2>✨ Right now for {baby.name}</H2>
          {forAge.map((a) => <ArticleRow key={a.id} a={a} />)}
        </Card>
      ) : null}

      {results.length ? (
        <Card>
          <H2>{q || cat ? `${results.length} article${results.length === 1 ? '' : 's'}` : 'All topics'}</H2>
          {results.map((a) => <ArticleRow key={a.id} a={a} />)}
        </Card>
      ) : (
        <EmptyState emoji="🔎" text="No articles match. Try a simpler word like “sleep” or “feeding”." />
      )}
      <Muted>{GUIDE_DISCLAIMER}</Muted>
    </Screen>
  );
}
