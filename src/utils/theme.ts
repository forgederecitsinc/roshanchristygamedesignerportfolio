import type { PastelTheme } from '../data/portfolio';

export interface ThemeClasses {
  surface: string;
  badge: string;
  border: string;
  accentText: string;
  dot: string;
}

/**
 * Soft pastel accent palette:
 * Gentle tinted surfaces, borders, and badges in Light and Dark modes
 * for a warm, approachable editorial feel.
 */
export const PASTEL_THEME: Record<PastelTheme, ThemeClasses> = {
  sky: {
    surface: 'bg-sky-50/75 hover:bg-sky-50 dark:bg-sky-950/20 dark:hover:bg-sky-950/30',
    badge: 'bg-sky-100/80 text-sky-800 border-sky-200/80 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-400/20',
    border: 'border-sky-200/80 hover:border-sky-300 dark:border-sky-400/15 dark:hover:border-sky-400/35',
    accentText: 'text-sky-600 dark:text-sky-400',
    dot: 'bg-sky-500 dark:bg-sky-400',
  },
  rose: {
    surface: 'bg-rose-50/75 hover:bg-rose-50 dark:bg-rose-950/20 dark:hover:bg-rose-950/30',
    badge: 'bg-rose-100/80 text-rose-800 border-rose-200/80 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-400/20',
    border: 'border-rose-200/80 hover:border-rose-300 dark:border-rose-400/15 dark:hover:border-rose-400/35',
    accentText: 'text-rose-600 dark:text-rose-400',
    dot: 'bg-rose-500 dark:bg-rose-400',
  },
  teal: {
    surface: 'bg-teal-50/75 hover:bg-teal-50 dark:bg-teal-950/20 dark:hover:bg-teal-950/30',
    badge: 'bg-teal-100/80 text-teal-800 border-teal-200/80 dark:bg-teal-500/10 dark:text-teal-300 dark:border-teal-400/20',
    border: 'border-teal-200/80 hover:border-teal-300 dark:border-teal-400/15 dark:hover:border-teal-400/35',
    accentText: 'text-teal-600 dark:text-teal-400',
    dot: 'bg-teal-500 dark:bg-teal-400',
  },
  amber: {
    surface: 'bg-amber-50/75 hover:bg-amber-50 dark:bg-amber-950/20 dark:hover:bg-amber-950/30',
    badge: 'bg-amber-100/80 text-amber-800 border-amber-200/80 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-400/20',
    border: 'border-amber-200/80 hover:border-amber-300 dark:border-amber-400/15 dark:hover:border-amber-400/35',
    accentText: 'text-amber-600 dark:text-amber-400',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  violet: {
    surface: 'bg-violet-50/75 hover:bg-violet-50 dark:bg-violet-950/20 dark:hover:bg-violet-950/30',
    badge: 'bg-violet-100/80 text-violet-800 border-violet-200/80 dark:bg-violet-500/10 dark:text-violet-300 dark:border-violet-400/20',
    border: 'border-violet-200/80 hover:border-violet-300 dark:border-violet-400/15 dark:hover:border-violet-400/35',
    accentText: 'text-violet-600 dark:text-violet-400',
    dot: 'bg-violet-500 dark:bg-violet-400',
  },
  emerald: {
    surface: 'bg-emerald-50/75 hover:bg-emerald-50 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/30',
    badge: 'bg-emerald-100/80 text-emerald-800 border-emerald-200/80 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-400/20',
    border: 'border-emerald-200/80 hover:border-emerald-300 dark:border-emerald-400/15 dark:hover:border-emerald-400/35',
    accentText: 'text-emerald-600 dark:text-emerald-400',
    dot: 'bg-emerald-500 dark:bg-emerald-400',
  },
};
