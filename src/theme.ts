export const C = {
  black: '#090909',
  charcoal: '#191919',
  graphite: '#292929',
  silver: '#A7A7A7',
  burgundy: '#641C32',
  darkBurgundy: '#3D101F',
  white: '#F2F0F0',
};

export const THEMES = {
  burgundy: {
    bg: ['#090909', '#090909', '#3D101F'],
    glow: '#641C32',
    accent: '#A83B5C',
  },
  graphite: {
    bg: ['#090909', '#191919', '#292929'],
    glow: '#4A4A4A',
    accent: '#A7A7A7',
  },
  onyx: {
    bg: ['#000000', '#080808', '#151515'],
    glow: '#641C32',
    accent: '#F2F0F0',
  },
  ocean: {
    bg: ['#050B16', '#0B1D32', '#123B56'],
    glow: '#167DA5',
    accent: '#36B6E5',
  },
  forest: {
    bg: ['#06110C', '#10251A', '#1B3B2A'],
    glow: '#287A4B',
    accent: '#65C98B',
  },
  violet: {
    bg: ['#10091A', '#211332', '#38204F'],
    glow: '#7444A5',
    accent: '#B58AE8',
  },
  rose: {
    bg: ['#170A10', '#321522', '#542337'],
    glow: '#A83B65',
    accent: '#F08AAE',
  },
  amber: {
    bg: ['#171006', '#30200C', '#513514'],
    glow: '#A66B20',
    accent: '#E8B45C',
  },
} as const;

export type ThemeName = keyof typeof THEMES;
