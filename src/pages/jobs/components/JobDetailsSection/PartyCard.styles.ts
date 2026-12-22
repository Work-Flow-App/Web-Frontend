import { styled, alpha, type Theme } from '@mui/material/styles';
import { ButtonBase, IconButton, OutlinedInput } from '@mui/material';
import { rem } from '../../../../components/UI/Typography/utility';
import { floowColors } from '../../../../theme/colors';

/** Lime-green "linked / copied" text that stays readable in both modes */
const linkedGreen = (theme: Theme) => (theme.palette.mode === 'dark' ? floowColors.brand.lime : floowColors.brand.limeText);
const dash = (theme: Theme) => alpha(theme.palette.text.primary, 0.25);
const ellipsis = { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } as const;

export const Caption = styled('span')(({ theme }) => ({
  display: 'block',
  fontSize: rem(12),
  fontWeight: 600,
  color: theme.palette.text.secondary,
  lineHeight: 1.3,
}));

// ── Search / add ──
export const SearchBox = styled('div')(({ theme }) => ({
  border: `1.5px dashed ${dash(theme)}`,
  borderRadius: rem(14),
  padding: rem(16),
  backgroundColor: theme.palette.action.hover,
}));

export const SearchTitle = styled('div')({ fontWeight: 800, fontSize: rem(15) });

export const SearchHint = styled('div')(({ theme }) => ({
  color: theme.palette.text.secondary,
  fontSize: rem(13),
  marginBottom: rem(12),
}));

export const SearchInput = styled(OutlinedInput)(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  fontWeight: 600,
  '& input': { paddingTop: rem(10), paddingBottom: rem(10) },
  '& .search-icon': { marginRight: rem(8), fontSize: rem(20), color: theme.palette.text.secondary },
}));

export const Results = styled('div')({ marginTop: rem(10), display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: rem(6) });

export const Match = styled('div')(({ theme }) => ({
  display: 'flex',
  gap: rem(10),
  alignItems: 'center',
  padding: rem(10),
  borderRadius: rem(12),
  border: `1px solid ${theme.palette.warning.light}`,
  backgroundColor: alpha(theme.palette.warning.main, 0.08),
}));

export const MatchAvatar = styled('span')(({ theme }) => ({
  width: rem(34),
  height: rem(34),
  borderRadius: '50%',
  backgroundColor: theme.palette.warning.dark,
  color: '#fff',
  display: 'grid',
  placeItems: 'center',
  fontWeight: 800,
  fontSize: rem(12),
  flex: 'none',
}));

export const Grow = styled('div')({ minWidth: 0, flex: 1 });

export const MatchName = styled('div')({ ...ellipsis, fontWeight: 700, fontSize: rem(14) });

export const MatchMeta = styled('div')(({ theme }) => ({ ...ellipsis, fontSize: rem(12), color: theme.palette.text.secondary }));

export const AddNew = styled(ButtonBase)(({ theme }) => {
  const lime = theme.palette.buttonColors.primary;
  return {
    width: '100%',
    minWidth: 0,
    display: 'flex',
    justifyContent: 'flex-start',
    textAlign: 'left',
    gap: rem(10),
    alignItems: 'center',
    padding: rem(10),
    borderRadius: rem(12),
    border: `1px dashed ${lime}`,
    backgroundColor: alpha(lime, 0.12),
    '&:hover': { backgroundColor: alpha(lime, 0.2) },
    '& > svg': { color: theme.palette.success.dark },
  };
});

export const AddNewTitle = styled('div')({ fontWeight: 700, fontSize: rem(14) });

export const AddNewHint = styled('div')(({ theme }) => ({ fontSize: rem(12), color: theme.palette.text.secondary }));

export const KeepRow = styled('div')({ marginTop: rem(12) });

// ── Linked person ──
export const Card = styled('div')(({ theme }) => ({
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: rem(14),
  padding: rem(14),
  backgroundColor: theme.palette.background.paper,
}));

export const Head = styled('div')({ display: 'flex', alignItems: 'center', gap: rem(12) });

export const Avatar = styled('span')(({ theme }) => ({
  width: rem(40),
  height: rem(40),
  borderRadius: '50%',
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  display: 'grid',
  placeItems: 'center',
  fontWeight: 800,
  fontSize: rem(14),
  flex: 'none',
}));

export const Name = styled('div')(({ theme }) => ({ ...ellipsis, fontWeight: 800, fontSize: rem(15), color: theme.palette.text.primary }));

export const Linked = styled('div')(({ theme }) => ({ fontSize: rem(12), fontWeight: 700, color: linkedGreen(theme) }));

export const CopyButton = styled(IconButton, { shouldForwardProp: (p) => p !== '$done' })<{ $done: boolean }>(({ theme, $done }) => ({
  color: $done ? linkedGreen(theme) : theme.palette.text.disabled,
  '&:hover': { color: theme.palette.text.primary, backgroundColor: theme.palette.action.hover },
  '& svg': { fontSize: rem($done ? 17 : 16) },
}));

export const Actions = styled('div')({ display: 'flex', flexWrap: 'wrap', gap: rem(8), marginTop: rem(12) });

/** Quiet quick-action buttons; the shared outlined style is heavier than this card needs */
export const actionButtonSx = (theme: Theme) =>
  ({
    flex: '1 1 auto',
    whiteSpace: 'nowrap',
    minHeight: 0,
    height: rem(36),
    px: rem(12),
    borderRadius: rem(10),
    border: `1px solid ${theme.palette.divider}`,
    bgcolor: theme.palette.background.paper,
    color: theme.palette.text.primary,
    fontSize: rem(13),
    fontWeight: 700,
    boxShadow: 'none',
    '& .MuiButton-startIcon': { mr: rem(6), '& svg': { fontSize: rem(16) } },
    '&:hover': { bgcolor: theme.palette.action.hover, borderColor: dash(theme), boxShadow: 'none', transform: 'none' },
    '&::after, &::before': { display: 'none' },
    '&.Mui-disabled': {
      opacity: 0.45,
      bgcolor: theme.palette.background.paper,
      color: theme.palette.text.primary,
      border: `1px solid ${theme.palette.divider}`,
    },
  }) as const;

export const Details = styled('div')({ marginTop: rem(10) });

export const DetailItem = styled('div', { shouldForwardProp: (p) => p !== '$gap' })<{ $gap?: boolean }>(({ theme, $gap }) => ({
  borderTop: `1px solid ${theme.palette.action.hover}`,
  marginTop: $gap ? rem(8) : 0,
}));

export const DetailRow = styled('div')({
  display: 'grid',
  gridTemplateColumns: `${rem(22)} 1fr auto`,
  gap: rem(10),
  alignItems: 'start',
  padding: `${rem(8)} 0`,
  '& .pen': { opacity: 0, transition: 'opacity .15s' },
  '&:hover .pen, &:focus-within .pen': { opacity: 1 },
  '@media (hover: none)': { '& .pen': { opacity: 1 } },
});

export const DetailIcon = styled('span')(({ theme }) => ({
  color: theme.palette.text.disabled,
  paddingTop: rem(2),
  '& svg': { fontSize: rem(17) },
}));

export const DetailValue = styled('button', { shouldForwardProp: (p) => p !== '$copied' })<{ $copied: boolean }>(({ theme, $copied }) => ({
  display: 'block',
  width: '100%',
  margin: 0,
  padding: 0,
  border: 0,
  backgroundColor: 'transparent',
  font: 'inherit',
  textAlign: 'left',
  cursor: 'copy',
  fontWeight: 600,
  fontSize: rem(14),
  lineHeight: 1.45,
  color: $copied ? linkedGreen(theme) : theme.palette.text.primary,
  wordBreak: 'break-word',
  transition: 'color .15s',
  '&:hover': { textDecoration: 'underline', textDecorationStyle: 'dotted', textUnderlineOffset: rem(3) },
}));

export const DetailTools = styled('div')({ display: 'flex', alignItems: 'center' });

export const MissingRow = styled('div')({ display: 'flex', flexWrap: 'wrap', gap: rem(6), marginTop: rem(10) });

export const AddMissing = styled(ButtonBase)(({ theme }) => {
  const lime = theme.palette.buttonColors.primary;
  const green = theme.palette.success.dark;
  return {
    border: `1px dashed ${dash(theme)}`,
    backgroundColor: theme.palette.background.paper,
    borderRadius: 999,
    padding: `${rem(4)} ${rem(12)}`,
    fontWeight: 700,
    fontSize: rem(12.5),
    color: theme.palette.text.secondary,
    gap: rem(4),
    '& svg': { fontSize: rem(15) },
    '&:hover': { borderColor: green, color: green, backgroundColor: alpha(lime, 0.1) },
  };
});

export const Footnote = styled('div')(({ theme }) => ({ marginTop: rem(12), fontSize: rem(12), color: theme.palette.text.secondary }));

// ── Inline editor ──
export const Editor = styled('div')({ padding: `${rem(8)} 0` });

export const MapHint = styled('div')({ padding: `${rem(8)} 0`, display: 'flex', alignItems: 'center', gap: rem(8) });

export const MapHintText = styled('div')(({ theme }) => ({ fontSize: rem(13), color: theme.palette.text.secondary, flex: 1 }));

export const EditorLabel = styled('label')(({ theme }) => ({
  display: 'block',
  marginBottom: rem(4),
  fontSize: rem(12),
  fontWeight: 600,
  color: theme.palette.text.secondary,
  lineHeight: 1.3,
}));

export const EditorInput = styled(OutlinedInput)({ fontWeight: 600, '& input': { paddingTop: rem(10), paddingBottom: rem(10) } });

export const EditorError = styled('div')(({ theme }) => ({
  marginTop: rem(4),
  fontSize: rem(12.5),
  fontWeight: 600,
  color: theme.palette.error.main,
}));

export const EditorActions = styled('div')({ display: 'flex', gap: rem(6), justifyContent: 'flex-end', marginTop: rem(8) });
