import { Tabs } from 'expo-router';

import { t } from '../i18n';
import { color } from '../theme/tokens';
import { useThemed } from '../theme/ThemeProvider';
import { TabBar } from './TabBar';

/** The tabs with the app's own floating bar: Android and the web. iOS has the system's, in AppTabs.ios.tsx. */
export function AppTabs() {
  useThemed();
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: color.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('tabs.home') }} />
      <Tabs.Screen name="history" options={{ title: t('tabs.history') }} />
      <Tabs.Screen name="profile" options={{ title: t('tabs.profile') }} />
    </Tabs>
  );
}
