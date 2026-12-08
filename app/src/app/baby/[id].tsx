import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Alert } from 'react-native';
import { BabyForm, newBabyDraft } from '@/components/BabyForm';
import { Button, Screen } from '@/components/ui';
import type { Baby } from '@/lib/types';
import { deleteCalendarEvent } from '@/services/calendar';
import { cancelReminder } from '@/services/notifications';
import { deletePhoto } from '@/services/photos';
import { cancelVaccine, rescheduleFeed, reschedulePump, schedulePlanReview } from '@/services/reminders';
import { feedReminderId, pumpReminderId } from '@/lib/reminders';
import { planReviewReminderId, withPlan } from '@/lib/feedingGuide';
import { latestWeight } from '@/lib/growth';
import { useStore } from '@/store';

export default function BabyScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const isNew = id === 'new';
  const existing = useStore((s) => s.babies.find((b) => b.id === id));
  const count = useStore((s) => s.babies.length);
  const units = useStore((s) => s.settings.units);
  const upsert = useStore((s) => s.upsert);
  const updateSettings = useStore((s) => s.updateSettings);
  const removeBaby = useStore((s) => s.removeBaby);
  const latestWeightKg = useStore((s) => latestWeight(s.growth, id));

  if (!isNew && !existing) return null;
  const initial = existing ?? newBabyDraft(count);

  const save = async (b: Baby) => {
    upsert('babies', withPlan(existing, b));
    if (isNew) updateSettings({ activeBabyId: b.id });
    await rescheduleFeed(b.id);
    await reschedulePump(b.id);
    await schedulePlanReview(b.id);
    router.back();
  };

  const confirmDelete = () => {
    Alert.alert(
      `Delete ${initial.name}?`,
      'This permanently removes the profile and all feeds, diapers, photos, growth and vaccine records on this phone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const removed = removeBaby(initial.id);
            removed.diapers.forEach((d) => deletePhoto(d.photoUri));
            for (const v of removed.vaccines) {
              await cancelVaccine(v);
              await deleteCalendarEvent(v.calendarEventId);
            }
            await cancelReminder(feedReminderId(initial.id));
            await cancelReminder(pumpReminderId(initial.id));
            await cancelReminder(planReviewReminderId(initial.id));
            router.back();
          },
        },
      ],
    );
  };

  return (
    <Screen edges={['bottom']}>
      <Stack.Screen options={{ title: isNew ? 'Add a baby' : initial.name }} />
      <BabyForm key={initial.id} initial={initial} units={units} latestWeightKg={latestWeightKg} submitLabel={isNew ? 'Add baby 💕' : 'Save changes'} onSubmit={save} />
      {!isNew ? <Button title="Delete profile" variant="danger" icon="🗑️" onPress={confirmDelete} /> : null}
    </Screen>
  );
}
