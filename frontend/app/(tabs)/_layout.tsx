import { useEffect, useLayoutEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from 'react-native';

import { AppTabs } from '../../src/components/AppTabs';
import { useActiveProfile } from '../../src/lib/activeProfile';
import { color } from '../../src/theme/tokens';
import { useThemed } from '../../src/theme/ThemeProvider';

/** The fade the new profile's screens come in with (spec P7). */
const SWITCH_FADE_MS = 180;

/**
 * How opaque the cover over the tabs is. It lifts after a profile switch; with
 * Reduce Motion on there is none. Runs before paint, so the remounted screens
 * never show uncovered first. A cover and not the tabs' own opacity: the
 * system's glass tab bar loses its glass for good when made under a clear view.
 */
function useSwitchFade(epoch: number): Animated.Value {
  const cover = useRef(new Animated.Value(0)).current;
  const reduceMotion = useRef(false);
  const shown = useRef(epoch);

  useEffect(() => {
    let alive = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((on) => {
      if (alive) reduceMotion.current = on;
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (on) => {
      reduceMotion.current = on;
    });
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);

  useLayoutEffect(() => {
    if (shown.current === epoch) return;
    shown.current = epoch;
    if (reduceMotion.current) {
      // None, even if a fade from the switch before was cut short.
      cover.setValue(0);
      return;
    }
    cover.setValue(1);
    const fade = Animated.timing(cover, {
      toValue: 0,
      duration: SWITCH_FADE_MS,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    });
    fade.start();
    return () => fade.stop();
  }, [epoch, cover]);

  return cover;
}

/**
 * Tabs render unconditionally — the pure on-device build has no auth gate.
 *
 * Keyed on the profile epoch (#117): a switch remounts every tab screen, so
 * none keeps the previous profile's data or scroll position.
 */
export default function TabsLayout() {
  useThemed();
  const { epoch } = useActiveProfile();
  const cover = useSwitchFade(epoch);
  return (
    <View style={{ flex: 1, backgroundColor: color.bg }}>
      <AppTabs key={epoch} />
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: cover, backgroundColor: color.bg }]} />
    </View>
  );
}
