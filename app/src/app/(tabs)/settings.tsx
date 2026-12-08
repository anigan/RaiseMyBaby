import { format, formatDistanceToNow } from 'date-fns';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { UnitsPicker } from '@/components/UnitsPicker';
import { BabyAvatar, Button, Card, Disclaimer, Divider, H1, H2, Muted, P, Screen, ToggleRow, tap } from '@/components/ui';
import { actualAgeDays, describeAge } from '@/lib/age';
import { openExactAlarmSettings } from '@/services/alarm';
import {
  backupToDrive,
  driveConfigured,
  exportToFile,
  importFromFile,
  peekDriveBackup,
  restoreFromDrive,
  signOutGoogle,
} from '@/services/backup';
import { ensureNotificationPermission, scheduledCount, sendTestNotification } from '@/services/notifications';
import { useStore } from '@/store';
import { colors, fonts, space } from '@/theme';

const errMsg = (e: unknown) => (e instanceof Error ? e.message : String(e));

export default function SettingsTab() {
  const settings = useStore((s) => s.settings);
  const babies = useStore((s) => s.babies);
  const updateSettings = useStore((s) => s.updateSettings);
  const [busy, setBusy] = useState<string | undefined>();
  const [pending, setPending] = useState<number | undefined>();

  useEffect(() => {
    scheduledCount().then(setPending).catch(() => undefined);
  }, []);

  const run = async (label: string, fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(label);
    try {
      await fn();
    } catch (e) {
      Alert.alert('Something went wrong', errMsg(e));
    } finally {
      setBusy(undefined);
    }
  };

  const backup = () =>
    run('backup', async () => {
      const at = await backupToDrive(true);
      Alert.alert('Backed up ☁️', `Saved to your Google Drive at ${format(at, 'h:mm a')}.`);
    });

  const restore = () =>
    run('restore', async () => {
      const at = await peekDriveBackup();
      if (!at) return void Alert.alert('No backup found', 'There is no backup in this Google account yet.');
      Alert.alert(
        'Restore from Google Drive?',
        `Backup from ${format(at, 'd MMM yyyy, h:mm a')}. This replaces everything on this phone.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Restore',
            style: 'destructive',
            onPress: () =>
              run('restore', async () => {
                await restoreFromDrive();
                Alert.alert('Restored 🎉', 'Your data and reminders are back.');
              }),
          },
        ],
      );
    });

  const importFile = () =>
    Alert.alert('Import a backup file?', 'This replaces everything on this phone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Choose file',
        onPress: () =>
          run('import', async () => {
            if (await importFromFile()) Alert.alert('Imported 🎉', 'Your data and reminders are back.');
          }),
      },
    ]);

  const testNotif = () =>
    run('test', async () => {
      if (!(await ensureNotificationPermission())) {
        Alert.alert('Notifications are off', 'Allow notifications for this app in your phone settings.');
        return;
      }
      await sendTestNotification();
      setPending(await scheduledCount());
    });

  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Screen>
      <H1>⚙️ Settings</H1>

      <Card color={colors.peachSoft}>
        <H2>👶 Babies</H2>
        {babies.map((b) => (
          <Pressable
            key={b.id}
            onPress={() => { tap(); router.push({ pathname: '/baby/[id]', params: { id: b.id } }); }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm }}
          >
            <BabyAvatar baby={b} size={40} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.bodyBold, color: colors.text }}>{b.name}</Text>
              <Muted>{describeAge(actualAgeDays(b.birthDate))}</Muted>
            </View>
            <Text style={{ color: colors.muted, fontSize: 18 }}>›</Text>
          </Pressable>
        ))}
        <Button title="Add another baby" icon="➕" variant="soft" onPress={() => router.push({ pathname: '/baby/[id]', params: { id: 'new' } })} />
      </Card>

      <Card color={colors.blueSoft}>
        <H2>📏 Units</H2>
        <UnitsPicker units={settings.units} onChange={(units) => updateSettings({ units })} />
      </Card>

      <Card color={colors.lemonSoft}>
        <H2>⏰ Reminders</H2>
        <Muted>{pending != null ? `${pending} reminder${pending === 1 ? '' : 's'} scheduled on this phone.` : ' '}</Muted>
        <Button title="Send a test notification" icon="🔔" variant="soft" onPress={testNotif} disabled={!!busy} />
        <Button title="Allow exact alarms" icon="⏱️" variant="ghost" onPress={() => openExactAlarmSettings()} />
        <Muted>If reminders arrive late, allow exact alarms and turn off battery optimisation for this app.</Muted>
      </Card>

      <Card color={colors.mintSoft}>
        <H2>☁️ Backup</H2>
        <P>Your data lives only on this phone. Back it up to your own Google Drive (a private app folder) so you never lose it.</P>
        {driveConfigured() ? (
          <>
            {settings.backupAccount ? <Muted>Signed in as {settings.backupAccount}</Muted> : null}
            <Muted>
              {settings.lastBackupAt
                ? `Last backup ${formatDistanceToNow(new Date(settings.lastBackupAt), { addSuffix: true })}`
                : 'Not backed up yet'}
            </Muted>
            <Button title={busy === 'backup' ? 'Backing up…' : 'Back up now'} icon="⬆️" onPress={backup} disabled={!!busy} />
            <Button title={busy === 'restore' ? 'Restoring…' : 'Restore from Drive'} icon="⬇️" variant="soft" onPress={restore} disabled={!!busy} />
            <ToggleRow
              label="Auto-backup"
              hint="Quietly backs up when you open the app (at most twice a day)."
              value={settings.autoBackup}
              onChange={(autoBackup) => {
                if (autoBackup && !settings.backupAccount) {
                  run('backup', async () => {
                    await backupToDrive(true);
                    updateSettings({ autoBackup: true });
                  });
                } else updateSettings({ autoBackup });
              }}
            />
            {settings.backupAccount ? (
              <Button title="Sign out of Google" variant="ghost" onPress={() => run('signout', signOutGoogle)} disabled={!!busy} />
            ) : null}
          </>
        ) : (
          <Muted>Google Drive backup isn&apos;t configured in this build. Use the backup file below instead.</Muted>
        )}
        <Divider />
        <Button title="Save a backup file" icon="💾" variant="soft" onPress={() => run('export', exportToFile)} disabled={!!busy} />
        <Button title="Import a backup file" icon="📂" variant="ghost" onPress={importFile} disabled={!!busy} />
      </Card>

      <Card>
        <H2>💗 About</H2>
        <P>RaiseMyBaby · v{version}</P>
        <Muted>No accounts, no ads, no tracking. Growth charts use WHO Child Growth Standards.</Muted>
        <Disclaimer />
      </Card>
    </Screen>
  );
}
