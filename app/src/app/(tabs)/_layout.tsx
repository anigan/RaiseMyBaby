import { Tabs } from 'expo-router';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radius } from '@/theme';

const icon = (emoji: string) => ({ focused }: { focused: boolean }) => (
  <View
    style={{
      width: 48,
      height: 30,
      borderRadius: radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: focused ? colors.primarySoft : 'transparent',
    }}
  >
    <Text style={{ fontSize: focused ? 21 : 19, opacity: focused ? 1 : 0.55 }}>{emoji}</Text>
  </View>
);

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primaryDark,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily: fonts.bodyBold, fontSize: 11 },
        tabBarLabelPosition: 'below-icon',
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopWidth: 0,
          height: 62 + insets.bottom,
          paddingBottom: 8 + insets.bottom,
          paddingTop: 8,
          shadowColor: colors.primaryDark,
          shadowOpacity: 0.08,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: -2 },
          elevation: 12,
        },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: icon('🏠') }} />
      <Tabs.Screen name="history" options={{ title: 'History', tabBarIcon: icon('📖') }} />
      <Tabs.Screen name="growth" options={{ title: 'Growth', tabBarIcon: icon('📈') }} />
      <Tabs.Screen name="vaccines" options={{ title: 'Health', tabBarIcon: icon('🩺') }} />
      <Tabs.Screen name="guide" options={{ title: 'Guide', tabBarIcon: icon('📚') }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: icon('⚙️') }} />
    </Tabs>
  );
}
