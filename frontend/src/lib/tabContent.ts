import { Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** iOS 26 and up: the running workout rides in the tab bar's own accessory, on every tab. Elsewhere Home floats its bar. */
export const SYSTEM_ACCESSORY = Platform.OS === 'ios' && parseInt(String(Platform.Version), 10) >= 26;

/** Before the header has been measured. */
const HEADER_GUESS = 108;
/** Under the last item on iOS, on top of what the system adds for the tab bar. */
const END_GAP = 24;

/**
 * For the scroll view of a tab, whose content passes under a header laid over
 * it and under the tab bar. On iOS the system insets the content for the status
 * bar, the tab bar and its accessory, so only the rest is padding here: the
 * measured header without the status bar it already includes.
 *
 * The system finds the scroll view by going down the first view of each view:
 * it has to come first in the screen's root, and the root needs
 * `collapsable={false}`, or its children are not mounted inside it. Without
 * that the bar neither shrinks nor takes the list to the top.
 */
export function useTabContent(headerH: number) {
  const insets = useSafeAreaInsets();
  if (Platform.OS !== 'ios') return { insetAdjustment: undefined, padding: headerH ? { paddingTop: headerH } : null };
  return {
    insetAdjustment: 'automatic' as const,
    padding: { paddingTop: Math.max((headerH || HEADER_GUESS) - insets.top, 0), paddingBottom: END_GAP },
  };
}
