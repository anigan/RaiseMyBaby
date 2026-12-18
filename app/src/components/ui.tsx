import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Baby } from '@/lib/types';
import { colors, fonts, radius, shadow, space } from '@/theme';

export function tap() {
  Haptics.selectionAsync().catch(() => {});
}

export function Screen({
  children,
  scroll = true,
  edges = ['top'],
  style,
}: {
  children: ReactNode;
  scroll?: boolean;
  edges?: ('top' | 'bottom')[];
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <SafeAreaView style={styles.screen} edges={edges}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.content, style]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, { flex: 1 }, style]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

export function H1({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.h1, style]}>{children}</Text>;
}
export function H2({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.h2, style]}>{children}</Text>;
}
export function P({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.p, style]}>{children}</Text>;
}
export function Muted({ children, style, numberOfLines }: { children: ReactNode; style?: StyleProp<TextStyle>; numberOfLines?: number }) {
  return <Text style={[styles.muted, style]} numberOfLines={numberOfLines}>{children}</Text>;
}

export function Card({
  children,
  color = colors.card,
  style,
  onPress,
}: {
  children: ReactNode;
  color?: string;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  const body = (
    <View style={[styles.card, { backgroundColor: color }, color === colors.card && styles.cardOutlined, style]}>{children}</View>
  );
  if (!onPress) return body;
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={({ pressed }) => pressed && { opacity: 0.85 }}>
      {body}
    </Pressable>
  );
}

export function Row({ children, style, gap = space.sm }: { children: ReactNode; style?: StyleProp<ViewStyle>; gap?: number }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
}

type ButtonVariant = 'primary' | 'soft' | 'ghost' | 'danger';
export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  style,
  color,
  textColor,
}: {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  color?: string;
  textColor?: string;
}) {
  const bg =
    variant === 'primary' ? color ?? colors.primary
    : variant === 'soft' ? color ?? colors.primarySoft
    : variant === 'danger' ? colors.danger
    : 'transparent';
  const fg = textColor ?? (variant === 'primary' || variant === 'danger' ? colors.white : colors.primaryDark);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.85 : 1, transform: [{ scale: pressed && !disabled ? 0.98 : 1 }] },
        variant === 'primary' && !disabled && styles.buttonRaised,
        variant === 'ghost' && { borderWidth: 1.5, borderColor: colors.border },
        style,
      ]}
    >
      {icon ? <Text style={styles.buttonIcon}>{icon}</Text> : null}
      <Text style={[styles.buttonText, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}

/** Large square quick-action tile used on the Home screen. */
export function Tile({ emoji, label, color, onPress, sub }: { emoji: string; label: string; color: string; onPress: () => void; sub?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); onPress(); }}
      style={({ pressed }) => [styles.tile, { backgroundColor: color, transform: [{ scale: pressed ? 0.96 : 1 }] }]}
    >
      <Text style={{ fontSize: 30 }}>{emoji}</Text>
      <Text style={styles.tileLabel}>{label}</Text>
      {sub ? <Text style={styles.tileSub}>{sub}</Text> : null}
    </Pressable>
  );
}

export function Chip({ label, selected, onPress, color = colors.primary }: { label: string; selected?: boolean; onPress: () => void; color?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={() => { tap(); onPress(); }}
      style={[styles.chip, selected && { backgroundColor: color, borderColor: color }]}
    >
      <Text style={[styles.chipText, selected && { color: colors.white }]}>{label}</Text>
    </Pressable>
  );
}

export function ChipGroup<T extends string | number>({
  options,
  value,
  onChange,
  color,
}: {
  options: { value: T; label: string }[];
  value: T | undefined;
  onChange: (v: T) => void;
  color?: string;
}) {
  return (
    <View style={styles.chipGroup}>
      {options.map((o) => (
        <Chip key={String(o.value)} label={o.label} selected={o.value === value} onPress={() => onChange(o.value)} color={color} />
      ))}
    </View>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <Text style={styles.label}>{children}</Text>;
}

export function Field({
  label,
  value,
  onChangeText,
  keyboardType = 'default',
  suffix,
  placeholder,
  multiline,
  style,
}: {
  label?: string;
  value: string;
  onChangeText: (t: string) => void;
  keyboardType?: KeyboardTypeOptions;
  suffix?: string;
  placeholder?: string;
  multiline?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[{ marginBottom: space.md }, style]}>
      {label ? <Label>{label}</Label> : null}
      <View style={styles.inputWrap}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          multiline={multiline}
          accessibilityLabel={label}
          style={[styles.input, multiline && { minHeight: 80, textAlignVertical: 'top' }]}
        />
        {suffix ? <Text style={styles.suffix}>{suffix}</Text> : null}
      </View>
    </View>
  );
}

export function NumberField(props: Omit<Parameters<typeof Field>[0], 'keyboardType'>) {
  return <Field {...props} keyboardType="decimal-pad" />;
}

export function ToggleRow({ label, value, onChange, hint }: { label: string; value: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <View style={styles.toggleRow}>
      <View style={{ flex: 1, paddingRight: space.md }}>
        <Text style={styles.p}>{label}</Text>
        {hint ? <Muted>{hint}</Muted> : null}
      </View>
      <Switch
        value={value}
        onValueChange={(v) => { tap(); onChange(v); }}
        trackColor={{ true: colors.primary, false: colors.border }}
        thumbColor={colors.white}
        accessibilityLabel={label}
      />
    </View>
  );
}

export function BabyAvatar({ baby, size = 48 }: { baby: Pick<Baby, 'avatar' | 'color'>; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: baby.color + '55',
        borderWidth: 2,
        borderColor: baby.color,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ fontSize: size * 0.55 }}>{baby.avatar}</Text>
    </View>
  );
}

export function EmptyState({ emoji, text }: { emoji: string; text: string }) {
  return (
    <View style={{ alignItems: 'center', padding: space.xl }}>
      <Text style={{ fontSize: 48 }}>{emoji}</Text>
      <Muted style={{ textAlign: 'center', marginTop: space.sm }}>{text}</Muted>
    </View>
  );
}

export function Disclaimer() {
  return (
    <Card color={colors.lemonSoft}>
      <H2>🩺 A gentle note</H2>
      <P>
        RaiseMyBaby helps you keep track — it is not medical advice. Feeding volumes, top-up
        suggestions, growth percentiles and prescription reading are estimates. Always follow your
        paediatrician&apos;s guidance and double-check vaccine dates with your clinic.
      </P>
    </Card>
  );
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: colors.border, marginVertical: space.md }} />;
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: space.lg, paddingBottom: 48, gap: space.md },
  h1: { fontFamily: fonts.title, fontSize: 28, color: colors.text, letterSpacing: 0.2 },
  h2: { fontFamily: fonts.titleMedium, fontSize: 19, color: colors.text, marginBottom: space.xs },
  p: { fontFamily: fonts.body, fontSize: 16, color: colors.text, lineHeight: 22 },
  muted: { fontFamily: fonts.body, fontSize: 14, color: colors.muted },
  card: { borderRadius: radius.lg, padding: space.lg, ...shadow },
  cardOutlined: { borderWidth: 1, borderColor: colors.border },
  buttonRaised: {
    shadowColor: colors.primaryDark,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  button: {
    minHeight: 52,
    borderRadius: radius.pill,
    paddingHorizontal: space.xl,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: space.sm,
  },
  buttonText: { fontFamily: fonts.titleMedium, fontSize: 17 },
  buttonIcon: { fontSize: 18 },
  tile: {
    flex: 1,
    minHeight: 104,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.sm,
    ...shadow,
  },
  tileLabel: { fontFamily: fonts.titleMedium, fontSize: 16, color: colors.text, marginTop: 4 },
  tileSub: { fontFamily: fonts.body, fontSize: 12, color: colors.muted },
  chipGroup: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.md },
  chip: {
    paddingHorizontal: space.lg,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
    minHeight: 44,
    justifyContent: 'center',
  },
  chipText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.text },
  label: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.muted, marginBottom: 6 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: space.md,
  },
  input: { flex: 1, fontFamily: fonts.body, fontSize: 17, color: colors.text, paddingVertical: 12 },
  suffix: { fontFamily: fonts.bodyBold, color: colors.muted, marginLeft: space.sm },
  toggleRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: space.sm },
});
