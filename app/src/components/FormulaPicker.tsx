import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { FORMULA_TYPE_LABEL, formulaLabel } from '@/data/formulas';
import { findFormula, searchFormulas } from '@/lib/formulaSearch';
import { colors, fonts, radius, space } from '@/theme';
import { Field, Muted, tap } from './ui';

/** Type-ahead formula name field. Picks from the offline catalogue but accepts any free text. */
export function FormulaPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [picked, setPicked] = useState(true);
  const results = useMemo(() => searchFormulas(value, 6), [value]);
  const exact = findFormula(value);
  const open = !picked && value.trim().length > 0 && !exact;

  return (
    <View>
      <Field
        label="Formula name"
        value={value}
        onChangeText={(t) => { setPicked(false); onChange(t); }}
        placeholder="Search e.g. aptamil, similac, reflux…"
      />
      {exact ? (
        <Muted style={{ marginTop: -space.sm, marginBottom: space.md }}>
          ✅ {exact.types.map((t) => FORMULA_TYPE_LABEL[t]).join(' · ')}
        </Muted>
      ) : null}
      {open ? (
        <View
          accessibilityRole="list"
          style={{ marginTop: -space.sm, marginBottom: space.md, borderRadius: radius.md, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' }}
        >
          {results.map((r) => {
            const label = formulaLabel(r);
            return (
              <Pressable
                key={label}
                accessibilityRole="button"
                accessibilityLabel={`Choose ${label}`}
                onPress={() => { tap(); onChange(label); setPicked(true); }}
                style={({ pressed }) => ({ padding: space.md, backgroundColor: pressed ? colors.blueSoft : colors.white, borderBottomWidth: 1, borderBottomColor: colors.border })}
              >
                <Text style={{ fontFamily: fonts.bodyBold, color: colors.text, fontSize: 15 }}>{label}</Text>
                <Muted>{r.types.map((t) => FORMULA_TYPE_LABEL[t]).join(' · ')} · {r.regions.join(', ')}</Muted>
              </Pressable>
            );
          })}
          <Pressable
            accessibilityRole="button"
            onPress={() => { tap(); onChange(value.trim()); setPicked(true); }}
            style={{ padding: space.md }}
          >
            <Text style={{ fontFamily: fonts.body, color: colors.primaryDark }}>
              {results.length ? `Not listed? Use “${value.trim()}”` : `No match — use “${value.trim()}”`}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
