import { Box, ButtonBase, alpha, keyframes, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { rem, Bold } from '../../../../../components/UI/Typography/utility';
import { brandFocusColor } from '../../../../../theme/brandSurfaces';
import { floowColors } from '../../../../../theme/colors';
import { muted } from '../../../../jobs/components/JobOverview/JobOverview.styles';

const { lime: LIME, ink: INK } = floowColors.brand;
const isDark = (theme: Theme) => theme.palette.mode === 'dark';
const edge = (theme: Theme) => `0 0 0 1px ${alpha(theme.palette.text.primary, isDark(theme) ? 0.16 : 0.1)}`;
const tint = (theme: Theme) => alpha(theme.palette.text.primary, isDark(theme) ? 0.1 : 0.06);
const focus = (theme: Theme) => ({ '&:focus-visible': { outline: `3px solid ${brandFocusColor(theme)}`, outlineOffset: 2 } });
const onNight = { '&:focus-visible': { outline: `3px solid ${LIME}`, outlineOffset: 2 } };
const calm = { '@media (prefers-reduced-motion: reduce)': { animation: 'none', transition: 'none' } };
const lines = (number: number) => ({ display: '-webkit-box', WebkitBoxOrient: 'vertical' as const, WebkitLineClamp: number, overflow: 'hidden' });
const hide$ = { shouldForwardProp: (p: PropertyKey) => !String(p).startsWith('$') };
const words = { fontFamily: 'inherit', fontWeight: Bold._600, letterSpacing: '-0.025em' };

const put = keyframes`0% { opacity: 0; transform: scale(.9) translateY(14px); } 60% { transform: scale(1.015); } 100% { opacity: 1; transform: none; }`;
const rise = keyframes`from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; }`;

export const LimeButton = styled(ButtonBase)(({ theme }) => ({
  flex: 'none', minHeight: rem(50), padding: `0 ${rem(22)} 0 ${rem(18)}`, gap: rem(8), borderRadius: rem(17), backgroundColor: LIME, color: INK, ...words, fontSize: rem(17), fontWeight: Bold._700, whiteSpace: 'nowrap', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.45), 0 1px 2px rgba(20,23,28,.2)',
  transition: 'filter .15s, transform .1s', '&:hover': { filter: 'brightness(1.05)' }, '&:active': { transform: 'scale(.98)' }, '&.Mui-disabled': { opacity: 0.55 }, ...focus(theme), ...calm,
}));

// ── The row on top ───────────────────────────────────────────────────────────
export const Bar = styled(Box)(({ theme }) => ({ display: 'flex', alignItems: 'center', gap: rem(12), marginBottom: rem(18), [theme.breakpoints.down('sm')]: { marginBottom: rem(14), '& .long': { display: 'none' } } }));
export const Kinds = styled('div')({ flex: 1, minWidth: 0, display: 'flex', gap: rem(6), overflowX: 'auto', scrollbarWidth: 'none', padding: rem(3), margin: rem(-3) });
export const Kind = styled(ButtonBase, hide$)<{ $on: boolean }>(({ theme, $on }) => ({
  flex: 'none', minHeight: rem(46), padding: `0 ${rem(17)}`, gap: rem(6), borderRadius: rem(23), backgroundColor: $on ? (isDark(theme) ? LIME : INK) : tint(theme), color: $on ? (isDark(theme) ? INK : '#fff') : theme.palette.text.primary, ...words, fontSize: rem(16), whiteSpace: 'nowrap',
  transition: 'background-color .15s', '&:hover': { boxShadow: $on ? 'none' : `inset 0 0 0 1.5px ${alpha(theme.palette.text.primary, 0.22)}` }, '& svg': { fontSize: rem(20) }, ...focus(theme),
}));

export const Sides = styled(Box)(({ theme }) => ({ display: 'grid', gridTemplateColumns: 'minmax(0, 1.85fr) minmax(0, 1fr)', gap: rem(32), alignItems: 'start', [theme.breakpoints.down('lg')]: { gridTemplateColumns: 'minmax(0, 1fr)', gap: rem(28) } }));

// ── The window ───────────────────────────────────────────────────────────────
export const Window = styled('section')(({ theme }) => ({
  boxSizing: 'border-box', padding: rem(28), borderRadius: rem(32), color: '#fff', background: 'radial-gradient(85% 60% at 50% -12%, #46525C 0, #232A31 46%, #14171C 100%)', boxShadow: isDark(theme) ? edge(theme) : '0 40px 60px -44px rgba(20,23,28,.9)',
  '& > header': { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: rem(14), marginBottom: rem(22) },
  '& h2': { margin: 0, fontSize: rem(32), lineHeight: 1.08, fontWeight: Bold._700, letterSpacing: '-0.05em' },
  '& header p': { margin: `${rem(5)} 0 0`, fontSize: rem(16.5), lineHeight: 1.35, color: '#C2CAC6', letterSpacing: '-0.015em' },
  [theme.breakpoints.down('sm')]: { padding: `${rem(20)} ${rem(14)} ${rem(16)}`, borderRadius: rem(26), '& > header': { marginBottom: rem(16) }, '& h2': { fontSize: rem(25) }, '& header p': { fontSize: rem(15.5) } },
}));
const glass = { backgroundColor: 'rgba(255,255,255,.13)', color: '#fff', ...words, transition: 'background-color .15s', '&:hover': { backgroundColor: 'rgba(255,255,255,.22)' }, '&.Mui-disabled': { opacity: 0.5 }, ...onNight };
export const Switch = styled(ButtonBase, hide$)<{ $on: boolean }>(({ $on }) => ({
  flex: 'none', minHeight: rem(48), padding: `0 ${rem(10)} 0 ${rem(17)}`, gap: rem(11), borderRadius: rem(24), ...glass, fontSize: rem(15.5),
  '& i': { flex: 'none', width: rem(50), height: rem(30), boxSizing: 'border-box', padding: rem(3), borderRadius: rem(15), backgroundColor: $on ? '#6DA714' : '#7B8388', transition: 'background-color .2s', '&::after': { content: '""', display: 'block', width: rem(24), height: rem(24), borderRadius: '50%', backgroundColor: '#fff', transform: $on ? `translateX(${rem(20)})` : 'none', transition: 'transform .2s' } },
}));
export const GlassButton = styled(ButtonBase)(({ theme }) => ({ minHeight: rem(52), padding: `0 ${rem(20)}`, gap: rem(9), borderRadius: rem(17), ...glass, fontSize: rem(16.5), '& svg': { fontSize: rem(21) }, [theme.breakpoints.down('sm')]: { width: '100%' } }));
export const Under = styled('div')({ display: 'flex', flexWrap: 'wrap', gap: rem(10), marginTop: rem(20) });
export const Shelf = styled('div', hide$)<{ $open: boolean }>(({ theme, $open }) => ({ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: rem(16), opacity: $open ? 1 : 0.42, transition: 'opacity .25s', [theme.breakpoints.down('sm')]: { gridTemplateColumns: 'minmax(0, 1fr)', gap: rem(12) } }));
export const Shown = styled('div', hide$)<{ $photo: boolean }>(({ $photo }) => ({
  position: 'relative', height: rem(196), overflow: 'hidden', borderRadius: rem(22), backgroundColor: $photo ? INK : LIME, color: $photo ? '#fff' : INK, boxShadow: '0 26px 34px -22px rgba(0,0,0,.75)', animation: `${put} .42s cubic-bezier(.2,.9,.25,1)`, transition: 'transform .22s cubic-bezier(.2,.9,.25,1)', '&:hover': { transform: `translateY(${rem(-4)})` }, ...calm,
}));
export const ShownOpen = styled(ButtonBase, hide$)<{ $photo: boolean }>(({ $photo }) => ({
  position: 'absolute', inset: 0, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-end', padding: rem(18), color: 'inherit', fontFamily: 'inherit', textAlign: 'left',
  '& > img': { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' },
  '&::before': $photo ? { content: '""', position: 'absolute', zIndex: 1, inset: 0, background: 'linear-gradient(to top, rgba(14,17,20,.94) 0%, rgba(14,17,20,.66) 40%, rgba(14,17,20,.04) 78%)' } : {},
  '& > small': { position: 'relative', zIndex: 1, fontSize: rem(15), fontWeight: Bold._600, color: $photo ? LIME : '#2F3A12' },
  '& > b': { position: 'relative', zIndex: 1, marginTop: rem(4), fontSize: rem(22), lineHeight: 1.16, fontWeight: Bold._700, letterSpacing: '-0.04em', overflowWrap: 'anywhere', ...lines(3) },
  '&:focus-visible': { outline: `3px solid ${$photo ? LIME : INK}`, outlineOffset: -5, borderRadius: rem(22) },
}));
export const HideButton = styled(ButtonBase)({ position: 'absolute', zIndex: 2, right: rem(12), top: rem(12), minHeight: rem(44), padding: `0 ${rem(15)} 0 ${rem(12)}`, gap: rem(7), borderRadius: rem(22), backgroundColor: 'rgba(14,17,20,.74)', color: '#fff', ...words, fontSize: rem(15), '&:hover': { backgroundColor: INK }, '& svg': { fontSize: rem(19) }, ...onNight });
export const Room = styled(ButtonBase)({ height: rem(196), flexDirection: 'column', gap: rem(9), borderRadius: rem(22), border: '2px dashed rgba(255,255,255,.28)', color: '#fff', ...words, fontSize: rem(16.5), transition: 'background-color .15s', '&:hover': { backgroundColor: 'rgba(255,255,255,.08)' }, '& svg': { fontSize: rem(30) }, ...onNight });
export const NoneShown = styled('div')({ gridColumn: '1 / -1', display: 'grid', placeItems: 'center', alignContent: 'center', gap: rem(8), minHeight: rem(196), padding: rem(20), boxSizing: 'border-box', borderRadius: rem(22), border: '2px dashed rgba(255,255,255,.28)', textAlign: 'center', '& b': { fontSize: rem(20), letterSpacing: '-0.035em' }, '& span': { maxWidth: rem(360), fontSize: rem(16), lineHeight: 1.45, color: '#C2CAC6' } });

// ── The office ───────────────────────────────────────────────────────────────
export const Office = styled('section')(({ theme }) => ({
  minWidth: 0, color: theme.palette.text.primary,
  '& h2': { margin: `${rem(26)} ${rem(2)} 0`, fontSize: rem(25), lineHeight: 1.1, fontWeight: Bold._700, letterSpacing: '-0.045em' },
  '& > p': { margin: `${rem(4)} ${rem(2)} ${rem(20)}`, fontSize: rem(15.5), color: muted(theme) },
  [theme.breakpoints.down('lg')]: { '& h2': { marginTop: 0 }, '& > p': { marginBottom: rem(14) } },
}));
export const Drawer = styled('ul')(({ theme }) => ({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: rem(10), margin: 0, padding: 0, listStyle: 'none', [theme.breakpoints.between('sm', 'lg')]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' } }));
export const Kept = styled('li')(({ theme }) => ({ display: 'flex', flexDirection: 'column', overflow: 'hidden', borderRadius: rem(20), backgroundColor: theme.palette.colors.white, boxShadow: edge(theme), animation: `${put} .42s cubic-bezier(.2,.9,.25,1)`, ...calm }));
export const KeptOpen = styled(ButtonBase)(({ theme }) => ({
  flex: 1, justifyContent: 'flex-start', gap: rem(14), padding: `${rem(12)} ${rem(14)} ${rem(10)}`, color: 'inherit', fontFamily: 'inherit', textAlign: 'left', transition: 'background-color .15s', '&:hover': { backgroundColor: tint(theme) }, '&:focus-visible': { outline: `3px solid ${brandFocusColor(theme)}`, outlineOffset: -4, borderRadius: rem(20) },
  '& b': { fontSize: rem(17.5), lineHeight: 1.22, fontWeight: Bold._600, letterSpacing: '-0.03em', overflowWrap: 'anywhere', ...lines(2) }, '& small': { display: 'block', marginTop: rem(2), fontSize: rem(15), lineHeight: 1.3, color: muted(theme), overflowWrap: 'anywhere' },
}));
export const KeptFace = styled('span')(({ theme }) => ({ flex: 'none', width: rem(58), height: rem(58), display: 'grid', placeItems: 'center', overflow: 'hidden', borderRadius: rem(16), backgroundColor: tint(theme), '& img': { width: '100%', height: '100%', objectFit: 'cover' }, '& svg': { fontSize: rem(26) } }));
export const SoftButton = styled(ButtonBase)(({ theme }) => ({ minHeight: rem(46), padding: `0 ${rem(16)}`, gap: rem(8), borderRadius: rem(14), backgroundColor: tint(theme), color: theme.palette.text.primary, ...words, fontSize: rem(16), transition: 'background-color .15s', '&:hover': { backgroundColor: alpha(theme.palette.text.primary, 0.13) }, '&.Mui-disabled': { opacity: 0.5 }, '& svg': { fontSize: rem(20) }, ...focus(theme) }));
export const NoneKept = styled('p')(({ theme }) => ({ margin: 0, padding: `${rem(34)} ${rem(20)}`, borderRadius: rem(20), backgroundColor: tint(theme), textAlign: 'center', fontSize: rem(16), color: muted(theme) }));

/** Says what happened, and takes it back */
export const Toast = styled('div')(({ theme }) => ({
  position: 'fixed', zIndex: theme.zIndex.snackbar, left: '50%', bottom: rem(24), transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: rem(12), maxWidth: `calc(100vw - ${rem(28)})`, boxSizing: 'border-box', minHeight: rem(56), padding: `${rem(7)} ${rem(8)} ${rem(7)} ${rem(20)}`, borderRadius: rem(19), backgroundColor: isDark(theme) ? '#2A3037' : INK, color: '#fff', fontSize: rem(16), lineHeight: 1.3, fontWeight: Bold._600, letterSpacing: '-0.02em', boxShadow: '0 24px 40px -16px rgba(20,23,28,.6)',
  '& > span': lines(2), '& button': { flex: 'none', minHeight: rem(44), padding: `0 ${rem(15)}`, gap: rem(6), borderRadius: rem(13), backgroundColor: 'rgba(255,255,255,.14)', color: LIME, ...words, fontSize: rem(16), '& svg': { fontSize: rem(19) }, ...onNight },
  [theme.breakpoints.down('md')]: { bottom: `calc(${rem(78)} + env(safe-area-inset-bottom))`, width: 'max-content' },
}));

// ── Writing ──────────────────────────────────────────────────────────────────
export const Desk = styled(Box)(({ theme }) => ({ display: 'grid', gridTemplateColumns: `minmax(0, 1fr) ${rem(350)}`, gap: rem(28), alignItems: 'start', marginTop: rem(14), color: theme.palette.text.primary, animation: `${rise} .3s cubic-bezier(.2,.8,.2,1)`, ...calm, [theme.breakpoints.down('lg')]: { gridTemplateColumns: 'minmax(0, 1fr)', gap: rem(22) } }));
export const Sheet = styled('div', hide$)<{ $over: boolean }>(({ theme, $over }) => ({
  padding: `${rem(26)} ${rem(30)} ${rem(20)}`, borderRadius: rem(32), backgroundColor: theme.palette.colors.white, boxShadow: $over ? `0 0 0 3px ${LIME}` : `${edge(theme)}, 0 34px 60px -48px rgba(20,23,28,.6)`, transition: 'box-shadow .15s',
  [theme.breakpoints.down('sm')]: { padding: `${rem(16)} ${rem(16)} ${rem(12)}`, borderRadius: rem(26) },
}));
export const Pictures = styled('div')({ display: 'flex', gap: rem(10), overflowX: 'auto', scrollbarWidth: 'thin', padding: rem(3), margin: rem(-3) });
export const PictureBox = styled('div')(({ theme }) => ({
  position: 'relative', flex: 'none', width: rem(150), height: rem(112), overflow: 'hidden', borderRadius: rem(18), backgroundColor: tint(theme), '& > img': { width: '100%', height: '100%', objectFit: 'cover' },
  '& > span': { height: '100%', boxSizing: 'border-box', padding: rem(10), display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: rem(4), fontSize: rem(14.5), lineHeight: 1.25, fontWeight: Bold._600, overflowWrap: 'anywhere', '& b': { fontWeight: 'inherit', ...lines(2) }, '& svg': { fontSize: rem(24) } },
  '& > em': { position: 'absolute', left: rem(8), bottom: rem(8), padding: `${rem(3)} ${rem(9)}`, borderRadius: rem(9), backgroundColor: LIME, color: INK, fontStyle: 'normal', fontSize: rem(14), fontWeight: Bold._700 },
  '& > button': { position: 'absolute', right: rem(4), top: rem(4), width: rem(44), height: rem(44), borderRadius: '50%', color: '#fff', '&::before': { content: '""', position: 'absolute', inset: rem(6), borderRadius: '50%', backgroundColor: 'rgba(14,17,20,.78)' }, '& svg': { position: 'relative', fontSize: rem(18) }, ...onNight },
  [theme.breakpoints.down('sm')]: { width: rem(112), height: rem(96) },
}));
export const AddPictures = styled(ButtonBase, hide$)<{ $small: boolean }>(({ theme, $small }) => ({
  flex: 1, minWidth: rem($small ? 112 : 180), height: rem(112), flexDirection: 'column', gap: rem(4), padding: rem(8), borderRadius: rem(18), border: `2px dashed ${alpha(theme.palette.text.primary, 0.25)}`, color: theme.palette.text.primary, ...words, fontSize: rem(16), lineHeight: 1.25, transition: 'background-color .15s', '&:hover': { backgroundColor: tint(theme) }, '& svg': { fontSize: rem(28) }, ...focus(theme),
  [theme.breakpoints.down('sm')]: { height: rem(96), fontSize: rem(15) },
}));
const typed = (theme: Theme) => ({ display: 'block', width: '100%', boxSizing: 'border-box' as const, padding: 0, border: 0, outline: 0, backgroundColor: 'transparent', color: theme.palette.text.primary, fontFamily: 'inherit' });
export const Headline = styled('textarea')(({ theme }) => ({
  ...typed(theme), marginTop: rem(24), resize: 'none', overflow: 'hidden', fieldSizing: 'content', lineHeight: 1.15, fontWeight: Bold._700, letterSpacing: '-0.055em',
  // Stronger than the rule that keeps every box at 16px on touch screens
  '&&': { fontSize: `${rem(40)} !important` }, '&::placeholder': { color: muted(theme), opacity: 0.8 },
  [theme.breakpoints.down('sm')]: { marginTop: rem(18), '&&': { fontSize: `${rem(28)} !important` } },
}));
export const Body = styled('div')(({ theme }) => ({
  marginTop: rem(8), fontSize: rem(19), lineHeight: 1.55, letterSpacing: '-0.018em',
  '& .tiptap': { minHeight: rem(170), outline: 0, overflowWrap: 'anywhere', '& > :first-of-type': { marginTop: 0 }, '& p': { margin: `0 0 ${rem(10)}` }, '& ul, & ol': { margin: `0 0 ${rem(10)}`, paddingLeft: rem(24) }, '& h1, & h2, & h3': { margin: `${rem(14)} 0 ${rem(8)}`, lineHeight: 1.2, letterSpacing: '-0.035em' }, '& blockquote': { margin: `${rem(12)} 0`, padding: `${rem(12)} ${rem(18)}`, borderRadius: rem(16), backgroundColor: LIME, color: INK, fontWeight: Bold._600, '& p:last-child': { margin: 0 } } },
  '& .is-editor-empty:first-of-type::before': { content: 'attr(data-placeholder)', float: 'left', height: 0, color: muted(theme), pointerEvents: 'none' },
  [theme.breakpoints.down('sm')]: { fontSize: rem(17), '& .tiptap': { minHeight: rem(120) } },
}));
export const Tools = styled('div')(({ theme }) => ({ display: 'flex', gap: rem(2), margin: `${rem(8)} ${rem(-8)} 0`, paddingTop: rem(8), borderTop: `1px solid ${theme.palette.divider}` }));
export const Tool = styled(ButtonBase, hide$)<{ $on: boolean }>(({ theme, $on }) => ({ width: rem(46), height: rem(46), borderRadius: rem(12), backgroundColor: $on ? (isDark(theme) ? LIME : INK) : 'transparent', color: $on ? (isDark(theme) ? INK : '#fff') : theme.palette.text.primary, '&:hover': { boxShadow: `inset 0 0 0 1.5px ${alpha(theme.palette.text.primary, 0.2)}` }, '& svg': { fontSize: rem(23) }, ...focus(theme) }));

export const Choices = styled('div')(({ theme }) => ({
  '& h3': { margin: `${rem(20)} ${rem(2)} ${rem(10)}`, fontSize: rem(17), fontWeight: Bold._600, letterSpacing: '-0.035em' }, '& h3:first-of-type': { marginTop: rem(2) }, '& .who': { display: 'grid', gap: rem(9), [theme.breakpoints.between('sm', 'lg')]: { gridTemplateColumns: '1fr 1fr' } }, '& .kinds': { display: 'flex', flexWrap: 'wrap', gap: rem(8) },
  '& > p': { margin: `${rem(14)} ${rem(2)}`, fontSize: rem(15), lineHeight: 1.4, color: muted(theme) }, '& > p.wrong': { color: isDark(theme) ? '#FF9A8F' : '#B42318', fontWeight: Bold._600 },
  '& > .save': { width: '100%', minHeight: rem(60), borderRadius: rem(20), fontSize: rem(18) }, '& > .delete': { width: '100%', marginTop: rem(10), color: isDark(theme) ? '#FF9A8F' : '#B42318' },
}));
export const Choice = styled(ButtonBase, hide$)<{ $on: boolean }>(({ theme, $on }) => ({
  minHeight: rem(82), justifyContent: 'flex-start', gap: rem(14), padding: `${rem(12)} ${rem(16)}`, borderRadius: rem(21), backgroundColor: $on ? INK : theme.palette.colors.white, color: $on ? '#fff' : theme.palette.text.primary, boxShadow: $on ? `0 0 0 3px ${LIME}` : edge(theme), fontFamily: 'inherit', textAlign: 'left', transition: 'background-color .15s, box-shadow .15s', ...focus(theme),
  '& > i': { flex: 'none', width: rem(46), height: rem(46), display: 'grid', placeItems: 'center', borderRadius: '50%', backgroundColor: $on ? LIME : tint(theme), color: $on ? INK : 'inherit', '& svg': { fontSize: rem(25) } }, '& b': { display: 'block', fontSize: rem(17.5), fontWeight: Bold._700, letterSpacing: '-0.035em' }, '& small': { display: 'block', marginTop: 1, fontSize: rem(15), lineHeight: 1.3, opacity: 0.88 },
}));
export const NewKind = styled('form')(({ theme }) => ({ display: 'flex', gap: rem(8), width: '100%', '& input': { ...typed(theme), flex: 1, minWidth: 0, height: rem(46), padding: `0 ${rem(16)}`, borderRadius: rem(23), boxShadow: `inset 0 0 0 1.5px ${alpha(theme.palette.text.primary, 0.25)}`, fontSize: rem(16), '&:focus': { boxShadow: `inset 0 0 0 2px ${brandFocusColor(theme)}` } } }));
