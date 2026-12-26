export const C = {
  black: '#090909', charcoal: '#191919', graphite: '#292929', silver: '#A7A7A7',
  burgundy: '#641C32', darkBurgundy: '#3D101F', white: '#F2F0F0',
};
export const THEMES = {
  burgundy: { bg: [C.black, C.black, C.darkBurgundy], glow: C.burgundy, accent: C.burgundy },
  graphite: { bg: [C.black, C.charcoal, C.graphite], glow: '#4a4a4a', accent: C.burgundy },
  onyx: { bg: ['#000000', '#000000', C.black], glow: C.darkBurgundy, accent: C.burgundy },
} as const;
export type ThemeName = keyof typeof THEMES;
