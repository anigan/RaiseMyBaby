import Constants from 'expo-constants';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { UnitsPicker } from '@/components/UnitsPicker';
import { BabyAvatar, Button, Card, Disclaimer, H1, H2, Muted, P, Screen, tap } from '@/components/ui';
import { actualAgeDays, describeAge } from '@/lib/age';
import { openExactAlarmSettings } from '@/services/alarm';
import { SyncBadge } from '@/components/SyncBadge';
import { deleteAccount, hasUnsyncedChanges, signOut } from '@/services/account';
import { SignInCancelled, useAuth } from '@/services/auth';
import { exportToFile, importFromFile } from '@/services/backup';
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
  const user = useAuth((s) => s.user);

  useEffect(() => {
    scheduledCount().then(setPending).catch(() => undefined);
  }, []);

  const run = async (label: string, fn: () => Promise<void>) => {
    if (busy) return;
    setBusy(label);
    try {
      await fn();
    } catch (e) {
      if (!(e instanceof SignInCancelled)) Alert.alert('Something went wrong', errMsg(e));
    } finally {
      setBusy(undefined);
    }
  };

  const confirmSignOut = () => {
    const unsynced = hasUnsyncedChanges();
    Alert.alert(
      'Sign out?',
      unsynced
        ? 'Some recent changes have not reached the cloud yet. If you sign out now they will be lost. Connect to the internet and wait for "Synced" first.'
        : 'Your data stays safe in your account. Sign in again on any phone to get it back.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: unsynced ? 'Sign out anyway' : 'Sign out', style: 'destructive', onPress: () => run('signout', signOut) },
      ],
    );
  };

  const confirmDelete = () =>
    Alert.alert(
      'Delete your account?',
      'This permanently deletes every baby, log, photo and setting from the cloud and this phone. It cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete everything',
          style: 'destructive',
          onPress: () =>
            run('delete', async () => {
              await deleteAccount();
              Alert.alert('Account deleted', 'All of your data has been removed.');
            }),
        },
      ],
    );

  const importFile = () =>
    Alert.alert('Import a backup file?', 'This replaces everything in your account with the contents of the file.', [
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

      {user ? (
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            {user.photoURL ? (
              <Image source={{ uri: user.photoURL }} style={{ width: 52, height: 52, borderRadius: 26 }} contentFit="cover" />
            ) : (
              <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: fonts.title, fontSize: 22, color: colors.primaryDark }}>
                  {(user.name ?? user.email ?? '?').slice(0, 1).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: 17, color: colors.text }} numberOfLines={1}>{user.name ?? 'Signed in'}</Text>
              {user.email ? <Muted numberOfLines={1}>{user.email}</Muted> : null}
            </View>
            <SyncBadge />
          </View>
          <Muted style={{ marginTop: space.md }}>
            Your data syncs to your Google account automatically. Sign in on another phone and everything comes back.
          </Muted>
          <Button title={busy === 'signout' ? 'Signing out…' : 'Sign out'} variant="ghost" onPress={confirmSignOut} disabled={!!busy} style={{ marginTop: space.md }} />
        </Card>
      ) : null}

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
        <H2>🗂️ Your data</H2>
        <Muted>Keep an extra copy as a file, or bring in a file saved by an older version of the app.</Muted>
        <Button title={busy === 'export' ? 'Preparing…' : 'Save a copy as a file'} icon="💾" variant="soft" color={colors.white} onPress={() => run('export', exportToFile)} disabled={!!busy} style={{ marginTop: space.sm }} />
        <Button title="Import a backup file" icon="📂" variant="ghost" onPress={importFile} disabled={!!busy} />
      </Card>

      <Card>
        <H2>💗 About</H2>
        <P>RaiseMyBaby · v{version}</P>
        <Muted>No ads, no tracking. Your data is private to your account. Growth charts use WHO Child Growth Standards.</Muted>
        <Disclaimer />
      </Card>

      {user ? (
        <Button
          title={busy === 'delete' ? 'Deleting…' : 'Delete account and all data'}
          variant="ghost"
          onPress={confirmDelete}
          disabled={!!busy}
          textColor={colors.danger}
          style={{ borderColor: colors.danger + '66' }}
        />
      ) : null}
    </Screen>
  );
}
