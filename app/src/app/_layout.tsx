import { Fredoka_500Medium, Fredoka_600SemiBold } from '@expo-google-fonts/fredoka';
import { Nunito_400Regular, Nunito_700Bold, useFonts } from '@expo-google-fonts/nunito';
import * as Notifications from 'expo-notifications';
import { Redirect, Stack, router, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { maybeAutoBackup } from '@/services/backup';
import { initNotifications } from '@/services/notifications';
import { rescheduleAll } from '@/services/reminders';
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
  const ready = (fontsLoaded || !!fontError) && hydrated;
  const segments = useSegments();

  useEffect(() => {
    if (!ready) return;
    SplashScreen.hideAsync().catch(() => {});
    initNotifications()
      .then(() => rescheduleAll())
      .catch((e) => console.warn('Reminder bootstrap failed', e));
    maybeAutoBackup();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'background') maybeAutoBackup();
    });
    return () => sub.remove();
  }, [ready]);

  useNotificationRouting(ready && onboarded);

  if (!ready) return null;
  const inOnboarding = segments[0] === 'onboarding';

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        {!onboarded && !inOnboarding ? <Redirect href="/onboarding" /> : null}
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
