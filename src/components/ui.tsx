import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode, useEffect, useRef } from 'react';
import { Animated, Platform, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { tap } from '../lib/haptics';
import { C, THEMES, ThemeName } from '../theme';

export type IconName = keyof typeof Ionicons.glyphMap;

/** Real Liquid Glass on iOS 26+, blur on older iOS, translucent panel on Android. */
export function Glass({ children, style }: { children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[s.shadow, style]}>
      <View style={StyleSheet.absoluteFill}>
        <View style={s.clip}>
          {isLiquidGlassAvailable() ? (
            <GlassView style={StyleSheet.absoluteFill} colorScheme="dark" />
          ) : Platform.OS === 'ios' ? (
            <BlurView style={StyleSheet.absoluteFill} tint="dark" intensity={40} />
          ) : (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(30,30,32,0.78)' }]} />
          )}
          <LinearGradient
            colors={['rgba(255,255,255,0.10)', 'rgba(255,255,255,0.02)', 'rgba(255,255,255,0.05)']}
            style={StyleSheet.absoluteFill}
          />
        </View>
      </View>
      {children}
    </View>
  );
}

export function Press({ onPress, children, style, label, selected }: {
  onPress: () => void; children: ReactNode; style?: StyleProp<ViewStyle>; label: string; selected?: boolean;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (v: number) => Animated.spring(scale, { toValue: v, useNativeDriver: true, speed: 30 }).start();
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }} hitSlop={6}
      onPressIn={() => to(0.94)} onPressOut={() => to(1)} onPress={() => { tap(); onPress(); }} style={style}
    >
      <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>
    </Pressable>
  );
}

export function IconButton({ icon, label, onPress, active }: {
  icon: IconName; label: string; onPress: () => void; active?: boolean;
}) {
  return (
    <Press label={label} onPress={onPress} selected={active}>
      <Glass style={[s.round, active && { backgroundColor: C.burgundy }]}>
        <Ionicons name={icon} size={22} color={C.white} />
      </Glass>
    </Press>
  );
}

export function Chips<T extends string | number>({ options, value, onChange }: {
  options: { value: T; label: string }[]; value: T; onChange: (v: T) => void;
}) {
  return (
    <View style={s.chips}>
      {options.map((o) => (
        <Press key={o.value} label={o.label} selected={o.value === value} onPress={() => onChange(o.value)}>
          <View style={[s.chip, o.value === value && s.chipOn]}>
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
    const step = (toValue: number) => Animated.timing(t, { toValue, duration: 9000, useNativeDriver: true });
    const loop = Animated.loop(Animated.sequence([step(1), step(0)]));
    loop.start();
    return () => loop.stop();
  }, [t]);
  const p = THEMES[theme];
  const x = t.interpolate({ inputRange: [0, 1], outputRange: [-30, 40] });
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient colors={p.bg} style={StyleSheet.absoluteFill} />
      {[1, 0.7, 0.45].map((k) => (
        <Animated.View
          key={k}
          style={{
            position: 'absolute', top: 260 - 190 * k, left: 190 - 190 * k, width: 380 * k, height: 380 * k,
            borderRadius: 190 * k, backgroundColor: p.glow, opacity: 0.09, transform: [{ translateX: x }],
          }}
        />
      ))}
    </View>
  );
}

export const s = StyleSheet.create({
  shadow: {
    borderRadius: 28, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.18)',
    boxShadow: '0px 14px 30px rgba(0,0,0,0.45)',
  },
  clip: { flex: 1, borderRadius: 28, overflow: 'hidden' },
  round: { width: 58, height: 58, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.07)' },
  chipOn: { backgroundColor: C.burgundy },
  text: { color: C.white, fontSize: 15 },
  dim: { color: C.silver, fontSize: 13, lineHeight: 19 },
  title: { color: C.white, fontSize: 34, fontWeight: '700', marginBottom: 18 },
  card: { padding: 18, gap: 12, marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  scroll: { padding: 20, paddingBottom: 140 },
});
