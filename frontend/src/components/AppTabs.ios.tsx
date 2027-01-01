/**
 * The tabs in the system's own tab bar: Liquid Glass from iOS 26, the plain bar
 * before it. Its shape, its movement, shrinking on scroll and going to the top
 * when the open tab is tapped are all the system's; the icons, the lettering
 * and the colours on it are ours.
 */
import { router, useFocusEffect } from 'expo-router';
import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { useCallback, useRef, useState } from 'react';
import { PixelRatio, StyleSheet, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { firstName } from '../domain/profiles';
import { t } from '../i18n';
import { profileNameLabel } from '../i18n/defaultLabels';
import { PROFILES_ENABLED, useActiveProfile } from '../lib/activeProfile';
import { refreshActiveWorkout, useActiveWorkoutBar } from '../lib/activeWorkoutBar';
import { color, font } from '../theme/tokens';
import { useThemed } from '../theme/ThemeProvider';
import { ProfileAvatar } from './ProfileAvatar';
import { ResumeAccessory } from './ResumeWorkoutBar';

/**
 * The icons of icons.tsx as images, which is all a system tab takes. Each is
 * 110 wide, clear either side of the 24 drawn: the bar is as wide as its items
 * up to what the screen holds, and nothing else makes it as wide as the cards.
 */
const ICON = { width: 110, height: 24 };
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

  // The initials as an image: drawn behind the tabs, where they cover it.
  const avatar = useRef<View>(null);
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const drawAvatar = () => {
    void captureRef(avatar, { format: 'png', result: 'data-uri' })
      .then(setAvatarUri)
      .catch(() => {});
  };

  return (
    <View style={styles.fill}>
      {who && (
        <View key={profile.initials} ref={avatar} collapsable={false} onLayout={drawAvatar} style={styles.avatar}>
          <ProfileAvatar profile={profile} size={24} variant="outline" tint="#000" />
        </View>
      )}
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
          <NativeTabs.Trigger.Icon
            src={who && avatarUri ? { uri: avatarUri, ...ICON, scale: PixelRatio.get() } : ICONS.profile}
            renderingMode="template"
          />
          <NativeTabs.Trigger.Label>{who ?? t('tabs.profile')}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
        {running && (
          <NativeTabs.BottomAccessory>
            <Accessory />
          </NativeTabs.BottomAccessory>
        )}
      </NativeTabs>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  avatar: { ...ICON, position: 'absolute', alignItems: 'center' },
});
