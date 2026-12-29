import type { Theme } from '@mui/material/styles';
import { alpha } from '@mui/material/styles';
import { floowColors } from './colors';

/** The small things almost every styles file needs. Take them from here instead of writing them again. */

export const isDark = (theme: Theme) => theme.palette.mode === 'dark';

/** Softer than black but still easy to read; the theme's own grey is too faint for small text */
export const muted = (theme: Theme) => (isDark(theme) ? floowColors.ui.mutedOnDark : floowColors.ui.muted);

/** The quiet fill behind boxes, fields and things to choose from */
export const soft = (theme: Theme) => (isDark(theme) ? alpha(floowColors.white, 0.08) : floowColors.ui.soft);

/** Late, wrong or about to be deleted */
export const danger = (theme: Theme) => (isDark(theme) ? floowColors.ui.dangerOnDark : floowColors.ui.danger);

/** For people who asked their device for less movement */
export const calm = { '@media (prefers-reduced-motion: reduce)': { animation: 'none', transition: 'none' } };

/** Keeps `$props` out of the HTML */
export const hide$ = { shouldForwardProp: (p: PropertyKey) => !String(p).startsWith('$') };

/** One line, with … when it doesn't fit */
export const cut = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } as const;
