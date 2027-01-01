/**
 * The tabs in the system's own tab bar: Liquid Glass from iOS 26, the plain bar
 * before it. Its shape, its movement, shrinking on scroll and going to the top
 * when the open tab is tapped are all the system's; the icons, the lettering
 * and the colours on it are ours.
 */
import { router, useFocusEffect } from 'expo-router';
import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { useCallback } from 'react';

import { firstName } from '../domain/profiles';
import { t } from '../i18n';
import { profileNameLabel } from '../i18n/defaultLabels';
import { PROFILES_ENABLED, useActiveProfile } from '../lib/activeProfile';
import { refreshActiveWorkout, useActiveWorkoutBar } from '../lib/activeWorkoutBar';
import { color, font } from '../theme/tokens';
import { useThemed } from '../theme/ThemeProvider';
import { ResumeAccessory } from './ResumeWorkoutBar';

/**
 * The icons of icons.tsx as images, which is all a system tab takes. Each is
 * 110 wide, clear either side of the 24 drawn: the bar is as wide as its items
 * up to what the screen holds, and nothing else makes it as wide as the cards.
 */
const ICONS = {
  home: require('../../assets/tabs/home.png'),
  history: require('../../assets/tabs/history.png'),
  profile: require('../../assets/tabs/profile.png'),
};
const LABEL = { fontFamily: font.titleSemi, fontSize: 10 };

function Accessory() {
  const workout = useActiveWorkoutBar();
  const inline = NativeTabs.BottomAccessory.usePlacement() === 'inline';
  if (!workout) return null;
  return (
    <ResumeAccessory
      name={workout.name}
      startedAt={workout.started_at}
      onPress={() => router.push(`/workout/${workout.id}`)}
      inline={inline}
    />
  );
}

export function AppTabs() {
  useThemed();
  const running = useActiveWorkoutBar() !== null;
  const { profile, count } = useActiveProfile();
  // With 2+ profiles the Profile tab says whose data this is (P5).
  const name = profileNameLabel(profile.name);
  const who = PROFILES_ENABLED && count > 1 ? firstName(name) || name : null;

  // The accessory is on every tab, so the running workout is read on coming
  // back to any of them, not only to Home.
  useFocusEffect(
    useCallback(() => {
      void refreshActiveWorkout();
    }, []),
  );

  return (
    <NativeTabs
      tintColor={color.accent}
      iconColor={{ default: color.text2, selected: color.accent }}
      labelStyle={{
        default: { ...LABEL, color: color.text2 },
        selected: { ...LABEL, color: color.accent },
      }}
      minimizeBehavior="onScrollDown"
      // A tab tapped before JS has heard of the one before it stays: the
      // late answer about the earlier tap would take the bar back to it.
      unstable_nativeProps={{ rejectStaleNavStateUpdates: true }}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon src={ICONS.home} renderingMode="template" />
        <NativeTabs.Trigger.Label>{t('tabs.home')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="history">
        <NativeTabs.Trigger.Icon src={ICONS.history} renderingMode="template" />
        <NativeTabs.Trigger.Label>{t('tabs.history')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile" accessibilityLabel={who ? t('tabs.profileWho', { name: who }) : undefined}>
        <NativeTabs.Trigger.Icon src={ICONS.profile} renderingMode="template" />
        <NativeTabs.Trigger.Label>{who ?? t('tabs.profile')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      {running && (
        <NativeTabs.BottomAccessory>
          <Accessory />
        </NativeTabs.BottomAccessory>
      )}
    </NativeTabs>
  );
}
