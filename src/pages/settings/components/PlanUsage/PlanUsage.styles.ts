import { alpha, styled } from '@mui/material/styles';
import { rem } from '../../../../components/UI/Typography/utility';
import { floowColors } from '../../../../theme/colors';
import { brandInverse } from '../../../../theme/brandSurfaces';
import type { MeterKind, MeterLevel } from '../../../../utils/planUsage';

const { ink, lime } = floowColors.brand;

/** Lays out by its own width, not the window's, so it also works beside the open side menu. */
export const Container = styled('div')({ containerType: 'inline-size' });

export const Board = styled('ul')({
  listStyle: 'none',
  margin: 0,
  padding: 0,
  display: 'grid',
  gap: rem(12),
  '@container (min-width: 620px)': { gridTemplateColumns: '1.45fr 1fr' },
});

/** Jobs lead in lime, seats and storage stack beside them, documents run along the bottom. */
export const Tile = styled('li', { shouldForwardProp: (p) => p !== '$kind' })<{ $kind: MeterKind }>(
  ({ theme, $kind }) => ({
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    padding: rem(20),
    borderRadius: rem(14),
    ...($kind === 'jobs'
      ? { backgroundColor: lime, color: ink }
      : {
          border: `1px solid ${theme.palette.divider}`,
          backgroundColor: theme.palette.background.default,
          color: theme.palette.text.primary,
        }),
    '@container (min-width: 620px)': {
      ...($kind === 'jobs' && { gridRow: 'span 2', padding: rem(24) }),
      ...($kind === 'documents' && { gridColumn: '1 / -1' }),
    },
  })
);

export const TopRow = styled('div')({
  display: 'flex',
  alignItems: 'baseline',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: `${rem(2)} ${rem(12)}`,
  fontSize: rem(14),
  fontWeight: 600,
});

export const Label = styled('span')({ fontSize: rem(15), fontWeight: 700 });

export const Value = styled('span', { shouldForwardProp: (p) => p !== '$big' })<{ $big?: boolean }>(({ $big }) => ({
  marginTop: rem($big ? 8 : 4),
  fontSize: rem($big ? 72 : 26),
  fontWeight: 800,
  lineHeight: $big ? 1 : 1.2,
  letterSpacing: $big ? '-0.04em' : '-0.02em',
  fontVariantNumeric: 'tabular-nums',
}));

export const Limit = styled('span', { shouldForwardProp: (p) => p !== '$big' })<{ $big?: boolean }>(({ $big }) => ({
  fontSize: rem($big ? 20 : 15),
  fontWeight: 600,
  letterSpacing: 0,
}));

export const Cells = styled('div', { shouldForwardProp: (p) => p !== '$columns' })<{ $columns: number }>(
  ({ $columns }) => ({
    display: 'grid',
    gridTemplateColumns: `repeat(${$columns}, minmax(0, 1fr))`,
    gap: rem($columns > 14 ? 3 : 5),
    margin: `${rem(16)} 0`,
  })
);

const levelColor = { near: 'warning', full: 'error' } as const;

/** One mark. It fills from the bottom, like a box being packed. */
export const Cell = styled('span', { shouldForwardProp: (p) => !String(p).startsWith('$') })<{
  $fill: number;
  $level: MeterLevel;
  $onLime: boolean;
}>(({ theme, $fill, $level, $onLime }) => {
  const dark = theme.palette.mode === 'dark';
  const filled = $onLime || (!dark && $level === 'ok') ? ink : $level === 'ok' ? lime : theme.palette[levelColor[$level]].main;
  const empty = $onLime ? alpha(ink, 0.14) : theme.palette.action.selected;
  // At least a sliver, so a nearly empty box still reads as started
  const pct = $fill > 0 ? Math.max(18, $fill * 100) : 0;
  return {
    aspectRatio: '1',
    borderRadius: '22%',
    background: `linear-gradient(to top, ${filled} ${pct}%, ${empty} ${pct}%)`,
  };
});

export const People = styled('div')({ display: 'flex', flexWrap: 'wrap', gap: rem(8), margin: `${rem(14)} 0` });

export const Person = styled('span', { shouldForwardProp: (p) => !String(p).startsWith('$') })<{
  $taken: boolean;
  $small: boolean;
}>(({ theme, $taken, $small }) => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: rem($small ? 28 : 44),
  height: rem($small ? 28 : 44),
  borderRadius: '50%',
  '& svg': { fontSize: rem($small ? 17 : 26) },
  ...($taken
    ? brandInverse(theme)
    : { border: `2px dashed ${theme.palette.text.disabled}`, color: theme.palette.text.disabled }),
}));

export const Foot = styled('div')({ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: rem(2) });

export const Note = styled('span', { shouldForwardProp: (p) => p !== '$level' && p !== '$onLime' })<{
  $level: MeterLevel;
  $onLime: boolean;
}>(({ theme, $level, $onLime }) => ({
  fontSize: rem($onLime ? 18 : 15),
  fontWeight: 700,
  ...(!$onLime && $level === 'full' && { color: theme.palette.error.main }),
}));

export const Hint = styled('span')({ fontSize: rem(13), opacity: 0.78 });

export const Action = styled('div')({ paddingTop: rem(12) });
