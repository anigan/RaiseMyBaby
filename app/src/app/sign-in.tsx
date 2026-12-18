import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { GoogleButton } from '@/components/GoogleButton';
import { Card, H1, Muted, P, Screen } from '@/components/ui';
import { SignInCancelled, signInWithGoogle } from '@/services/auth';
import { colors, fonts, radius, space } from '@/theme';

const PERKS: [string, string, string][] = [
  ['☁️', 'Safe in the cloud', 'Every feed, diaper and measurement is saved to your account.'],
  ['📱', 'Switch phones freely', 'Sign in on a new phone and everything is right there.'],
  ['✈️', 'Works offline', 'Log at 3 am with no signal — it syncs when you are back online.'],
];

export default function SignIn() {
  const [busy, setBusy] = useState(false);

  const signIn = async () => {
    setBusy(true);
    try {
      await signInWithGoogle();
      // The root layout takes it from here once Firebase reports the new user.
    } catch (e) {
      if (!(e instanceof SignInCancelled)) Alert.alert('Could not sign in', (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen edges={['top', 'bottom']} style={{ flexGrow: 1, justifyContent: 'center', gap: space.lg }}>
      <View style={{ alignItems: 'center', gap: space.sm }}>
        <View style={{ width: 132, height: 132, borderRadius: 66, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 68 }}>👶</Text>
        </View>
        <H1 style={{ textAlign: 'center', marginTop: space.sm }}>RaiseMyBaby</H1>
        <Muted style={{ textAlign: 'center', fontSize: 16 }}>Feeds, diapers, growth & vaccines — all in one cosy place.</Muted>
      </View>

      <Card style={{ gap: space.md }}>
        {PERKS.map(([emoji, title, text]) => (
          <View key={title} style={{ flexDirection: 'row', gap: space.md, alignItems: 'flex-start' }}>
            <View style={{ width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 20 }}>{emoji}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: 16, color: colors.text }}>{title}</Text>
              <Muted>{text}</Muted>
            </View>
          </View>
        ))}
      </Card>

      <GoogleButton onPress={signIn} busy={busy} />
      <P style={{ textAlign: 'center', fontSize: 13, color: colors.muted, lineHeight: 18 }}>
        Your data is private to your Google account. No ads, no tracking.
      </P>
    </Screen>
  );
}
