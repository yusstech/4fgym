/**
 * 4FEXELLENCE brand tokens — gym variant (v1).
 *
 * Aesthetic: modern + energetic, references Apple Fitness+ and Nike Training
 * Club. Dark base, vibrant accent, large editorial typography, motion-led.
 *
 * Hotel (v2) will override these tokens for a more premium / warmer feel
 * while reusing the same token *shape* so the UI package stays portable.
 */

export type ColorScale = {
  50: string;
  100: string;
  200: string;
  300: string;
  400: string;
  500: string;
  600: string;
  700: string;
  800: string;
  900: string;
  950: string;
};

export type MotionPreset = {
  duration: string;
  easing: string;
};

export const tokens = {
  color: {
    // Neutral — primary surface colour (dark by default)
    neutral: {
      50: '#fafafa',
      100: '#f4f4f5',
      200: '#e4e4e7',
      300: '#d4d4d8',
      400: '#a1a1aa',
      500: '#71717a',
      600: '#52525b',
      700: '#3f3f46',
      800: '#27272a',
      900: '#18181b',
      950: '#09090b',
    } satisfies ColorScale,
    // Accent — vibrant energy. Electric lime/yellow inspired by Nike + Apple Fitness rings
    accent: {
      50: '#f7fee7',
      100: '#ecfccb',
      200: '#d9f99d',
      300: '#bef264',
      400: '#a3e635',
      500: '#84cc16',
      600: '#65a30d',
      700: '#4d7c0f',
      800: '#3f6212',
      900: '#365314',
      950: '#1a2e05',
    } satisfies ColorScale,
    // Hot — used for primary CTAs, streaks, "live" states
    hot: {
      50: '#fff1f2',
      100: '#ffe4e6',
      200: '#fecdd3',
      300: '#fda4af',
      400: '#fb7185',
      500: '#f43f5e',
      600: '#e11d48',
      700: '#be123c',
      800: '#9f1239',
      900: '#881337',
      950: '#4c0519',
    } satisfies ColorScale,
    success: '#22c55e',
    warning: '#f59e0b',
    danger: '#ef4444',
    info: '#3b82f6',
  },

  font: {
    family: {
      // Apple-Fitness-style: a confident sans for everything, with a display weight for headlines
      sans: '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif',
      display: '"Inter Display", "Inter", system-ui, sans-serif',
      mono: '"JetBrains Mono", ui-monospace, monospace',
    },
    size: {
      xs: '0.75rem',     // 12
      sm: '0.875rem',    // 14
      base: '1rem',      // 16
      lg: '1.125rem',    // 18
      xl: '1.25rem',     // 20
      '2xl': '1.5rem',   // 24
      '3xl': '1.875rem', // 30
      '4xl': '2.25rem',  // 36
      '5xl': '3rem',     // 48
      '6xl': '3.75rem',  // 60
      '7xl': '4.5rem',   // 72
      '8xl': '6rem',     // 96 — big editorial hero
      '9xl': '8rem',     // 128
    },
    weight: {
      regular: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
      black: 900,
    },
    leading: {
      tight: 1.05,
      snug: 1.2,
      normal: 1.5,
      relaxed: 1.65,
    },
    tracking: {
      tight: '-0.04em',
      normal: '0',
      wide: '0.02em',
      wider: '0.08em',
    },
  },

  radius: {
    none: '0',
    sm: '0.25rem',
    md: '0.5rem',
    lg: '0.75rem',
    xl: '1rem',
    '2xl': '1.5rem',
    full: '9999px',
  },

  space: {
    0: '0',
    1: '0.25rem',
    2: '0.5rem',
    3: '0.75rem',
    4: '1rem',
    5: '1.25rem',
    6: '1.5rem',
    8: '2rem',
    10: '2.5rem',
    12: '3rem',
    16: '4rem',
    20: '5rem',
    24: '6rem',
    32: '8rem',
  },

  shadow: {
    sm: '0 1px 2px rgba(0, 0, 0, 0.4)',
    md: '0 4px 12px rgba(0, 0, 0, 0.35)',
    lg: '0 12px 32px rgba(0, 0, 0, 0.45)',
    glow: '0 0 32px rgba(163, 230, 53, 0.35)', // accent glow for hovers
  },

  motion: {
    fast: {
      duration: '120ms',
      easing: 'cubic-bezier(0.32, 0.72, 0, 1)',
    } satisfies MotionPreset,
    base: {
      duration: '240ms',
      easing: 'cubic-bezier(0.32, 0.72, 0, 1)',
    } satisfies MotionPreset,
    slow: {
      duration: '480ms',
      easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
    } satisfies MotionPreset,
    spring: {
      duration: '650ms',
      easing: 'cubic-bezier(0.22, 1.36, 0.36, 1)',
    } satisfies MotionPreset,
  },

  layout: {
    maxContent: '1280px',
    maxText: '64ch',
    navHeight: '4.5rem',
  },
} as const;

export type Tokens = typeof tokens;
