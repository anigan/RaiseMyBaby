import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { DateTimeField } from '@/components/DateTimeField';
import { Button, Card, Chip, ChipGroup, Field, H2, Label, Muted, Row, Screen, tap } from '@/components/ui';
import { POOP_COLORS, POOP_TEXTURES as TEXTURES } from '@/lib/poop';
import type { DiaperLog, PoopColor, PoopTexture } from '@/lib/types';
import { validateDiaper } from '@/lib/validate';
import { deletePhoto, photoUri, pickImage, savePhoto } from '@/services/photos';
import { newId, useActiveBaby, useStore } from '@/store';
import { colors, radius, space } from '@/theme';

export default function DiaperScreen() {
  const params = useLocalSearchParams<{ id?: string; type?: 'wet' | 'poop' }>();
  const existing = useStore((s) => (params.id ? s.diapers.find((d) => d.id === params.id) : undefined));
  const active = useActiveBaby();
  const baby = useStore((s) => s.babies.find((b) => b.id === existing?.babyId)) ?? active;
  const upsert = useStore((s) => s.upsert);
  const remove = useStore((s) => s.remove);

  const [time, setTime] = useState(existing ? new Date(existing.time) : new Date());
  const [wet, setWet] = useState(existing?.wet ?? params.type !== 'poop');
  const [poop, setPoop] = useState(existing?.poop ?? params.type === 'poop');
  const [color, setColor] = useState<PoopColor | undefined>(existing?.poopColor);
  const [texture, setTexture] = useState<PoopTexture | undefined>(existing?.poopTexture);
  const [photo, setPhoto] = useState<{ uri: string; temp: boolean } | undefined>(
    existing?.photoUri ? { uri: photoUri(existing.photoUri), temp: false } : undefined,
  );
  const [note, setNote] = useState(existing?.note ?? '');
  const [saving, setSaving] = useState(false);

  if (!baby) return null;
  const warn = POOP_COLORS.find((c) => c.value === color)?.warn;

  const takePhoto = async (src: 'camera' | 'library') => {
    const uri = await pickImage(src);
    if (uri) setPhoto({ uri, temp: true });
  };

  const save = async () => {
    const errs = validateDiaper({ wet, poop, photoUri: poop ? photo?.uri : undefined });
    if (errs.length) {
      Alert.alert('Almost there', errs.join('\n'));
      return;
    }
    setSaving(true);
    try {
      const id = existing?.id ?? newId();
      let stored = existing?.photoUri;
      if (!poop || !photo) {
        deletePhoto(stored);
        stored = undefined;
      } else if (photo.temp) {
        stored = await savePhoto(photo.uri, `${id}-${Date.now()}`);
        if (existing?.photoUri) deletePhoto(existing.photoUri);
      }
      const log: DiaperLog = {
        id,
        babyId: baby.id,
        time: time.toISOString(),
        wet,
        poop,
        poopColor: poop ? color : undefined,
        poopTexture: poop ? texture : undefined,
        photoUri: stored,
        note: note.trim() || undefined,
      };
      upsert('diapers', log);
      router.back();
    } catch (e) {
      Alert.alert('Could not save', (e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const del = () =>
    Alert.alert('Delete this diaper?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deletePhoto(existing!.photoUri);
          remove('diapers', existing!.id);
          router.back();
        },
      },
    ]);

  return (
    <Screen edges={['bottom']}>
      <Row gap={space.md}>
        <Chip label="💧 Wet" selected={wet} onPress={() => setWet(!wet)} color={colors.blue} />
        <Chip label="💩 Poop" selected={poop} onPress={() => setPoop(!poop)} color={colors.peach} />
      </Row>
      <DateTimeField label="Time" value={time} onChange={setTime} max={new Date()} />
      {poop ? (
        <Card color={colors.lemonSoft}>
          <H2>💩 Poop details</H2>
          <Label>Colour</Label>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.md }}>
            {POOP_COLORS.map((c) => (
              <View key={c.value} style={{ alignItems: 'center', width: 72 }}>
                <Pressable
                  onPress={() => { tap(); setColor(c.value); }}
                  accessibilityRole="button"
                  accessibilityLabel={c.label}
                  accessibilityState={{ selected: color === c.value }}
                  style={{
                    width: 40, height: 40, borderRadius: 20, backgroundColor: c.swatch,
                    borderWidth: color === c.value ? 4 : 1, borderColor: color === c.value ? colors.text : colors.border,
                  }}
                />
                <Muted style={{ fontSize: 12 }}>{c.label}</Muted>
              </View>
            ))}
          </View>
          {warn ? (
            <Card color={colors.peachSoft} style={{ marginBottom: space.md }}>
              <Text>⚠️ Red, white or grey stools can be a sign of a problem. Please contact your doctor.</Text>
            </Card>
          ) : null}
          <Label>Texture</Label>
          <ChipGroup options={TEXTURES} value={texture} onChange={setTexture} color={colors.peach} />
          <Label>Photo (stays on this phone)</Label>
          {photo ? (
            <View style={{ gap: space.sm }}>
              <Image source={{ uri: photo.uri }} style={{ width: '100%', height: 220, borderRadius: radius.md }} contentFit="cover" />
              <Button title="Remove photo" variant="ghost" onPress={() => setPhoto(undefined)} />
            </View>
          ) : (
            <Row gap={space.sm}>
              <Button title="Camera" icon="📷" variant="soft" style={{ flex: 1 }} onPress={() => takePhoto('camera')} />
              <Button title="Gallery" icon="🖼️" variant="soft" style={{ flex: 1 }} onPress={() => takePhoto('library')} />
            </Row>
          )}
        </Card>
      ) : null}
      <Field label="Note" value={note} onChangeText={setNote} placeholder="Optional" multiline />
      <Button title="Save" icon="💾" onPress={save} disabled={saving} />
      {existing ? <Button title="Delete" variant="ghost" icon="🗑️" onPress={del} /> : null}
    </Screen>
  );
}
