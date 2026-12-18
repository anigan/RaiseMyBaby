import { Fredoka_500Medium, Fredoka_600SemiBold } from '@expo-google-fonts/fredoka';
import { Nunito_400Regular, Nunito_700Bold, useFonts } from '@expo-google-fonts/nunito';
import * as Notifications from 'expo-notifications';
import { Redirect, Stack, router, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAuth, watchAuth } from '@/services/auth';
import { initNotifications } from '@/services/notifications';
import { rescheduleAll } from '@/services/reminders';
import { startSync, stopSync, useSync } from '@/services/sync';
import { useStore } from '@/store';
import { colors, fonts } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

function useNotificationRouting(ready: boolean) {
  const lastHandled = useRef<string | null>(null);
  useEffect(() => {
    if (!ready) return;
    const go = (resp: Notifications.NotificationResponse | null) => {
      if (!resp) return;
      const id = resp.notification.request.identifier;
      if (lastHandled.current === id) return;
      lastHandled.current = id;
      const url = resp.notification.request.content.data?.url;
      if (typeof url === 'string' && url.startsWith('/')) router.push(url as never);
    };
    go(Notifications.getLastNotificationResponse());
    const sub = Notifications.addNotificationResponseReceivedListener(go);
    return () => sub.remove();
  }, [ready]);
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Fredoka_500Medium, Fredoka_600SemiBold, Nunito_400Regular, Nunito_700Bold });
  const hydrated = useStore((s) => s.hydrated);
  const onboarded = useStore((s) => s.settings.onboarded);
  const authInitializing = useAuth((s) => s.initializing);
  const uid = useAuth((s) => s.user?.uid);
  const syncPhase = useSync((s) => s.phase);
  const ready = (fontsLoaded || !!fontError) && hydrated && !authInitializing;
  const synced = !!uid && syncPhase === 'ready';
  const segments = useSegments();

  useEffect(() => watchAuth(), []);

  useEffect(() => {
    if (!hydrated) return;
    if (uid) startSync(uid).catch((e) => console.warn('Sync start failed', e));
    else stopSync();
  }, [hydrated, uid]);

  useEffect(() => {
    if (!ready) return;
    SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  useEffect(() => {
    if (!synced) return;
    initNotifications()
      .then(() => rescheduleAll())
      .catch((e) => console.warn('Reminder bootstrap failed', e));
  }, [synced]);

  useNotificationRouting(synced && onboarded);

  if (!ready) return null;
  if (uid && !synced) return <Restoring />;
  const inOnboarding = segments[0] === 'onboarding';
  const inSignIn = segments[0] === 'sign-in';
  const redirect = !uid
    ? inSignIn ? null : '/sign-in'
    : !onboarded
      ? inOnboarding ? null : '/onboarding'
      : inSignIn ? '/' : null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        {redirect ? <Redirect href={redirect} /> : null}
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.bg },
            headerShadowVisible: false,
            headerTitleStyle: { fontFamily: fonts.title, color: colors.text },
            headerTintColor: colors.primaryDark,
            contentStyle: { backgroundColor: colors.bg },
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="sign-in" options={{ headerShown: false, gestureEnabled: false, animation: 'fade' }} />
          <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
          <Stack.Screen name="feed" options={{ presentation: 'modal', title: 'Log a feed' }} />
          <Stack.Screen name="diaper" options={{ presentation: 'modal', title: 'Diaper change' }} />
          <Stack.Screen name="pump" options={{ presentation: 'modal', title: 'Pumping session' }} />
          <Stack.Screen name="topup" options={{ presentation: 'modal', title: 'Top-up calculator' }} />
          <Stack.Screen name="growth-entry" options={{ presentation: 'modal', title: 'Add measurement' }} />
          <Stack.Screen name="scan" options={{ presentation: 'modal', title: 'Read prescription' }} />
          <Stack.Screen name="vaccine" options={{ presentation: 'modal', title: 'Vaccination' }} />
          <Stack.Screen name="plan" options={{ presentation: 'modal', title: 'Feeding plan' }} />
          <Stack.Screen name="baby/[id]" options={{ title: 'Baby profile' }} />
          <Stack.Screen name="guide/[id]" options={{ title: 'Guide' }} />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/** Shown for a moment after signing in on a new phone while the account's data is fetched. */
function Restoring() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 32 }}>
      <Text style={{ fontSize: 64 }}>☁️</Text>
      <Text style={{ fontFamily: fonts.title, fontSize: 22, color: colors.text, textAlign: 'center' }}>Getting your data ready…</Text>
      <ActivityIndicator color={colors.primaryDark} size="large" />
    </View>
  );
}
