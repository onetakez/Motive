import AsyncStorage from '@react-native-async-storage/async-storage';
import { HStack, Text, VStack } from '@expo/ui/swift-ui';
import { font, foregroundStyle, lineLimit, padding } from '@expo/ui/swift-ui/modifiers';
import { createLiveActivity } from 'expo-widgets';
import type { LiveProps } from './activity';

export type { LiveProps };

// The 'widget' function runs in the iOS widget extension: it cannot use outer variables.
const MotiveActivity = (props: LiveProps) => {
  'widget';
  return {
    banner: (
      <VStack alignment="leading" spacing={6} modifiers={[padding({ all: 16 })]}>
        <Text modifiers={[font({ size: 12, weight: 'semibold' }), foregroundStyle('#C2667F')]}>
          {'MOTIVE · ' + props.category}
        </Text>
        <Text modifiers={[font({ size: 17, weight: 'medium' }), lineLimit(3)]}>{props.quote}</Text>
      </VStack>
    ),
    compactLeading: <Text modifiers={[font({ size: 15, weight: 'heavy' }), foregroundStyle('#C2667F')]}>M</Text>,
    compactTrailing: <Text modifiers={[font({ size: 13, weight: 'semibold' }), lineLimit(1)]}>{props.short}</Text>,
    minimal: <Text modifiers={[font({ size: 13, weight: 'heavy' }), foregroundStyle('#C2667F')]}>M</Text>,
    expandedCenter: (
      <HStack>
        <Text modifiers={[font({ size: 12, weight: 'semibold' }), foregroundStyle('#C2667F')]}>{props.category}</Text>
      </HStack>
    ),
    expandedBottom: <Text modifiers={[font({ size: 16, weight: 'medium' }), lineLimit(3)]}>{props.quote}</Text>,
  };
};

const factory = createLiveActivity('MotiveActivity', MotiveActivity);
const STARTED = 'motive.liveStartedAt';

/** canStart must be true only while the app is in the foreground (an ActivityKit rule). */
export async function syncLiveActivity(on: boolean, props: LiveProps, canStart: boolean) {
  try {
    let active = factory.getInstances();
    const startedAt = Number(await AsyncStorage.getItem(STARTED)) || 0;
    const expiring = canStart && Date.now() - startedAt > 7 * 3600_000; // iOS ends activities after 8 h
    if (!on || expiring) {
      await Promise.all(active.map((a) => a.end('immediate')));
      active = [];
      if (!on) return true;
    }
    if (active.length) await Promise.all(active.map((a) => a.update(props)));
    else if (canStart) {
      factory.start(props, 'motive://'); // a tap opens the current quote
      await AsyncStorage.setItem(STARTED, String(Date.now()));
    }
    return true;
  } catch (e) {
    console.warn('Live Activity', e);
    return false;
  }
}
