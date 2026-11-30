import type { PastelTheme } from '../data/portfolio';

export interface ThemeClasses {
  surface: string;
  badge: string;
  border: string;
  accentText: string;
  dot: string;
}

/**
 * Minimal architectural monochrome + surgical accent palette:
 * Clean hairline surfaces in Light (#FFFFFF) and Dark (#111114) with
 * restrained semantic color dots and crisp hover border transitions.
 */
export const PASTEL_THEME: Record<PastelTheme, ThemeClasses> = {
  sky: {
    surface: 'bg-white/90 hover:bg-white dark:bg-[#111114]/90 dark:hover:bg-[#16161A]',
    badge: 'bg-zinc-100/80 text-zinc-700 border-zinc-200 dark:bg-white/[0.04] dark:text-zinc-300 dark:border-white/10',
    border: 'border-zinc-200/90 hover:border-zinc-400 dark:border-white/[0.08] dark:hover:border-white/25',
    accentText: 'text-blue-600 dark:text-blue-400',
    dot: 'bg-blue-500 dark:bg-blue-400',
  },
  rose: {
    surface: 'bg-white/90 hover:bg-white dark:bg-[#111114]/90 dark:hover:bg-[#16161A]',
    badge: 'bg-zinc-100/80 text-zinc-700 border-zinc-200 dark:bg-white/[0.04] dark:text-zinc-300 dark:border-white/10',
    border: 'border-zinc-200/90 hover:border-zinc-400 dark:border-white/[0.08] dark:hover:border-white/25',
    accentText: 'text-rose-600 dark:text-rose-400',
    dot: 'bg-rose-500 dark:bg-rose-400',
  },
  teal: {
    surface: 'bg-white/90 hover:bg-white dark:bg-[#111114]/90 dark:hover:bg-[#16161A]',
    badge: 'bg-zinc-100/80 text-zinc-700 border-zinc-200 dark:bg-white/[0.04] dark:text-zinc-300 dark:border-white/10',
    border: 'border-zinc-200/90 hover:border-zinc-400 dark:border-white/[0.08] dark:hover:border-white/25',
    accentText: 'text-teal-600 dark:text-teal-400',
    dot: 'bg-teal-500 dark:bg-teal-400',
  },
  amber: {
    surface: 'bg-white/90 hover:bg-white dark:bg-[#111114]/90 dark:hover:bg-[#16161A]',
    badge: 'bg-zinc-100/80 text-zinc-700 border-zinc-200 dark:bg-white/[0.04] dark:text-zinc-300 dark:border-white/10',
    border: 'border-zinc-200/90 hover:border-zinc-400 dark:border-white/[0.08] dark:hover:border-white/25',
    accentText: 'text-amber-600 dark:text-amber-400',
    dot: 'bg-amber-500 dark:bg-amber-400',
  },
  violet: {
    surface: 'bg-white/90 hover:bg-white dark:bg-[#111114]/90 dark:hover:bg-[#16161A]',
    badge: 'bg-zinc-100/80 text-zinc-700 border-zinc-200 dark:bg-white/[0.04] dark:text-zinc-300 dark:border-white/10',
    border: 'border-zinc-200/90 hover:border-zinc-400 dark:border-white/[0.08] dark:hover:border-white/25',
    accentText: 'text-violet-600 dark:text-violet-400',
    dot: 'bg-violet-500 dark:bg-violet-400',
  },
  emerald: {
    surface: 'bg-white/90 hover:bg-white dark:bg-[#111114]/90 dark:hover:bg-[#16161A]',
    badge: 'bg-zinc-100/80 text-zinc-700 border-zinc-200 dark:bg-white/[0.04] dark:text-zinc-300 dark:border-white/10',
    border: 'border-zinc-200/90 hover:border-zinc-400 dark:border-white/[0.08] dark:hover:border-white/25',
    accentText: 'text-emerald-600 dark:text-emerald-400',
    dot: 'bg-emerald-500 dark:bg-emerald-400',
  },
};
