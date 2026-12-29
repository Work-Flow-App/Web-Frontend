import { styled } from '@mui/material/styles';
import { rem } from '../../../../components/UI/Typography/utility';
import { brandFocusColor, brandInverse } from '../../../../theme/brandSurfaces';

export const Loading = styled('div')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: rem(320),
});

/** Switches between the map views, as one pill. */
export const ViewSwitch = styled('div')(({ theme }) => ({
  display: 'inline-flex',
  alignSelf: 'flex-start',
  gap: rem(4),
  marginBottom: rem(12),
  padding: rem(4),
  borderRadius: rem(14),
  backgroundColor: theme.palette.action.hover,

  [theme.breakpoints.down('md')]: { alignSelf: 'stretch', gap: 0 },
}));

export const ViewButton = styled('button', { shouldForwardProp: (p) => p !== '$active' })<{ $active: boolean }>(
  ({ theme, $active }) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: rem(7),
    minHeight: rem(38),
    padding: `0 ${rem(14)}`,
    border: 'none',
    borderRadius: rem(10),
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontSize: rem(14),
    fontWeight: 700,
    whiteSpace: 'nowrap',
    ...($active ? brandInverse(theme) : { color: theme.palette.text.primary, backgroundColor: 'transparent' }),
    '& svg': { fontSize: rem(18) },
    '&:focus-visible': { outline: `2px solid ${brandFocusColor(theme)}`, outlineOffset: rem(2) },

    [theme.breakpoints.down('md')]: {
      flex: '1 1 auto',
      justifyContent: 'center',
      padding: `0 ${rem(6)}`,
      fontSize: rem(13),
      '& svg': { display: 'none' },
    },
  })
);
