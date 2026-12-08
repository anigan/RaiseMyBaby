import { format } from 'date-fns';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native';
import { DateTimeField } from '@/components/DateTimeField';
import { Button, Card, EmptyState, Field, H2, Muted, Row, Screen, tap } from '@/components/ui';
import { parsePrescription } from '@/lib/prescription';
import type { Vaccine } from '@/lib/types';
import { recognizeText } from '@/services/ocr';
import { pickImage } from '@/services/photos';
import { scheduleVaccine } from '@/services/reminders';
import { newId, useActiveBaby, useStore } from '@/store';
import { colors, radius, space } from '@/theme';

interface Draft {
  key: string;
  name: string;
  due: Date;
  keep: boolean;
  line: string;
}

function fallbackDue() {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  d.setHours(9, 0, 0, 0);
  return d;
}

export default function ScanScreen() {
  const baby = useActiveBaby();
  const upsert = useStore((s) => s.upsert);
  const [image, setImage] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [drafts, setDrafts] = useState<Draft[] | undefined>();
  const [rawText, setRawText] = useState('');

  if (!baby) return null;

  const scan = async (source: 'camera' | 'library') => {
    const uri = await pickImage(source, 1);
    if (!uri) return;
    setImage(uri);
    setBusy(true);
    try {
      const text = await recognizeText(uri);
      setRawText(text);
      setDrafts(
        parsePrescription(text).map((p, i) => {
          const due = p.date ?? fallbackDue();
          if (p.date && due.getHours() === 0) due.setHours(9, 0, 0, 0);
          return { key: String(i), name: p.name, due, keep: true, line: p.line };
        }),
      );
    } catch (e) {
      Alert.alert("Couldn't read the image", (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const update = (key: string, patch: Partial<Draft>) =>
    setDrafts((ds) => ds?.map((d) => (d.key === key ? { ...d, ...patch } : d)));

  const addBlank = () =>
    setDrafts((ds) => [...(ds ?? []), { key: newId(), name: '', due: fallbackDue(), keep: true, line: '' }]);

  const saveAll = async () => {
    const chosen = (drafts ?? []).filter((d) => d.keep && d.name.trim());
    if (!chosen.length) return Alert.alert('Nothing selected', 'Tick at least one vaccine with a name.');
    setBusy(true);
    try {
      for (const d of chosen) {
        const v: Vaccine = {
          id: newId(),
          babyId: baby.id,
          name: d.name.trim(),
          due: d.due.toISOString(),
          done: false,
          notes: d.line ? `From prescription: "${d.line}"` : undefined,
          source: 'prescription',
        };
        upsert('vaccines', { ...v, notificationIds: await scheduleVaccine(v) });
      }
      Alert.alert(`Saved ${chosen.length} reminder${chosen.length > 1 ? 's' : ''} 💉`);
      router.back();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen edges={['bottom']}>
      <Card color={colors.lilacSoft}>
        <H2>📷 Read a prescription or vaccine card</H2>
        <Muted>Text is read on this phone — the photo is never uploaded or saved. Always check the results.</Muted>
        <Row style={{ marginTop: space.md }}>
          <Button style={{ flex: 1 }} title="Camera" icon="📸" disabled={busy} onPress={() => scan('camera')} />
          <Button style={{ flex: 1 }} title="Gallery" icon="🖼️" variant="soft" disabled={busy} onPress={() => scan('library')} />
        </Row>
      </Card>

      {image ? (
        <Image source={{ uri: image }} style={{ width: '100%', height: 180, borderRadius: radius.md, marginBottom: space.md }} contentFit="cover" />
      ) : null}
      {busy ? <ActivityIndicator color={colors.primary} size="large" style={{ margin: space.lg }} /> : null}

      {drafts ? (
        <>
          {!drafts.length ? (
            <EmptyState emoji="🔍" text="No vaccines recognised. Add them manually below, or try a clearer, well-lit photo." />
          ) : null}
          {drafts.map((d) => (
            <Card key={d.key} color={d.keep ? colors.card : colors.bg}>
              <Row>
                <Pressable onPress={() => { tap(); update(d.key, { keep: !d.keep }); }} hitSlop={10} accessibilityRole="checkbox" accessibilityState={{ checked: d.keep }}>
                  <Text style={{ fontSize: 24 }}>{d.keep ? '✅' : '⬜'}</Text>
                </Pressable>
                <View style={{ flex: 1 }}>
                  <Field label="Vaccine" value={d.name} onChangeText={(name) => update(d.key, { name })} />
                </View>
              </Row>
              <DateTimeField label="Due" value={d.due} onChange={(due) => update(d.key, { due })} />
              {d.line ? <Muted>Read: “{d.line}”</Muted> : <Muted>Due {format(d.due, 'd MMM yyyy')}</Muted>}
            </Card>
          ))}
          <Button title="Add another" icon="➕" variant="ghost" onPress={addBlank} />
          <Button title={busy ? 'Saving…' : 'Save reminders'} disabled={busy} onPress={saveAll} />
          {rawText ? (
            <Card>
              <H2>Recognised text</H2>
              <Muted>{rawText}</Muted>
            </Card>
          ) : null}
        </>
      ) : null}
    </Screen>
  );
}
