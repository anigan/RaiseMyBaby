import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { BabyForm, newBabyDraft } from '@/components/BabyForm';
import { Button, Card, Disclaimer, H1, H2, Muted, P, Screen } from '@/components/ui';
import { UnitsPicker } from '@/components/UnitsPicker';
import type { Baby } from '@/lib/types';
import { withPlan } from '@/lib/feedingGuide';
import { driveConfigured, importFromFile, restoreFromDrive } from '@/services/backup';
import { ensureNotificationPermission } from '@/services/notifications';
import { schedulePlanReview } from '@/services/reminders';
import { useStore } from '@/store';
import { colors, space } from '@/theme';

export default function Onboarding() {
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const upsert = useStore((s) => s.upsert);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);

  const finish = async (baby: Baby) => {
    upsert('babies', withPlan(undefined, baby));
    updateSettings({ activeBabyId: baby.id, onboarded: true, disclaimerAccepted: true });
    await ensureNotificationPermission();
    await schedulePlanReview(baby.id);
    router.replace('/');
  };

  const restore = async (from: 'drive' | 'file') => {
    setBusy(true);
    try {
      const ok = from === 'drive' ? (await restoreFromDrive(), true) : await importFromFile();
      if (ok) {
        await ensureNotificationPermission();
        router.replace('/');
      }
    } catch (e) {
      Alert.alert('Restore failed', (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (step === 0) {
    return (
      <Screen>
        <View style={{ alignItems: 'center', marginTop: space.xl }}>
          <Text style={{ fontSize: 88 }}>👶🍼</Text>
          <H1 style={{ textAlign: 'center', marginTop: space.md }}>RaiseMyBaby</H1>
          <Muted style={{ textAlign: 'center' }}>Feeds, diapers, growth & vaccines — all in one cosy place.</Muted>
        </View>
        <Card color={colors.mintSoft}>
          <H2>🔒 Your data stays with you</H2>
          <P>Everything is stored on this phone. You can optionally back up to your own Google Drive.</P>
        </Card>
        <Disclaimer />
        <Button title="I understand — let's start" onPress={() => setStep(1)} />
        <Button title="Restore from Google Drive" variant="soft" icon="☁️" disabled={busy || !driveConfigured()} onPress={() => restore('drive')} />
        <Button title="Restore from a backup file" variant="ghost" icon="📁" disabled={busy} onPress={() => restore('file')} />
      </Screen>
    );
  }

  if (step === 1) {
    return (
      <Screen>
        <H1>📐 Your units</H1>
        <Muted>You can change these any time in Settings.</Muted>
        <Card>
          <UnitsPicker units={settings.units} onChange={(units) => updateSettings({ units })} />
        </Card>
        <Button title="Next" onPress={() => setStep(2)} />
        <Button title="Back" variant="ghost" onPress={() => setStep(0)} />
      </Screen>
    );
  }

  return (
    <Screen>
      <H1>💕 Add your baby</H1>
      <Muted>Expecting twins? You can add more babies later in Settings.</Muted>
      <BabyForm initial={newBabyDraft(0)} units={settings.units} submitLabel="All done 🎉" onSubmit={finish} />
      <Button title="Back" variant="ghost" onPress={() => setStep(1)} />
    </Screen>
  );
}
