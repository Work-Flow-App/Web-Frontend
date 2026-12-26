import { ButtonBase, styled } from '@mui/material';
import { Bold, rem } from '../../../../components/UI/Typography/utility';
import { floowColors } from '../../../../theme/colors';
import { Colours, NIGHT } from './Home.styles';

const { lime: LIME, ink: INK } = floowColors.brand;
const hide$ = { shouldForwardProp: (p: PropertyKey) => !String(p).startsWith('$') };
const PHONE = '@container home (max-width: 559.98px)';
const lines = (number: number) => ({ display: '-webkit-box', WebkitBoxOrient: 'vertical' as const, WebkitLineClamp: number, overflow: 'hidden' });

export const Top = styled('div')({
  display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: rem(8), marginBottom: rem(16),
  '& h2': { flex: 1, minWidth: 'max-content', margin: 0, fontSize: rem(19), lineHeight: 1.25, fontWeight: Bold._700, letterSpacing: '-0.03em' },
  // One line on a phone too: the pencil says enough
  [PHONE]: { '& > button': { padding: `0 ${rem(14)}` }, '& > button > span:not(.MuiTouchRipple-root)': { display: 'none' } },
});

export const Face = styled('span')({ flex: 'none', display: 'grid', placeItems: 'center', width: rem(44), height: rem(44), borderRadius: '50%', backgroundColor: 'var(--soft)', color: 'inherit', fontSize: rem(15), fontWeight: Bold._700 });
export const Photo = styled('img')({ flex: 'none', width: rem(52), height: rem(52), borderRadius: rem(14), objectFit: 'cover' });
export const Seen = styled('small')({ display: 'flex', alignItems: 'center', gap: rem(6), fontSize: rem(15), lineHeight: 1.35, fontWeight: 500, color: 'var(--mut)', '& svg': { fontSize: rem(16) } });
export const New = styled('span')({ alignSelf: 'flex-start', padding: `${rem(5)} ${rem(12)}`, borderRadius: rem(10), backgroundColor: LIME, color: INK, fontSize: rem(14.5), lineHeight: 1.3, fontWeight: Bold._700 });

/** The newest one fills the room there is, so the card never has an empty bottom */
export const Lead = styled(ButtonBase, hide$)<{ $photo: boolean }>(({ $photo }) => ({
  '--mut': '#C2CAC6',
  position: 'relative', flex: 1, width: '100%', minHeight: rem($photo ? 320 : 230), overflow: 'hidden', alignItems: 'stretch', justifyContent: 'flex-start', borderRadius: rem(22), background: NIGHT, color: '#fff', textAlign: 'left',
  '&:focus-visible': { outline: '3px solid var(--focus)', outlineOffset: 3 },
  '& > img': { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transition: 'transform .5s' },
  '&:hover > img': { transform: 'scale(1.03)' },
  '& > .words': {
    position: 'relative', flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', padding: rem(22), boxSizing: 'border-box',
    // Dark behind the words, so they are easy to read on any photo
    ...($photo && { background: 'linear-gradient(to top, rgba(14,17,20,.94) 0%, rgba(14,17,20,.78) 50%, rgba(14,17,20,.2) 100%)' }),
  },
  '& .words > b': { marginTop: $photo ? 'auto' : rem(16), paddingTop: $photo ? rem(60) : 0, fontSize: rem(30), lineHeight: 1.14, fontWeight: Bold._700, letterSpacing: '-0.045em', overflowWrap: 'anywhere', ...lines(3), [PHONE]: { fontSize: rem(25) } },
  '& .text': { marginTop: rem(8), fontSize: rem(16.5), lineHeight: 1.45, color: 'var(--mut)', overflowWrap: 'anywhere', ...lines($photo ? 2 : 4) },
  '& .who': { display: 'flex', alignItems: 'center', gap: rem(12), marginTop: $photo ? 0 : 'auto', paddingTop: rem(18), fontSize: rem(16), lineHeight: 1.3, fontWeight: Bold._600 },
  '& .who > span:first-of-type': { backgroundColor: 'rgba(255,255,255,.14)' },
  '& .MuiTouchRipple-root': { opacity: 0.3 },
}));

export const Row = styled(ButtonBase)({
  width: '100%', minHeight: rem(72), padding: `${rem(9)} 0`, justifyContent: 'flex-start', gap: rem(14), borderRadius: rem(12), textAlign: 'left',
  '& .words': { flex: 1, minWidth: 0 },
  '& .words b': { fontSize: rem(17), lineHeight: 1.3, fontWeight: 650, letterSpacing: '-0.025em', overflowWrap: 'anywhere', ...lines(2) },
  '& small': { fontSize: rem(15.5), lineHeight: 1.35, color: 'var(--mut)', overflowWrap: 'anywhere' }, '& .words small': lines(1), '& .when': { flex: 'none', whiteSpace: 'nowrap' },
  '& > svg': { flex: 'none', color: 'var(--mut)', transition: 'transform .2s' }, '&:hover > svg': { transform: 'translateX(3px)' },
  '&:focus-visible': { outline: '2px solid var(--focus)', outlineOffset: 2 },
  [PHONE]: { gap: rem(12), '& > svg': { display: 'none' } },
});

export const Nothing = styled('div')({
  flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: rem(6), minHeight: rem(230), padding: rem(24), boxSizing: 'border-box', borderRadius: rem(22), backgroundColor: 'var(--soft)', textAlign: 'center',
  '& > svg': { fontSize: rem(44) }, '& > b': { fontSize: rem(21), letterSpacing: '-0.035em' }, '& > span': { maxWidth: rem(340), fontSize: rem(16), lineHeight: 1.45, color: 'var(--mut)' }, '& > button': { marginTop: rem(12) },
});

// ── The window with one post ─────────────────────────────────────────────────
export const Paper = styled(Colours)({
  display: 'grid', gap: rem(18), padding: rem(24), overflowY: 'auto', backgroundColor: 'var(--paper)',
  '& > header': { display: 'flex', alignItems: 'center', gap: rem(12), '& > span:nth-of-type(2)': { flex: 1, minWidth: 0 }, '& b': { display: 'block', fontSize: rem(17.5), letterSpacing: '-0.025em' }, '& small': { fontSize: rem(15.5), color: 'var(--mut)' } },
});
export const Words = styled('div')({
  fontSize: rem(17), lineHeight: 1.55, overflowWrap: 'anywhere', '&:empty': { display: 'none' },
  '& > :first-of-type': { marginTop: 0 }, '& > :last-child': { marginBottom: 0 }, '& p': { margin: `0 0 ${rem(10)}` },
  '& h1, & h2, & h3': { margin: `${rem(16)} 0 ${rem(8)}`, lineHeight: 1.2, letterSpacing: '-0.035em' }, '& h1': { fontSize: rem(27) }, '& h2': { fontSize: rem(22) }, '& h3': { fontSize: rem(19) },
  '& ul, & ol': { margin: `0 0 ${rem(10)}`, paddingLeft: rem(22) }, '& blockquote': { margin: `0 0 ${rem(10)}`, paddingLeft: rem(14), borderLeft: '3px solid var(--line)', color: 'var(--mut)' },
  '& mark': { padding: '0 3px', borderRadius: 3, backgroundColor: LIME, color: INK }, '& a': { color: 'inherit' }, '& img': { maxWidth: '100%' },
});
