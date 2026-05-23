/**
 * Shared Tailwind preset for all 4FEXELLENCE apps.
 *
 * Convention (enforced via review, not config):
 * - Use Tailwind ONLY for layout primitives: flex, grid, spacing, breakpoints.
 * - All visual styling (color, typography, hover/focus, animation) lives in
 *   co-located CSS Modules that read from CSS custom properties defined by
 *   @4fx/brand.
 * - shadcn/ui base components stay as-is; override their visuals in CSS Modules.
 *
 * Why not disable color/font utilities? shadcn/ui needs them to render its
 * baseline. We exclude them by discipline, not by tooling.
 */
/** @type {import('tailwindcss').Config} */
export default {
  content: [],
  darkMode: 'class',
  theme: {
    screens: {
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
    },
    extend: {
      spacing: {
        '4.5': '1.125rem',
        '13': '3.25rem',
        '15': '3.75rem',
      },
    },
  },
  plugins: [],
};
