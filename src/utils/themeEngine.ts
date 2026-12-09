import { PieceColor } from '../types/game';

export type ThemeId =
  | 'mint-breeze'
  | 'neon-night'
  | 'sunny-day'
  | 'dreamy-pastel'
  | 'royal-gold'
  | 'ocean-world'
  | 'forest-calm'
  | 'cyber-arcade';

export type ThemeMode = 'auto' | 'manual';

export interface ShapeColorSpec {
  name: string;
  hex: string;
  lightHex: string;
  darkHex: string;
  glow: string;
}

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  tagline: string;
  timeWindowLabel?: string;
  isLightSurface: boolean;
  vars: {
    '--theme-bg-base': string;
    '--theme-bg-gradient': string;
    '--theme-surface': string;
    '--theme-surface-elevated': string;
    '--theme-border': string;
    '--theme-text-primary': string;
    '--theme-text-secondary': string;
    '--theme-text-muted': string;
    '--theme-accent': string;
    '--theme-accent-text': string;
    '--theme-timer': string;
    '--theme-tile-bg': string;
    '--theme-tile-lip': string;
    '--theme-tile-highlight-bg': string;
    '--theme-tile-highlight-lip': string;
    '--theme-glow': string;
    '--theme-btn-primary-bg': string;
    '--theme-btn-primary-text': string;
    '--theme-btn-secondary-bg': string;
    '--theme-btn-secondary-text': string;
  };
  shapePalette: Record<PieceColor, ShapeColorSpec>;
  particlePalette: string[];
  winParticlePalette: string[];
  animDurationMs: number;
  previewSwatches: [string, string, string, string];
}

export const THEMES: Record<ThemeId, ThemeDefinition> = {
  'mint-breeze': {
    id: 'mint-breeze',
    name: 'Mint Breeze',
    tagline: 'Fresh mint green & crisp white morning clarity',
    timeWindowLabel: '05:00 – 11:00',
    isLightSurface: false,
    vars: {
      '--theme-bg-base': '#2e7c72',
      '--theme-bg-gradient': 'linear-gradient(180deg, #3b9388 0%, #2e7c72 52%, #1e5a52 100%)',
      '--theme-surface': 'rgba(22, 74, 67, 0.90)',
      '--theme-surface-elevated': 'rgba(36, 106, 97, 0.92)',
      '--theme-border': 'rgba(255, 255, 255, 0.16)',
      '--theme-text-primary': '#FFFFFF',
      '--theme-text-secondary': '#CCFBF1',
      '--theme-text-muted': 'rgba(204, 251, 241, 0.72)',
      '--theme-accent': '#2DD4BF',
      '--theme-accent-text': '#042F2E',
      '--theme-timer': '#FFD15C',
      '--theme-tile-bg': 'linear-gradient(165deg, #ffffff 0%, #f1f5f9 65%, #e2e8f0 100%)',
      '--theme-tile-lip': '#cbd5e1',
      '--theme-tile-highlight-bg': 'linear-gradient(165deg, #f0fdfa 0%, #ccfbf1 100%)',
      '--theme-tile-highlight-lip': '#2dd4bf',
      '--theme-glow': 'rgba(45, 212, 191, 0.35)',
      '--theme-btn-primary-bg': '#FBBF24',
      '--theme-btn-primary-text': '#0F172A',
      '--theme-btn-secondary-bg': 'rgba(255, 255, 255, 0.12)',
      '--theme-btn-secondary-text': '#FFFFFF',
    },
    shapePalette: {
      coral: { name: 'Coral Red', hex: '#FF7461', lightHex: '#FF988A', darkHex: '#D94B38', glow: 'rgba(255,116,97,0.5)' },
      amber: { name: 'Sunny Gold', hex: '#FFD056', lightHex: '#FFE18D', darkHex: '#D9A426', glow: 'rgba(255,208,86,0.5)' },
      sky: { name: 'Sky Cyan', hex: '#48D1FF', lightHex: '#8AE3FF', darkHex: '#1BA1D1', glow: 'rgba(72,209,255,0.5)' },
      emerald: { name: 'Mint Emerald', hex: '#34D399', lightHex: '#6EE7B7', darkHex: '#059669', glow: 'rgba(52,211,153,0.5)' },
      violet: { name: 'Electric Violet', hex: '#A78BFA', lightHex: '#C4B5FD', darkHex: '#7C3AED', glow: 'rgba(167,139,250,0.5)' },
      rose: { name: 'Hot Pink', hex: '#F472B6', lightHex: '#F9A8D4', darkHex: '#DB2777', glow: 'rgba(244,114,182,0.5)' },
      orange: { name: 'Tangerine', hex: '#FB923C', lightHex: '#FDBA74', darkHex: '#EA580C', glow: 'rgba(251,146,60,0.5)' },
      indigo: { name: 'Royal Indigo', hex: '#60A5FA', lightHex: '#93C5FD', darkHex: '#2563EB', glow: 'rgba(96,165,250,0.5)' },
    },
    particlePalette: ['#34D399', '#A7F3D0', '#48D1FF', '#FFD056', '#FFFFFF'],
    winParticlePalette: ['#FFD700', '#FBBF24', '#FEF08A', '#34D399', '#FFFFFF'],
    animDurationMs: 180,
    previewSwatches: ['#3b9388', '#246A61', '#FFFFFF', '#FFD15C'],
  },

  'neon-night': {
    id: 'neon-night',
    name: 'Neon Night',
    tagline: 'Deep dark navy with electric neon purple & cyan glow',
    timeWindowLabel: '20:00 – 05:00',
    isLightSurface: false,
    vars: {
      '--theme-bg-base': '#0B1026',
      '--theme-bg-gradient': 'linear-gradient(180deg, #111836 0%, #0B1026 55%, #060917 100%)',
      '--theme-surface': 'rgba(20, 28, 64, 0.88)',
      '--theme-surface-elevated': 'rgba(30, 41, 92, 0.92)',
      '--theme-border': 'rgba(168, 85, 247, 0.28)',
      '--theme-text-primary': '#F8FAFC',
      '--theme-text-secondary': '#E9D5FF',
      '--theme-text-muted': 'rgba(216, 180, 254, 0.72)',
      '--theme-accent': '#C084FC',
      '--theme-accent-text': '#090D16',
      '--theme-timer': '#38BDF8',
      '--theme-tile-bg': 'linear-gradient(165deg, #1E293B 0%, #151E32 65%, #0F172A 100%)',
      '--theme-tile-lip': '#334155',
      '--theme-tile-highlight-bg': 'linear-gradient(165deg, #3B0764 0%, #1E1B4B 100%)',
      '--theme-tile-highlight-lip': '#C084FC',
      '--theme-glow': 'rgba(192, 132, 252, 0.45)',
      '--theme-btn-primary-bg': '#A855F7',
      '--theme-btn-primary-text': '#FFFFFF',
      '--theme-btn-secondary-bg': 'rgba(168, 85, 247, 0.16)',
      '--theme-btn-secondary-text': '#F3E8FF',
    },
    shapePalette: {
      coral: { name: 'Neon Coral', hex: '#FF4D6D', lightHex: '#FF758F', darkHex: '#C9184A', glow: 'rgba(255,77,109,0.65)' },
      amber: { name: 'Cyber Gold', hex: '#FACC15', lightHex: '#FEF08A', darkHex: '#CA8A04', glow: 'rgba(250,204,21,0.65)' },
      sky: { name: 'Neon Blue', hex: '#00F0FF', lightHex: '#70F8FF', darkHex: '#00A8B5', glow: 'rgba(0,240,255,0.65)' },
      emerald: { name: 'Laser Mint', hex: '#10B981', lightHex: '#34D399', darkHex: '#047857', glow: 'rgba(16,185,129,0.65)' },
      violet: { name: 'Neon Purple', hex: '#C084FC', lightHex: '#E9D5FF', darkHex: '#9333EA', glow: 'rgba(192,132,252,0.65)' },
      rose: { name: 'Synth Magenta', hex: '#F43F5E', lightHex: '#FB7185', darkHex: '#BE123C', glow: 'rgba(244,63,94,0.65)' },
      orange: { name: 'Plasma Orange', hex: '#FB923C', lightHex: '#FDBA74', darkHex: '#C2410C', glow: 'rgba(251,146,60,0.65)' },
      indigo: { name: 'Electric Indigo', hex: '#6366F1', lightHex: '#818CF8', darkHex: '#4338CA', glow: 'rgba(99,102,241,0.65)' },
    },
    particlePalette: ['#00F0FF', '#C084FC', '#FF4D6D', '#FACC15', '#FFFFFF'],
    winParticlePalette: ['#FFD700', '#FACC15', '#00F0FF', '#C084FC', '#FFFFFF'],
    animDurationMs: 160,
    previewSwatches: ['#0B1026', '#1E293B', '#C084FC', '#00F0FF'],
  },

  'sunny-day': {
    id: 'sunny-day',
    name: 'Sunny Day',
    tagline: 'Radiant golden yellow, warm citrus orange & soft cream',
    timeWindowLabel: '11:00 – 17:00',
    isLightSurface: false,
    vars: {
      '--theme-bg-base': '#C25E12',
      '--theme-bg-gradient': 'linear-gradient(180deg, #E07A22 0%, #C86214 52%, #9A4409 100%)',
      '--theme-surface': 'rgba(133, 56, 8, 0.88)',
      '--theme-surface-elevated': 'rgba(163, 72, 12, 0.92)',
      '--theme-border': 'rgba(254, 243, 199, 0.22)',
      '--theme-text-primary': '#FFFBEB',
      '--theme-text-secondary': '#FDE68A',
      '--theme-text-muted': 'rgba(254, 243, 199, 0.78)',
      '--theme-accent': '#FBBF24',
      '--theme-accent-text': '#451A03',
      '--theme-timer': '#FEF08A',
      '--theme-tile-bg': 'linear-gradient(165deg, #FFFBEB 0%, #FEF3C7 65%, #FDE68A 100%)',
      '--theme-tile-lip': '#F59E0B',
      '--theme-tile-highlight-bg': 'linear-gradient(165deg, #FFFFFF 0%, #FEF08A 100%)',
      '--theme-tile-highlight-lip': '#EA580C',
      '--theme-glow': 'rgba(251, 191, 36, 0.42)',
      '--theme-btn-primary-bg': '#FEF08A',
      '--theme-btn-primary-text': '#451A03',
      '--theme-btn-secondary-bg': 'rgba(255, 251, 235, 0.16)',
      '--theme-btn-secondary-text': '#FFFBEB',
    },
    shapePalette: {
      coral: { name: 'Ruby Coral', hex: '#E11D48', lightHex: '#FB7185', darkHex: '#9F1239', glow: 'rgba(225,29,72,0.5)' },
      amber: { name: 'Sunburst Gold', hex: '#F59E0B', lightHex: '#FBBF24', darkHex: '#B45309', glow: 'rgba(245,158,11,0.5)' },
      sky: { name: 'Cerulean Blue', hex: '#0284C7', lightHex: '#38BDF8', darkHex: '#0369A1', glow: 'rgba(2,132,199,0.5)' },
      emerald: { name: 'Meadow Green', hex: '#10B981', lightHex: '#34D399', darkHex: '#047857', glow: 'rgba(16,185,129,0.5)' },
      violet: { name: 'Orchid Purple', hex: '#8B5CF6', lightHex: '#A78BFA', darkHex: '#5B21B6', glow: 'rgba(139,92,246,0.5)' },
      rose: { name: 'Hibiscus Pink', hex: '#EC4899', lightHex: '#F472B6', darkHex: '#9D174D', glow: 'rgba(236,72,153,0.5)' },
      orange: { name: 'Tangerine Zest', hex: '#EA580C', lightHex: '#FB923C', darkHex: '#9A3412', glow: 'rgba(234,88,12,0.5)' },
      indigo: { name: 'Cobalt Blue', hex: '#2563EB', lightHex: '#60A5FA', darkHex: '#1D4ED8', glow: 'rgba(37,99,235,0.5)' },
    },
    particlePalette: ['#FBBF24', '#FB923C', '#FEF08A', '#FFFBEB', '#F43F5E'],
    winParticlePalette: ['#FFD700', '#F59E0B', '#FEF08A', '#FFFFFF', '#FB923C'],
    animDurationMs: 180,
    previewSwatches: ['#E07A22', '#9A4409', '#FFFBEB', '#FBBF24'],
  },

  'dreamy-pastel': {
    id: 'dreamy-pastel',
    name: 'Dreamy Pastel',
    tagline: 'Soft twilight lavender, cotton-candy pink & pastel sky blue',
    timeWindowLabel: '17:00 – 20:00',
    isLightSurface: false,
    vars: {
      '--theme-bg-base': '#58427C',
      '--theme-bg-gradient': 'linear-gradient(180deg, #6E5494 0%, #58427C 52%, #3F2E5C 100%)',
      '--theme-surface': 'rgba(62, 44, 92, 0.88)',
      '--theme-surface-elevated': 'rgba(82, 60, 118, 0.92)',
      '--theme-border': 'rgba(245, 208, 254, 0.24)',
      '--theme-text-primary': '#FDF4FF',
      '--theme-text-secondary': '#F5D0FE',
      '--theme-text-muted': 'rgba(245, 208, 254, 0.75)',
      '--theme-accent': '#F472B6',
      '--theme-accent-text': '#3B0764',
      '--theme-timer': '#FDE047',
      '--theme-tile-bg': 'linear-gradient(165deg, #FFFFFF 0%, #FAF5FF 65%, #F3E8FF 100%)',
      '--theme-tile-lip': '#D8B4FE',
      '--theme-tile-highlight-bg': 'linear-gradient(165deg, #FDF2F8 0%, #FCE7F3 100%)',
      '--theme-tile-highlight-lip': '#F472B6',
      '--theme-glow': 'rgba(244, 114, 182, 0.4)',
      '--theme-btn-primary-bg': '#F9A8D4',
      '--theme-btn-primary-text': '#3B0764',
      '--theme-btn-secondary-bg': 'rgba(253, 244, 255, 0.15)',
      '--theme-btn-secondary-text': '#FDF4FF',
    },
    shapePalette: {
      coral: { name: 'Pastel Peach', hex: '#FB7185', lightHex: '#FDA4AF', darkHex: '#E11D48', glow: 'rgba(251,113,133,0.5)' },
      amber: { name: 'Lemon Cream', hex: '#FACC15', lightHex: '#FEF08A', darkHex: '#CA8A04', glow: 'rgba(250,204,21,0.5)' },
      sky: { name: 'Pastel Sky', hex: '#38BDF8', lightHex: '#7DD3FC', darkHex: '#0284C7', glow: 'rgba(56,189,248,0.5)' },
      emerald: { name: 'Seafoam Mint', hex: '#34D399', lightHex: '#6EE7B7', darkHex: '#059669', glow: 'rgba(52,211,153,0.5)' },
      violet: { name: 'Soft Lavender', hex: '#A855F7', lightHex: '#D8B4FE', darkHex: '#7E22CE', glow: 'rgba(168,85,247,0.5)' },
      rose: { name: 'Blossom Pink', hex: '#EC4899', lightHex: '#F9A8D4', darkHex: '#BE185D', glow: 'rgba(236,72,153,0.5)' },
      orange: { name: 'Apricot Glow', hex: '#FB923C', lightHex: '#FDBA74', darkHex: '#EA580C', glow: 'rgba(251,146,60,0.5)' },
      indigo: { name: 'Periwinkle', hex: '#6366F1', lightHex: '#A5B4FC', darkHex: '#4338CA', glow: 'rgba(99,102,241,0.5)' },
    },
    particlePalette: ['#F9A8D4', '#D8B4FE', '#7DD3FC', '#FEF08A', '#FFFFFF'],
    winParticlePalette: ['#FFD700', '#FDE047', '#F9A8D4', '#D8B4FE', '#FFFFFF'],
    animDurationMs: 210,
    previewSwatches: ['#6E5494', '#F9A8D4', '#7DD3FC', '#FAF5FF'],
  },

  'royal-gold': {
    id: 'royal-gold',
    name: 'Royal Gold',
    tagline: 'Opulent champagne gold, warm ivory cream & regal bronze',
    isLightSurface: false,
    vars: {
      '--theme-bg-base': '#3D2E14',
      '--theme-bg-gradient': 'linear-gradient(180deg, #54401C 0%, #3D2E14 55%, #261C0B 100%)',
      '--theme-surface': 'rgba(46, 34, 14, 0.90)',
      '--theme-surface-elevated': 'rgba(66, 49, 20, 0.94)',
      '--theme-border': 'rgba(253, 224, 71, 0.28)',
      '--theme-text-primary': '#FEFCE8',
      '--theme-text-secondary': '#FDE047',
      '--theme-text-muted': 'rgba(254, 240, 138, 0.72)',
      '--theme-accent': '#EAB308',
      '--theme-accent-text': '#1C1917',
      '--theme-timer': '#FDE047',
      '--theme-tile-bg': 'linear-gradient(165deg, #FFFBEB 0%, #FEF3C7 65%, #FDE68A 100%)',
      '--theme-tile-lip': '#D97706',
      '--theme-tile-highlight-bg': 'linear-gradient(165deg, #FFFFFF 0%, #FEF08A 100%)',
      '--theme-tile-highlight-lip': '#EAB308',
      '--theme-glow': 'rgba(234, 179, 8, 0.45)',
      '--theme-btn-primary-bg': '#FACC15',
      '--theme-btn-primary-text': '#1C1917',
      '--theme-btn-secondary-bg': 'rgba(250, 204, 21, 0.16)',
      '--theme-btn-secondary-text': '#FEFCE8',
    },
    shapePalette: {
      coral: { name: 'garnet Red', hex: '#DC2626', lightHex: '#F87171', darkHex: '#991B1B', glow: 'rgba(220,38,38,0.55)' },
      amber: { name: 'Imperial Gold', hex: '#D97706', lightHex: '#FBBF24', darkHex: '#92400E', glow: 'rgba(217,119,6,0.55)' },
      sky: { name: 'Sapphire', hex: '#0284C7', lightHex: '#38BDF8', darkHex: '#075985', glow: 'rgba(2,132,199,0.55)' },
      emerald: { name: 'Jade Crown', hex: '#059669', lightHex: '#34D399', darkHex: '#065F46', glow: 'rgba(5,150,105,0.55)' },
      violet: { name: 'Amethyst', hex: '#7C3AED', lightHex: '#A78BFA', darkHex: '#5B21B6', glow: 'rgba(124,58,237,0.55)' },
      rose: { name: 'Rose Quartz', hex: '#DB2777', lightHex: '#F472B6', darkHex: '#9D174D', glow: 'rgba(219,39,119,0.55)' },
      orange: { name: 'Topaz Bronze', hex: '#EA580C', lightHex: '#FB923C', darkHex: '#9A3412', glow: 'rgba(234,88,12,0.55)' },
      indigo: { name: 'Royal Lapis', hex: '#1D4ED8', lightHex: '#60A5FA', darkHex: '#1E3A8A', glow: 'rgba(29,78,216,0.55)' },
    },
    particlePalette: ['#FFD700', '#FDE047', '#F59E0B', '#FFFBEB', '#FFFFFF'],
    winParticlePalette: ['#FFD700', '#FACC15', '#FEF08A', '#D97706', '#FFFFFF'],
    animDurationMs: 190,
    previewSwatches: ['#54401C', '#261C0B', '#FACC15', '#FFFBEB'],
  },

  'ocean-world': {
    id: 'ocean-world',
    name: 'Ocean World',
    tagline: 'Luminous reef turquoise & deep abyssal marine blue',
    isLightSurface: false,
    vars: {
      '--theme-bg-base': '#0A3656',
      '--theme-bg-gradient': 'linear-gradient(180deg, #0E4D78 0%, #0A3656 52%, #062138 100%)',
      '--theme-surface': 'rgba(7, 38, 64, 0.90)',
      '--theme-surface-elevated': 'rgba(12, 58, 94, 0.92)',
      '--theme-border': 'rgba(56, 189, 248, 0.24)',
      '--theme-text-primary': '#F0F9FF',
      '--theme-text-secondary': '#BAE6FD',
      '--theme-text-muted': 'rgba(186, 230, 253, 0.72)',
      '--theme-accent': '#38BDF8',
      '--theme-accent-text': '#082F49',
      '--theme-timer': '#FDE047',
      '--theme-tile-bg': 'linear-gradient(165deg, #FFFFFF 0%, #E0F2FE 65%, #BAE6FD 100%)',
      '--theme-tile-lip': '#7DD3FC',
      '--theme-tile-highlight-bg': 'linear-gradient(165deg, #ECFEFF 0%, #A5F3FC 100%)',
      '--theme-tile-highlight-lip': '#06B6D4',
      '--theme-glow': 'rgba(56, 189, 248, 0.42)',
      '--theme-btn-primary-bg': '#22D3EE',
      '--theme-btn-primary-text': '#083344',
      '--theme-btn-secondary-bg': 'rgba(56, 189, 248, 0.15)',
      '--theme-btn-secondary-text': '#F0F9FF',
    },
    shapePalette: {
      coral: { name: 'Reef Coral', hex: '#FF6B6B', lightHex: '#FF9E9E', darkHex: '#D64545', glow: 'rgba(255,107,107,0.5)' },
      amber: { name: 'Starfish Gold', hex: '#FBBF24', lightHex: '#FDE68A', darkHex: '#D97706', glow: 'rgba(251,191,36,0.5)' },
      sky: { name: 'Lagoon Aqua', hex: '#06B6D4', lightHex: '#22D3EE', darkHex: '#0E7490', glow: 'rgba(6,182,212,0.5)' },
      emerald: { name: 'Kelp Emerald', hex: '#10B981', lightHex: '#34D399', darkHex: '#047857', glow: 'rgba(16,185,129,0.5)' },
      violet: { name: 'Sea Anemone', hex: '#8B5CF6', lightHex: '#A78BFA', darkHex: '#6D28D9', glow: 'rgba(139,92,246,0.5)' },
      rose: { name: 'Pearl Pink', hex: '#F472B6', lightHex: '#F9A8D4', darkHex: '#DB2777', glow: 'rgba(244,114,182,0.5)' },
      orange: { name: 'Clownfish Orange', hex: '#F97316', lightHex: '#FB923C', darkHex: '#C2410C', glow: 'rgba(249,115,22,0.5)' },
      indigo: { name: 'Mariner Blue', hex: '#2563EB', lightHex: '#60A5FA', darkHex: '#1E40AF', glow: 'rgba(37,99,235,0.5)' },
    },
    particlePalette: ['#22D3EE', '#38BDF8', '#A5F3FC', '#FDE047', '#FFFFFF'],
    winParticlePalette: ['#FFD700', '#FDE047', '#22D3EE', '#38BDF8', '#FFFFFF'],
    animDurationMs: 200,
    previewSwatches: ['#0E4D78', '#062138', '#22D3EE', '#E0F2FE'],
  },

  'forest-calm': {
    id: 'forest-calm',
    name: 'Forest Calm',
    tagline: 'Mossy woodland green, warm cedar earth & natural stone',
    isLightSurface: false,
    vars: {
      '--theme-bg-base': '#1F3B28',
      '--theme-bg-gradient': 'linear-gradient(180deg, #2B4F36 0%, #1F3B28 55%, #132619 100%)',
      '--theme-surface': 'rgba(23, 46, 30, 0.90)',
      '--theme-surface-elevated': 'rgba(34, 66, 44, 0.92)',
      '--theme-border': 'rgba(167, 243, 208, 0.20)',
      '--theme-text-primary': '#ECFDF5',
      '--theme-text-secondary': '#A7F3D0',
      '--theme-text-muted': 'rgba(167, 243, 208, 0.72)',
      '--theme-accent': '#4ADE80',
      '--theme-accent-text': '#052E16',
      '--theme-timer': '#FBBF24',
      '--theme-tile-bg': 'linear-gradient(165deg, #FAF8F5 0%, #F0ECE1 65%, #E4DEC9 100%)',
      '--theme-tile-lip': '#C7BFA7',
      '--theme-tile-highlight-bg': 'linear-gradient(165deg, #ECFDF5 0%, #D1FAE5 100%)',
      '--theme-tile-highlight-lip': '#10B981',
      '--theme-glow': 'rgba(74, 222, 128, 0.38)',
      '--theme-btn-primary-bg': '#4ADE80',
      '--theme-btn-primary-text': '#052E16',
      '--theme-btn-secondary-bg': 'rgba(236, 253, 245, 0.14)',
      '--theme-btn-secondary-text': '#ECFDF5',
    },
    shapePalette: {
      coral: { name: 'Autumn Berry', hex: '#E15B4C', lightHex: '#F28477', darkHex: '#B3392B', glow: 'rgba(225,91,76,0.5)' },
      amber: { name: 'Amber Sap', hex: '#EAB308', lightHex: '#FACC15', darkHex: '#A16207', glow: 'rgba(234,179,8,0.5)' },
      sky: { name: 'Stream Blue', hex: '#0EA5E9', lightHex: '#38BDF8', darkHex: '#0369A1', glow: 'rgba(14,165,233,0.5)' },
      emerald: { name: 'Fern Leaf', hex: '#16A34A', lightHex: '#4ADE80', darkHex: '#15803D', glow: 'rgba(22,163,74,0.5)' },
      violet: { name: 'Wild Heather', hex: '#9333EA', lightHex: '#C084FC', darkHex: '#6B21A8', glow: 'rgba(147,51,234,0.5)' },
      rose: { name: 'Briar Rose', hex: '#E11D48', lightHex: '#FB7185', darkHex: '#9F1239', glow: 'rgba(225,29,72,0.5)' },
      orange: { name: 'Terracotta', hex: '#D97706', lightHex: '#F59E0B', darkHex: '#92400E', glow: 'rgba(217,119,6,0.5)' },
      indigo: { name: 'Slate Brook', hex: '#3B82F6', lightHex: '#60A5FA', darkHex: '#1D4ED8', glow: 'rgba(59,130,246,0.5)' },
    },
    particlePalette: ['#4ADE80', '#A7F3D0', '#FACC15', '#F0ECE1', '#E15B4C'],
    winParticlePalette: ['#FFD700', '#FACC15', '#4ADE80', '#ECFDF5', '#FFFFFF'],
    animDurationMs: 210,
    previewSwatches: ['#2B4F36', '#132619', '#4ADE80', '#F0ECE1'],
  },

  'cyber-arcade': {
    id: 'cyber-arcade',
    name: 'Cyber Arcade',
    tagline: 'Pitch black obsidian, electric arcade blue & high-voltage neon',
    isLightSurface: false,
    vars: {
      '--theme-bg-base': '#05070B',
      '--theme-bg-gradient': 'linear-gradient(180deg, #0B111E 0%, #05070B 60%, #020305 100%)',
      '--theme-surface': 'rgba(12, 18, 32, 0.92)',
      '--theme-surface-elevated': 'rgba(17, 26, 46, 0.95)',
      '--theme-border': 'rgba(0, 240, 255, 0.32)',
      '--theme-text-primary': '#FFFFFF',
      '--theme-text-secondary': '#67E8F9',
      '--theme-text-muted': 'rgba(103, 232, 249, 0.72)',
      '--theme-accent': '#00F0FF',
      '--theme-accent-text': '#020617',
      '--theme-timer': '#39FF14',
      '--theme-tile-bg': 'linear-gradient(165deg, #111827 0%, #0B0F19 65%, #070A12 100%)',
      '--theme-tile-lip': '#00F0FF',
      '--theme-tile-highlight-bg': 'linear-gradient(165deg, #083344 0%, #0F172A 100%)',
      '--theme-tile-highlight-lip': '#39FF14',
      '--theme-glow': 'rgba(0, 240, 255, 0.55)',
      '--theme-btn-primary-bg': '#00F0FF',
      '--theme-btn-primary-text': '#020617',
      '--theme-btn-secondary-bg': 'rgba(0, 240, 255, 0.14)',
      '--theme-btn-secondary-text': '#67E8F9',
    },
    shapePalette: {
      coral: { name: 'Arcade Laser', hex: '#FF0055', lightHex: '#FF4D88', darkHex: '#B8003D', glow: 'rgba(255,0,85,0.75)' },
      amber: { name: 'Coin Gold', hex: '#FFE600', lightHex: '#FFF066', darkHex: '#CCB800', glow: 'rgba(255,230,0,0.75)' },
      sky: { name: 'Electric Blue', hex: '#00F0FF', lightHex: '#80F8FF', darkHex: '#00A8B5', glow: 'rgba(0,240,255,0.75)' },
      emerald: { name: 'Acid Green', hex: '#39FF14', lightHex: '#7CFF64', darkHex: '#24B809', glow: 'rgba(57,255,20,0.75)' },
      violet: { name: 'Hyper Violet', hex: '#BC13FE', lightHex: '#D56BFF', darkHex: '#8306B5', glow: 'rgba(188,19,254,0.75)' },
      rose: { name: 'Neon Pink', hex: '#FF10F0', lightHex: '#FF70F6', darkHex: '#B800AD', glow: 'rgba(255,16,240,0.75)' },
      orange: { name: 'Blaster Orange', hex: '#FF6600', lightHex: '#FF944D', darkHex: '#CC5200', glow: 'rgba(255,102,0,0.75)' },
      indigo: { name: 'Vector Cyan', hex: '#0077FF', lightHex: '#4DA0FF', darkHex: '#0055B8', glow: 'rgba(0,119,255,0.75)' },
    },
    particlePalette: ['#00F0FF', '#39FF14', '#FF0055', '#FFE600', '#BC13FE'],
    winParticlePalette: ['#FFD700', '#FFE600', '#39FF14', '#00F0FF', '#FFFFFF'],
    animDurationMs: 140,
    previewSwatches: ['#05070B', '#00F0FF', '#39FF14', '#FF0055'],
  },
};

export const THEME_LIST: ThemeDefinition[] = Object.values(THEMES);

/**
 * Returns the automatic theme ID corresponding to the device's local hour (0-23):
 * - 05:00–11:00 -> Mint Breeze
 * - 11:00–17:00 -> Sunny Day
 * - 17:00–20:00 -> Dreamy Pastel
 * - 20:00–05:00 -> Neon Night
 */
export function getAutoThemeForLocalTime(date: Date = new Date()): ThemeId {
  const hour = date.getHours();
  if (hour >= 5 && hour < 11) {
    return 'mint-breeze';
  }
  if (hour >= 11 && hour < 17) {
    return 'sunny-day';
  }
  if (hour >= 17 && hour < 20) {
    return 'dreamy-pastel';
  }
  return 'neon-night';
}
