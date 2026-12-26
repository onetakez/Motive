
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode, useEffect, useRef } from 'react';
import {
  Animated,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { tap } from '../lib/haptics';
import { C, THEMES, ThemeName } from '../theme';

export type IconName = keyof typeof Ionicons.glyphMap;

/** Translucent glass-like panel with a soft highlight. */
export function Glass({
  children,
  style,
}: {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[s.shadow, style]}>
      <View style={StyleSheet.absoluteFill}>
        <View style={s.clip}>
          <View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: 'rgba(30,30,32,0.78)' },
            ]}
          />
          <LinearGradient
            colors={[
              'rgba(255,255,255,0.10)',
              'rgba(255,255,255,0.02)',
              'rgba(255,255,255,0.05)',
            ]}
            style={StyleSheet.absoluteFill}
          />
        </View>
      </View>
      {children}
    </View>
  );
}

/** Animated pressable button with haptic feedback. */
export function Press({
  onPress,
  children,
  style,
  label,
  selected,
}: {
  onPress: () => void;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  label: string;
  selected?: boolean;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  const pressIn = () => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 0.92,
        useNativeDriver: true,
        damping: 15,
        stiffness: 260,
        mass: 0.7,
      }),
      Animated.timing(opacity, {
        toValue: 0.82,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const pressOut = () => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
        damping: 12,
        stiffness: 220,
        mass: 0.7,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 130,
        useNativeDriver: true,
      }),
    ]).start();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      hitSlop={6}
      onPressIn={pressIn}
      onPressOut={pressOut}
      onPress={() => {
        tap();
        onPress();
      }}
      style={style}
    >
      <Animated.View
        style={{
          opacity,
          transform: [{ scale }],
        }}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

/** Round icon button. */
export function IconButton({
  icon,
  label,
  onPress,
  active,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  active?: boolean;
}) {
  return (
    <Press label={label} onPress={onPress} selected={active}>
      <Glass
        style={[
          s.round,
          active && { backgroundColor: C.burgundy },
        ]}
      >
        <Ionicons name={icon} size={22} color={C.white} />
      </Glass>
    </Press>
  );
}

/** Selectable chips. */
export function Chips<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={s.chips}>
      {options.map((o) => (
        <Press
          key={o.value}
          label={o.label}
          selected={o.value === value}
          onPress={() => onChange(o.value)}
        >
          <View
            style={[
              s.chip,
              o.value === value && s.chipOn,
            ]}
          >
            <Text style={s.text}>{o.label}</Text>
          </View>
        </Press>
      ))}
    </View>
  );
}

/** Background with a slowly breathing gradient glow. */
export function Ambient({ theme }: { theme: ThemeName }) {
  const t = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const step = (toValue: number) =>
      Animated.timing(t, {
        toValue,
        duration: 9000,
        useNativeDriver: true,
      });

    const loop = Animated.loop(
      Animated.sequence([step(1), step(0)])
    );

    loop.start();

    return () => loop.stop();
  }, [t]);

  const p = THEMES[theme];

  const x = t.interpolate({
    inputRange: [0, 1],
    outputRange: [-30, 40],
  });

  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      <LinearGradient
        colors={p.bg}
        style={StyleSheet.absoluteFill}
      />

      {[1, 0.7, 0.45].map((k) => (
        <Animated.View
          key={k}
          style={{
            position: 'absolute',
            top: 260 - 190 * k,
            left: 190 - 190 * k,
            width: 380 * k,
            height: 380 * k,
            borderRadius: 190 * k,
            backgroundColor: p.glow,
            opacity: 0.09,
            transform: [{ translateX: x }],
          }}
        />
      ))}
    </View>
  );
}

/** Shared styles. */
export const s = StyleSheet.create({
  shadow: {
    borderRadius: 28,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.18)',
    boxShadow: '0px 14px 30px rgba(0,0,0,0.45)',
  },

  clip: {
    flex: 1,
    borderRadius: 28,
    overflow: 'hidden',
  },

  round: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
  },

  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },

  chipOn: {
    backgroundColor: C.burgundy,
  },

  text: {
    color: C.white,
    fontSize: 15,
  },

  dim: {
    color: C.silver,
    fontSize: 13,
    lineHeight: 19,
  },

  title: {
    color: C.white,
    fontSize: 34,
    fontWeight: '700',
    marginBottom: 18,
  },

  card: {
    padding: 18,
    gap: 12,
    marginBottom: 12,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },

  scroll: {
    padding: 20,
    paddingBottom: 140,
  },
});
