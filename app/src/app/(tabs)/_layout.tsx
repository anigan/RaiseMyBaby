import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { colors, fonts } from '@/theme';

const icon = (emoji: string) => ({ focused }: { focused: boolean }) => (
  <Text style={{ fontSize: focused ? 26 : 22, opacity: focused ? 1 : 0.6 }}>{emoji}</Text>
);

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primaryDark,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily: fonts.bodyBold, fontSize: 11 },
        tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.border, height: 64, paddingBottom: 8, paddingTop: 6 },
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
