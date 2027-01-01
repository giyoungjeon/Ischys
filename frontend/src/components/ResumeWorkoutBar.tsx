/**
 * Resume-workout bar — the floating "Workout in progress" pill from the Ischys
 * design (Home.dc.html, RESUME WORKOUT BAR). A blurred, accent-tinted glass bar
 * pinned above the tab bar; its clock ticks every second while mounted. From
 * iOS 26 the system's tab bar has a place for it: `ResumeAccessory`.
 */
import { t } from '../i18n';
import { workoutLabel } from '../i18n/defaultLabels';
import { BlurView } from 'expo-blur';
import { useEffect, useState } from 'react';

import { secondsSince } from '../lib/serverTime';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { accentA, color, font, themed, withAlpha } from '../theme/tokens';
import { textScale } from '../theme/textScale';
import { fmtClock } from './workout/types';
import { useThemed } from '../theme/ThemeProvider';

/**
 * The HTML pins this at `bottom: 104px` above a tab bar at `bottom: 22px` — a
 * 10dp gap. But TabBar lifts itself by the safe-area inset, so a fixed 104 tucks
 * under the tab bar on any device with a home indicator. Track it instead.
 * Inside an iOS tab the safe area already ends at the system's tab bar.
 */
const TAB_BAR_HEIGHT = 72;
const GAP_ABOVE_TAB_BAR = 10;

type Props = {
  name: string;
  /** ISO timestamp the workout started. The bar ticks its own clock. */
  startedAt: string;
  onPress: () => void;
};

/** Whole seconds elapsed since `startedAt`, clamped at >= 0. */
const elapsedSeconds = (startedAt: string): number => secondsSince(startedAt);

/** "Push Day · 12:34", counting on its own. */
function useSubtitle(name: string, startedAt: string): string {
  const [seconds, setSeconds] = useState(() => elapsedSeconds(startedAt));
  useEffect(() => {
    setSeconds(elapsedSeconds(startedAt));
    const id = setInterval(() => setSeconds(elapsedSeconds(startedAt)), 1000);
    return () => clearInterval(id);
  }, [startedAt]);
  return `${workoutLabel(name)} · ${fmtClock(seconds)}`;
}

/** The accent "Resume" button; the whole bar is what takes the press. */
function ResumePill({ round }: { round?: boolean }) {
  useThemed();
  return (
    <View style={[styles.pill, round && styles.pillRound]}>
      <Text maxFontSizeMultiplier={textScale.fixed} style={styles.pillLabel}>{t('resume.button')}</Text>
      <Svg width={13} height={13} viewBox="0 0 24 24">
        <Path
          d="M9 6l6 6-6 6"
          fill="none"
          stroke={color.accentFg}
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
    </View>
  );
}

/**
 * The same in the system tab bar's accessory, which brings its own glass, shape
 * and place. `inline`: the narrow one between the tabs of a shrunk bar.
 */
export function ResumeAccessory({ name, startedAt, onPress, inline }: Props & { inline: boolean }) {
  useThemed();
  const subtitle = useSubtitle(name, startedAt);
  return (
    <Pressable
      onPress={onPress}
      style={styles.accessory}
      accessibilityRole="button"
      accessibilityLabel={`${t('resume.title')}. ${subtitle}. ${t('resume.button')}`}
    >
      <View pointerEvents="none" style={styles.accessoryScrim} />
      <View pointerEvents="none" style={styles.accessoryTint} />
      <View style={styles.halo}>
        <View style={styles.dot} />
      </View>
      <View style={styles.middle}>
        {!inline && <Text maxFontSizeMultiplier={textScale.fixed} numberOfLines={1} style={styles.title}>{t('resume.title')}</Text>}
        <Text
          maxFontSizeMultiplier={textScale.fixed}
          numberOfLines={1}
          style={[styles.subtitle, styles.accessorySubtitle, inline && styles.subtitleInline]}
        >
          {subtitle}
        </Text>
      </View>
      {!inline && <ResumePill round />}
    </Pressable>
  );
}

export function ResumeWorkoutBar({ name, startedAt, onPress }: Props) {
  const scheme = useThemed();
  const subtitle = useSubtitle(name, startedAt);
  const insets = useSafeAreaInsets();
  // Mirrors TabBar's own `Math.max(insets.bottom, 12) + 10`.
  const tabBarTop = Platform.OS === 'ios' ? insets.bottom : Math.max(insets.bottom, 12) + 10 + TAB_BAR_HEIGHT;
  const bottom = tabBarTop + GAP_ABOVE_TAB_BAR;

  return (
    <View style={[styles.shadow, { bottom }]} pointerEvents="box-none">
      <Pressable onPress={onPress}>
        <BlurView intensity={20} tint={scheme} style={[styles.clip, Platform.OS === 'android' && styles.clipAndroid]}>
          <View style={styles.tint} />
          <View style={styles.row}>
            <View style={styles.halo}>
              <View style={styles.dot} />
            </View>
            <View style={styles.middle}>
              <Text maxFontSizeMultiplier={textScale.display} style={styles.title}>{t('resume.title')}</Text>
              <Text maxFontSizeMultiplier={textScale.display} style={styles.subtitle} numberOfLines={1} ellipsizeMode="tail">
                {subtitle}
              </Text>
            </View>
            <ResumePill />
          </View>
        </BlurView>
      </Pressable>
    </View>
  );
}

const styles = themed(() =>
  StyleSheet.create({
    // Outer wrapper carries the drop shadow (a clipped View cannot draw one).
    shadow: {
      position: 'absolute',
      left: 16,
      right: 16,
      zIndex: 29,
      borderRadius: 15,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 14 },
      shadowOpacity: 0.8,
      shadowRadius: 17,
      elevation: 12,
    },
    // Inner blur/clip layer.
    clip: {
      borderRadius: 15,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: accentA(0.4),
    },
    // Android's BlurView only tints; give the bar a solid base there so the
    // routine cards underneath do not read through it.
    clipAndroid: { backgroundColor: color.chromeSolid },
    tint: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: accentA(0.12) },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      paddingHorizontal: 14,
    },
    // 4px accent halo ring around the live dot (box-shadow: 0 0 0 4px).
    halo: {
      width: 17,
      height: 17,
      borderRadius: 8.5,
      backgroundColor: accentA(0.18),
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    dot: { width: 9, height: 9, borderRadius: 4.5, backgroundColor: color.accent },
    middle: { flex: 1, minWidth: 0 },
    title: {
      fontFamily: font.titleSemi,
      fontSize: 14,
      color: color.text1,
      letterSpacing: -0.14,
    },
    subtitle: {
      fontFamily: font.monoRegular,
      fontSize: 11.5,
      color: color.text2,
      marginTop: 1,
      fontVariant: ['tabular-nums'],
    },
    pill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      height: 34,
      paddingHorizontal: 15,
      borderRadius: 9,
      backgroundColor: color.accent,
      flexShrink: 0,
    },
    pillLabel: {
      fontFamily: font.displayBold,
      fontSize: 13,
      color: color.accentFg,
    },
    pillRound: { height: 32, borderRadius: 16 },
    accessory: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 14, paddingRight: 8 },
    // A start button passing behind lights the glass up in the accent; without
    // this, white text on it falls to 3:1 under the brighter accents.
    accessoryScrim: { ...StyleSheet.absoluteFill, backgroundColor: withAlpha(color.bg, 0.5) },
    accessoryTint: { ...StyleSheet.absoluteFill, backgroundColor: accentA(0.18) },
    // Full-strength for the same reason: grey cannot be read on a lit glass.
    accessorySubtitle: { color: color.text1 },
    subtitleInline: { marginTop: 0 },
  }),
);
