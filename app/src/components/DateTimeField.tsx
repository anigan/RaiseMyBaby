import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { Pressable, Text, View } from 'react-native';
import { colors, space } from '@/theme';
import { Label, styles, tap } from './ui';

type Mode = 'date' | 'time' | 'datetime';

function pick(value: Date, mode: 'date' | 'time', opts: { min?: Date; max?: Date }): Promise<Date | undefined> {
  return new Promise((resolve) => {
    DateTimePickerAndroid.open({
      value,
      mode,
      is24Hour: false,
      minimumDate: opts.min,
      maximumDate: opts.max,
      onChange: (event, date) => resolve(event.type === 'set' ? date : undefined),
    });
  });
}

export async function pickDateTime(value: Date, mode: Mode, opts: { min?: Date; max?: Date } = {}) {
  if (mode === 'time') return pick(value, 'time', opts);
  const d = await pick(value, 'date', opts);
  if (!d || mode === 'date') return d;
  const t = await pick(d, 'time', opts);
  if (!t) return undefined;
  const merged = new Date(d);
  merged.setHours(t.getHours(), t.getMinutes(), 0, 0);
  return merged;
}

export function DateTimeField({
  label,
  value,
  onChange,
  mode = 'datetime',
  min,
  max,
}: {
  label?: string;
  value: Date;
  onChange: (d: Date) => void;
  mode?: Mode;
  min?: Date;
  max?: Date;
}) {
  const text =
    mode === 'date' ? format(value, 'EEE d MMM yyyy')
    : mode === 'time' ? format(value, 'h:mm a')
    : format(value, 'EEE d MMM, h:mm a');
  return (
    <View style={{ marginBottom: space.md }}>
      {label ? <Label>{label}</Label> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label ?? 'Date'}: ${text}`}
        onPress={async () => {
          tap();
          const d = await pickDateTime(value, mode, { min, max });
          if (d) onChange(d);
        }}
        style={[styles.inputWrap, { paddingVertical: 14 }]}
      >
        <Text style={{ fontSize: 18, marginRight: space.sm }}>{mode === 'time' ? '🕒' : '📅'}</Text>
        <Text style={[styles.p, { color: colors.text }]}>{text}</Text>
      </Pressable>
    </View>
  );
}
