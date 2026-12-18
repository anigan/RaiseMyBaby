import { Text, View } from 'react-native';
import { useSync } from '@/services/sync';
import { colors, fonts, radius, space } from '@/theme';

/** Small pill that tells parents whether their latest changes are safely in the cloud. */
export function SyncBadge() {
  const { phase, pending, error } = useSync();
  if (phase === 'idle') return null;
  const [label, bg, fg] = error
    ? ['Sync paused', colors.peachSoft, colors.danger]
    : pending || phase === 'loading'
      ? ['Syncing…', colors.lemonSoft, colors.text]
      : ['Synced', colors.mintSoft, '#3B7D4A'];
  return (
    <View
      accessibilityRole="text"
      accessibilityLabel={`Cloud: ${label}`}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: bg, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: 4 }}
    >
      <Text style={{ fontSize: 12 }}>{error ? '⚠️' : pending ? '⏳' : '☁️'}</Text>
      <Text style={{ fontFamily: fonts.bodyBold, fontSize: 12, color: fg }}>{label}</Text>
    </View>
  );
}
