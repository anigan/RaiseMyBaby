import { router } from 'expo-router';
import { Pressable, ScrollView, Text } from 'react-native';
import { useStore } from '@/store';
import { colors, fonts, radius, space } from '@/theme';
import { BabyAvatar, tap } from './ui';

/** Horizontal pill list to switch the active baby (hidden when there is only one). */
export function BabySwitcher({ showAdd = false }: { showAdd?: boolean }) {
  const babies = useStore((s) => s.babies);
  const activeId = useStore((s) => s.settings.activeBabyId ?? s.babies[0]?.id);
  const updateSettings = useStore((s) => s.updateSettings);
  if (babies.length < 2 && !showAdd) return null;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
      {babies.map((b) => {
        const active = b.id === activeId;
        return (
          <Pressable
            key={b.id}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={`Switch to ${b.name}`}
            onPress={() => { tap(); updateSettings({ activeBabyId: b.id }); }}
            style={{
              flexDirection: 'row', alignItems: 'center', gap: 6, paddingRight: space.md, paddingLeft: 4, paddingVertical: 4,
              borderRadius: radius.pill, backgroundColor: active ? b.color + '55' : colors.white,
              borderWidth: 2, borderColor: active ? b.color : colors.border,
            }}
          >
            <BabyAvatar baby={b} size={32} />
            <Text style={{ fontFamily: fonts.bodyBold, color: colors.text }}>{b.name}</Text>
          </Pressable>
        );
      })}
      {showAdd ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add a baby"
          onPress={() => router.push('/baby/new')}
          style={{ paddingHorizontal: space.md, justifyContent: 'center', borderRadius: radius.pill, borderWidth: 2, borderStyle: 'dashed', borderColor: colors.border }}
        >
          <Text style={{ fontFamily: fonts.bodyBold, color: colors.muted }}>＋ Add</Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}
