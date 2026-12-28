import { Box, ButtonBase, InputBase, keyframes, styled } from '@mui/material';
import type { Theme } from '@mui/material/styles';
import { Bold, rem } from '../../../../components/UI/Typography/utility';
import { floowColors } from '../../../../theme/colors';
import { calm, hide$ } from '../../../../theme/styleHelpers';

const { lime: LIME, ink: INK } = floowColors.brand;
const focus = { '&:focus-visible': { outline: '2px solid var(--focus)', outlineOffset: 2 } };
const SMOOTH = 'cubic-bezier(.2,.8,.2,1)';
/** The dark panels look the same in both modes */
export const NIGHT = 'radial-gradient(90% 120% at 85% -10%, #36404A 0, #1D2329 45%, #14171C 100%)';
const ON_NIGHT = '#AEB8BE';

// How much room this page has, whether the menu is open or not
const HUGE = '@container home (min-width: 1500px)';
const ROOMY = '@container home (min-width: 1240px)';
const THREE = '@container home (min-width: 940px)';
const TWO = '@container home (min-width: 820px) and (max-width: 939.98px)';
const WIDE = '@container home (min-width: 820px)';
const PHONE = '@container home (max-width: 559.98px)';

const rise = keyframes`from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; }`;
const appear = keyframes`from { opacity: 0; } to { opacity: 1; }`;
const fromRight = keyframes`from { opacity: 0; transform: translateX(26px); } to { opacity: 1; transform: none; }`;
const fromLeft = keyframes`from { opacity: 0; transform: translateX(-26px); } to { opacity: 1; transform: none; }`;
const growX = keyframes`from { transform: scaleX(0); } to { transform: scaleX(1); }`;
const growY = keyframes`from { transform: scaleY(0); } to { transform: scaleY(1); }`;
const glow = keyframes`50% { fill: #E4FBB8; }`;
const reveal = keyframes`from { clip-path: inset(-4px 100% -4px 0); } to { clip-path: inset(-4px -4px -4px 0); }`;

const colours = (theme: Theme) =>
  theme.palette.mode === 'dark'
    ? { '--paper': theme.palette.background.paper, '--ink': '#F3F5F2', '--mut': '#B0B7BC', '--line': 'rgba(255,255,255,.15)', '--soft': 'rgba(255,255,255,.07)', '--bar': 'rgba(255,255,255,.13)', '--now': '#8FCB3A', '--then': '#6A736D', '--good': '#B5E37A', '--bad': '#FF9C8F', '--pick': 'rgba(163,230,53,.17)', '--strong': LIME, '--on-strong': INK, '--focus': LIME, '--edge': '0 0 0 1px rgba(255,255,255,.09)', '--night-edge': '0 0 0 1px rgba(255,255,255,.12)' }
    : { '--paper': '#fff', '--ink': INK, '--mut': '#5A6165', '--line': 'rgba(20,23,28,.11)', '--soft': '#F1F3EF', '--bar': '#EBEEE8', '--now': '#5C9110', '--then': '#BCC5BE', '--good': '#3F6A06', '--bad': '#B42318', '--pick': '#E3EFCB', '--strong': INK, '--on-strong': '#fff', '--focus': INK, '--edge': '0 0 0 1px rgba(20,23,28,.07), 0 1px 2px rgba(20,23,28,.04), 0 18px 40px -28px rgba(20,23,28,.28)', '--night-edge': 'none' };

/** The colours of this page. Windows open outside the page, so they need them too. */
export const Colours = styled(Box)(({ theme }) => ({ ...colours(theme), color: 'var(--ink)' }));
export const Around = styled(Colours)({ containerType: 'inline-size', containerName: 'home' });

// ─── The top ──────────────────────────────────────────────────────────────────

export const Head = styled('header')({ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: `${rem(14)} ${rem(16)}`, marginBottom: rem(18), '@container home (min-width: 1080px)': { flexWrap: 'nowrap' } });
export const Company = styled(ButtonBase)({ flex: `1 1 ${rem(230)}`, minWidth: 0, '@container home (min-width: 1080px)': { flex: '1 0 auto', maxWidth: '55%' }, justifyContent: 'flex-start', gap: rem(14), borderRadius: rem(16), textAlign: 'left', ...focus });
export const Logo = styled('span', hide$)<{ $picture: boolean }>(({ $picture }) => ({
  flex: 'none', display: 'grid', placeItems: 'center', width: rem(58), height: rem(58), overflow: 'hidden', borderRadius: rem(15), boxSizing: 'border-box',
  // Always white under a logo, so a dark one can be seen in dark mode too
  backgroundColor: $picture ? '#fff' : LIME, color: INK, padding: $picture ? rem(6) : 0, boxShadow: $picture ? '0 0 0 1px rgba(20,23,28,.1)' : 'none',
  fontSize: rem(21), fontWeight: Bold._800, '& img': { width: '100%', height: '100%', objectFit: 'contain' },
}));
export const Names = styled('span')({
  minWidth: 0,
  '& h1': { margin: 0, fontSize: rem(30), lineHeight: 1.12, fontWeight: Bold._700, letterSpacing: '-0.05em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', [PHONE]: { fontSize: rem(25) } },
  '& p': { margin: `${rem(2)} 0 0`, fontSize: rem(16), color: 'var(--mut)' },
});
/** When there isn't room for them all, the last ones move out of sight and the company name stays whole */
export const Facts = styled('div')({
  display: 'none', flexWrap: 'wrap', justifyContent: 'flex-end', minWidth: 0, height: rem(30), overflow: 'hidden', gap: rem(24), whiteSpace: 'nowrap', fontSize: rem(16), color: 'var(--mut)',
  '& b': { marginRight: rem(7), fontSize: rem(23), letterSpacing: '-0.045em', color: 'var(--ink)' }, '& .late b': { color: 'var(--bad)' },
  '@container home (min-width: 1080px)': { display: 'flex' },
});
export const HeadButtons = styled('div')({ flex: 'none', display: 'flex', whiteSpace: 'nowrap', gap: rem(10), [PHONE]: { width: '100%', '& > *': { flex: 1 } } });

export const Btn = styled(ButtonBase, hide$)<{ $look?: 'strong' | 'lime' | 'soft' | 'plain' | 'warn'; $size?: number }>(({ $look = 'strong', $size = 46 }) => ({
  minHeight: rem($size), gap: rem(9), padding: `0 ${rem(18)}`, borderRadius: rem(14), fontSize: rem(16), fontWeight: Bold._700, letterSpacing: '-0.02em', textAlign: 'center',
  transition: 'transform .15s, background-color .2s', '&:active': { transform: 'scale(.98)' }, '& svg': { fontSize: rem(21) }, '&.Mui-disabled': { opacity: 0.45 },
  ...{
    strong: { backgroundColor: 'var(--strong)', color: 'var(--on-strong)' },
    lime: { backgroundColor: LIME, color: INK },
    soft: { backgroundColor: 'var(--soft)', color: 'var(--ink)' },
    plain: { backgroundColor: 'var(--paper)', color: 'var(--ink)', boxShadow: 'var(--edge)' },
    warn: { backgroundColor: 'color-mix(in srgb, var(--bad) 14%, transparent)', color: 'var(--bad)' },
  }[$look],
  ...focus,
}));

export const Quick = styled('nav')({
  display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: rem(4), padding: `${rem(10)} ${rem(12)}`, marginBottom: rem(14), borderRadius: rem(26), backgroundColor: 'var(--paper)', boxShadow: 'var(--edge)',
  [THREE]: { gridTemplateColumns: `repeat(auto-fit, minmax(${rem(108)}, 1fr))` },
  [PHONE]: { gap: `${rem(14)} ${rem(4)}`, padding: `${rem(16)} ${rem(8)} ${rem(14)}` },
});
export const QuickButton = styled(ButtonBase)({
  justifyContent: 'flex-start', gap: rem(11), minWidth: 0, minHeight: rem(60), padding: `${rem(8)} ${rem(6)}`, borderRadius: rem(16), fontSize: rem(15.5), lineHeight: 1.2, fontWeight: 650, letterSpacing: '-0.025em', textAlign: 'left',
  '& > span:first-of-type': { position: 'relative', flex: 'none', display: 'grid', placeItems: 'center', width: rem(44), height: rem(44), borderRadius: rem(14), backgroundColor: 'var(--pick)', transition: 'background-color .2s, color .2s' },
  '&:hover > span:first-of-type': { backgroundColor: LIME, color: INK }, '& svg': { fontSize: rem(23) }, ...focus,
  // Eight in a row on a laptop: beside the picture the words would need three lines
  '@container home (min-width: 940px) and (max-width: 1239.98px)': { flexDirection: 'column', gap: rem(5), padding: `${rem(5)} ${rem(2)}`, fontSize: rem(14.5), textAlign: 'center', '& > span:first-of-type': { width: rem(38), height: rem(38) } },
  [PHONE]: { flexDirection: 'column', justifyContent: 'flex-start', gap: rem(8), padding: `${rem(4)} 0`, fontSize: rem(14.5), textAlign: 'center' },
});
export const Badge = styled('em')({ position: 'absolute', top: rem(-7), right: rem(-9), minWidth: rem(22), height: rem(22), boxSizing: 'border-box', padding: `0 ${rem(5)}`, display: 'grid', placeItems: 'center', borderRadius: rem(11), backgroundColor: 'var(--strong)', color: 'var(--on-strong)', boxShadow: '0 0 0 2px var(--paper)', fontSize: rem(14), fontStyle: 'normal', fontWeight: Bold._700 });

// ─── The first screen ─────────────────────────────────────────────────────────

export const Screen = styled('div')({
  display: 'grid', gap: rem(14), gridTemplateColumns: 'minmax(0, 1fr)', gridTemplateAreas: '"side" "boxes" "stage"',
  [TWO]: { gridTemplateColumns: `minmax(0, 1fr) ${rem(312)}`, gridTemplateAreas: '"side side" "stage boxes"' },
  [THREE]: { gridTemplateColumns: `${rem(214)} minmax(0, 1fr) ${rem(274)}`, gridTemplateAreas: '"side stage boxes"' },
  '@container home (min-width: 1080px)': { gridTemplateColumns: `${rem(240)} minmax(0, 1fr) ${rem(296)}` },
  [ROOMY]: { gridTemplateColumns: `${rem(276)} minmax(0, 1fr) ${rem(344)}` },
  [HUGE]: { gridTemplateColumns: `${rem(310)} minmax(0, 1fr) ${rem(500)}` },
});
export const Side = styled('div')({
  gridArea: 'side', display: 'grid', gap: rem(14), gridTemplateColumns: `${rem(270)} minmax(0, 1fr)`,
  [THREE]: { gridTemplateColumns: 'minmax(0, 1fr)', gridTemplateRows: 'auto 1fr' }, [PHONE]: { gridTemplateColumns: 'minmax(0, 1fr)' },
});
export const Clock = styled(ButtonBase)({
  minHeight: rem(150), justifyContent: 'flex-start', gap: rem(16), padding: `${rem(18)} ${rem(16)}`, borderRadius: rem(26), background: NIGHT, boxShadow: 'var(--night-edge)', color: '#fff', textAlign: 'left',
  '& > svg': { width: rem(108), height: rem(108) }, '& b': { display: 'block', fontSize: rem(29), lineHeight: 1, fontWeight: Bold._700, letterSpacing: '-0.05em', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' },
  '& b small': { fontSize: rem(16), letterSpacing: 0 }, '& span span': { display: 'block', marginTop: rem(7), fontSize: rem(15.5), lineHeight: 1.3, color: ON_NIGHT },
  '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 2 },
  '@container home (min-width: 560px) and (max-width: 939.98px)': { flexDirection: 'column', justifyContent: 'center', textAlign: 'center', '& > svg': { width: rem(150), height: rem(150) } },
  [THREE]: { minHeight: rem(130), padding: `${rem(14)} ${rem(12)}`, '& > svg': { width: rem(80), height: rem(80) }, gap: rem(12) }, [ROOMY]: { minHeight: rem(150), padding: `${rem(18)} ${rem(16)}`, '& > svg': { width: rem(108), height: rem(108) } },
  [PHONE]: { minHeight: 0, '& b': { fontSize: rem(36) } },
});
export const Needs = styled('section')({
  display: 'flex', flexDirection: 'column', padding: rem(20), borderRadius: rem(26), backgroundColor: LIME, color: INK,
  '& > h2': { display: 'flex', alignItems: 'baseline', gap: rem(10), margin: `0 0 ${rem(6)}`, fontSize: rem(20), lineHeight: 1.1, fontWeight: Bold._700, letterSpacing: '-0.045em', '& span': { fontSize: rem(46), lineHeight: 1, letterSpacing: '-0.06em' }, [THREE]: { fontSize: rem(18), gap: rem(8), whiteSpace: 'nowrap' }, [ROOMY]: { fontSize: rem(20) } },
  [THREE]: { padding: rem(16) }, [ROOMY]: { padding: rem(20) },
});
export const NeedList = styled('ul')({
  flex: 1, listStyle: 'none', margin: 0, padding: 0,
  '& li': { display: 'flex', alignItems: 'center', gap: rem(12), padding: `${rem(9)} 0`, '& + li': { borderTop: '1px solid rgba(20,23,28,.17)' }, [THREE]: { display: 'block' } },
  '& li > span': { display: 'block', flex: 1, minWidth: 0 }, '& b': { display: 'block', fontSize: rem(17), lineHeight: 1.25, fontWeight: 650, letterSpacing: '-0.02em', overflowWrap: 'anywhere' }, '& small': { display: 'block', fontSize: rem(15), lineHeight: 1.3, color: '#33420F' },
  '& li > button': { flex: 'none', minWidth: rem(118), backgroundColor: INK, color: '#fff', [THREE]: { width: '100%', marginTop: rem(8) }, '&:focus-visible': { outline: `2px solid ${INK}` } },
});
export const Calm = styled('p')({ flex: 1, display: 'grid', alignContent: 'center', margin: `${rem(8)} 0`, fontSize: rem(17), lineHeight: 1.45, '& svg': { fontSize: rem(44), marginBottom: rem(8) } });
export const MissingButton = styled(ButtonBase)({
  width: '100%', minHeight: rem(48), marginTop: rem(8), gap: rem(8), padding: `0 ${rem(12)}`, borderRadius: rem(15), backgroundColor: 'rgba(255,255,255,.55)', fontSize: rem(16.5), fontWeight: 650, letterSpacing: '-0.02em', textAlign: 'left',
  '& > span:first-of-type': { flex: 1, whiteSpace: 'nowrap' }, '& > svg': { [THREE]: { display: 'none' }, [ROOMY]: { display: 'block' } }, '& em': { minWidth: rem(28), height: rem(28), boxSizing: 'border-box', padding: `0 ${rem(7)}`, display: 'grid', placeItems: 'center', borderRadius: rem(14), backgroundColor: INK, color: '#fff', fontSize: rem(15), fontStyle: 'normal' }, '&:focus-visible': { outline: `2px solid ${INK}` },
});

export const Boxes = styled('div')({
  gridArea: 'boxes', display: 'grid', gap: rem(10), gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gridAutoRows: 'minmax(min-content, 1fr)',
  [WIDE]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }, [HUGE]: { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }, [PHONE]: { gap: rem(12), gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
});
export const Tile = styled(ButtonBase, hide$)<{ $on: boolean; $off: boolean }>(({ $on, $off }) => ({
  position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start', minWidth: 0, minHeight: rem(94), padding: `${rem(9)} ${rem(14)}`, overflow: 'hidden', borderRadius: rem(22), textAlign: 'left',
  backgroundColor: $on ? LIME : 'var(--paper)', color: $on ? INK : 'var(--ink)', boxShadow: 'var(--edge)', transition: 'background-color .25s, color .25s, transform .2s', '&:hover': { transform: 'translateY(-2px)' }, ...focus,
  '& > *:not(em)': { opacity: $off ? 0.4 : 1 },
  '& .name': { fontSize: rem(15.5), fontWeight: 600, letterSpacing: '-0.02em', whiteSpace: 'nowrap' }, '& .value': { maxWidth: '100%', marginTop: rem(2), fontSize: rem(20.5), lineHeight: 1.1, fontWeight: Bold._700, letterSpacing: '-0.045em', overflowWrap: 'anywhere' },
  '& .small': { display: 'flex', alignItems: 'flex-end', height: rem(28), marginTop: 'auto', paddingTop: rem(3) },
}));
export const Mark = styled('em', hide$)<{ $add: boolean }>(({ $add }) => ({ position: 'absolute', zIndex: 1, top: rem(7), right: rem(7), display: 'grid', placeItems: 'center', width: rem(28), height: rem(28), borderRadius: '50%', backgroundColor: $add ? '#5C9110' : '#8E1F14', color: '#fff', '& svg': { fontSize: rem(18) } }));

export const Stage = styled('section', hide$)<{ $night?: boolean; $bare?: boolean }>(({ $night, $bare }) => ({
  gridArea: 'stage', minWidth: 0, minHeight: rem(560), display: 'flex', flexDirection: 'column', boxSizing: 'border-box', padding: $bare ? rem(14) : `${rem(22)} ${rem(24)}`, borderRadius: rem(28), animation: `${appear} .25s`, scrollMarginTop: rem(80),
  ...($night ? { background: NIGHT, color: '#fff', boxShadow: 'var(--night-edge)' } : { backgroundColor: 'var(--paper)', boxShadow: 'var(--edge)' }), ...calm,
}));
export const Sheet = styled(Colours, hide$)<{ $night?: boolean }>(({ $night }) => ({
  containerType: 'inline-size', containerName: 'home', minHeight: '100%', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', padding: `${rem(10)} ${rem(16)} ${rem(28)}`, ...($night ? { background: NIGHT, color: '#fff' } : { backgroundColor: 'var(--paper)' }),
}));

export const SheetBack = styled(ButtonBase)({ alignSelf: 'flex-start', minHeight: rem(48), gap: rem(8), marginBottom: rem(10), padding: `0 ${rem(16)} 0 ${rem(10)}`, borderRadius: rem(14), backgroundColor: 'color-mix(in srgb, currentColor 10%, transparent)', fontSize: rem(16.5), fontWeight: 650, ...focus });
export const SheetIn = styled('div')({ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 });

export const Title = styled('div')({
  display: 'flex', alignItems: 'baseline', gap: rem(10), marginBottom: rem(12), '& h2': { flex: 1, margin: 0, fontSize: rem(19), lineHeight: 1.25, fontWeight: Bold._700, letterSpacing: '-0.03em' }, '& span': { fontSize: rem(15.5), color: 'var(--mut)' },
});
export const Say = styled('p')({ margin: `${rem(-4)} 0 ${rem(4)}`, fontSize: rem(32), lineHeight: 1.08, fontWeight: Bold._700, letterSpacing: '-0.055em', [PHONE]: { fontSize: rem(27) } });
export const Note = styled('p')({ margin: `0 0 ${rem(14)}`, fontSize: rem(15.5), lineHeight: 1.4, color: 'var(--mut)' });
export const Empty = styled('p')({ flex: 1, display: 'grid', placeContent: 'center', margin: 0, padding: `${rem(32)} ${rem(16)}`, borderRadius: rem(20), backgroundColor: 'var(--soft)', fontSize: rem(16.5), lineHeight: 1.45, textAlign: 'center', color: 'var(--mut)' });

export const Rows = styled('ul')({ listStyle: 'none', margin: 0, padding: 0, '& > li + li': { borderTop: '1px solid var(--line)' } });
export const RowText = styled('span')({ flex: 1, minWidth: 0, '& b': { display: 'block', fontSize: rem(17), lineHeight: 1.25, fontWeight: 650, letterSpacing: '-0.025em', overflowWrap: 'anywhere' }, '& small': { display: 'block', marginTop: rem(1), fontSize: rem(15.5), lineHeight: 1.35, color: 'var(--mut)', overflowWrap: 'anywhere' }, '& small.bad': { color: 'var(--bad)', fontWeight: 600 } });
export const RowLine = styled('div')({ display: 'flex', alignItems: 'center', gap: rem(12), minHeight: rem(58), padding: `${rem(8)} 0` });
export const Answer = styled('span')({ display: 'flex', gap: rem(8), '& > *': { flex: 1, minWidth: rem(86) }, [PHONE]: { width: '100%' } });
export const RowButton = styled(ButtonBase)({ width: `calc(100% + ${rem(16)})`, marginInline: rem(-8), justifyContent: 'flex-start', gap: rem(13), minHeight: rem(60), padding: `${rem(9)} ${rem(8)}`, borderRadius: rem(14), textAlign: 'left', '&:hover': { backgroundColor: 'var(--soft)' }, '& > svg': { color: 'var(--mut)' }, ...focus });
export const Amount = styled('b')({ flex: 'none', fontSize: rem(17), fontWeight: 650, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' });
export const Number3 = styled('div')({ display: 'flex', gap: rem(26), marginBottom: rem(18), '& span': { fontSize: rem(16), color: 'var(--mut)' }, '& b': { display: 'block', fontSize: rem(46), lineHeight: 1, letterSpacing: '-0.06em', color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' }, '& .bad b': { color: 'var(--bad)' } });

const FACES = ['#2F6B4F', '#7A5230', '#35608C', '#7B4A86', '#8A3B4C', '#3D6470'];
export const Face = styled('span', hide$)<{ $size: number; $n: number }>(({ $size, $n }) => ({
  flex: 'none', display: 'grid', placeItems: 'center', width: rem($size), height: rem($size), overflow: 'hidden', borderRadius: '50%', backgroundColor: FACES[Math.abs($n) % FACES.length], color: '#fff', fontSize: rem($size * 0.37), fontWeight: Bold._700, letterSpacing: '-0.03em', '& img': { width: '100%', height: '100%', objectFit: 'cover' },
}));
export const NoFace = styled('span', hide$)<{ $size: number }>(({ $size }) => ({ flex: 'none', display: 'grid', placeItems: 'center', width: rem($size), height: rem($size), boxSizing: 'border-box', borderRadius: '50%', border: '2px dashed var(--then)', color: 'var(--mut)', '& svg': { fontSize: rem($size * 0.48) } }));
export const Faces = styled('span')({ display: 'flex', '& > *': { boxShadow: '0 0 0 2px var(--paper)' }, '& > * + *': { marginLeft: rem(-5) } });

// ─── The team today ───────────────────────────────────────────────────────────

export const Hours = styled('div')({ position: 'relative', height: rem(26), margin: `${rem(6)} 0 ${rem(4)}`, fontSize: rem(15), color: ON_NIGHT, fontVariantNumeric: 'tabular-nums', '& span': { position: 'absolute', transform: 'translateX(-50%)' }, '& span:first-of-type': { transform: 'none' }, '& .end': { transform: 'translateX(-100%)' }, '& b': { position: 'absolute', zIndex: 1, transform: 'translateX(-50%)', top: rem(-3), padding: `${rem(2)} ${rem(8)}`, borderRadius: rem(9), backgroundColor: '#fff', color: INK, whiteSpace: 'nowrap' } });
export const Person = styled('li')({ padding: `${rem(12)} 0`, borderTop: '1px solid rgba(255,255,255,.13)' });
export const PersonTop = styled(ButtonBase)({ width: '100%', justifyContent: 'flex-start', gap: rem(12), marginBottom: rem(9), borderRadius: rem(12), textAlign: 'left', '& b': { display: 'block', fontSize: rem(17), lineHeight: 1.25, fontWeight: 650 }, '& small': { display: 'block', fontSize: rem(15.5), lineHeight: 1.35, color: ON_NIGHT, overflowWrap: 'anywhere' }, '& small.late': { color: '#FFB4A8' }, '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 3 } });
export const Track = styled('div')({ position: 'relative', height: rem(20), borderRadius: rem(9), backgroundColor: 'rgba(255,255,255,.07)' });
export const TrackBar = styled('i', hide$)<{ $kind: 'now' | 'late' | 'booked' }>(({ $kind }) => ({
  position: 'absolute', top: 0, bottom: 0, minWidth: rem(8), boxSizing: 'border-box', borderRadius: rem(9), transformOrigin: 'left center', animation: `${growX} .7s ${SMOOTH} backwards`, ...calm,
  ...($kind === 'booked' ? { border: '1.5px solid #8A959C' } : { backgroundColor: $kind === 'late' ? '#FFB4A8' : LIME }),
}));
export const GiveJob = styled(ButtonBase)({ width: '100%', minHeight: rem(44), borderRadius: rem(13), boxShadow: `inset 0 0 0 1.5px ${LIME}`, color: LIME, fontSize: rem(16), fontWeight: Bold._700, '&:hover': { backgroundColor: 'rgba(163,230,53,.12)' }, '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 2 } });
export const Key = styled('p')({ display: 'flex', flexWrap: 'wrap', gap: `${rem(6)} ${rem(18)}`, margin: `${rem(12)} 0 0`, fontSize: rem(15), color: ON_NIGHT, '& span': { display: 'flex', alignItems: 'center', gap: rem(8) }, '& i': { position: 'static', width: rem(16), height: rem(12), minWidth: 0, borderRadius: rem(4), animation: 'none' } });

// ─── The workflow ─────────────────────────────────────────────────────────────

export const FlowTop = styled('div')({ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: rem(12), '& > p': { margin: '0 0 0 auto', fontSize: rem(16), color: 'var(--mut)', '& b': { fontSize: rem(20), letterSpacing: '-0.04em', color: 'var(--ink)' }, '& strong': { fontWeight: 650, color: 'var(--bad)' } } });
export const Picker = styled(ButtonBase)({
  minWidth: 0, maxWidth: '100%', minHeight: rem(54), gap: rem(11), padding: `${rem(7)} ${rem(12)} ${rem(7)} ${rem(8)}`, borderRadius: rem(17), backgroundColor: 'var(--soft)', textAlign: 'left', ...focus,
  '& > i': { flex: 'none', display: 'grid', placeItems: 'center', width: rem(38), height: rem(38), borderRadius: rem(12), backgroundColor: INK, color: LIME, '& svg': { fontSize: rem(21) } }, '& > span': { minWidth: 0 },
  '& b': { display: 'block', fontSize: rem(17), lineHeight: 1.2, fontWeight: 650, letterSpacing: '-0.025em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }, '& small': { display: 'block', fontSize: rem(14.5), lineHeight: 1.25, color: 'var(--mut)' }, '& > svg': { color: 'var(--mut)', transition: 'transform .25s' }, '&[aria-expanded=true] > svg': { transform: 'rotate(180deg)' },
});
export const Menu = styled(Colours)({ width: `min(${rem(380)}, calc(100vw - ${rem(32)}))`, maxHeight: rem(420), overflowY: 'auto', boxSizing: 'border-box', padding: rem(8), backgroundColor: 'var(--paper)' });
export const MenuRow = styled('div', hide$)<{ $on: boolean }>(({ $on }) => ({ display: 'flex', alignItems: 'center', gap: rem(6), paddingRight: rem(8), borderRadius: rem(14), backgroundColor: $on ? 'var(--pick)' : 'transparent', '& > button:first-of-type': { flex: 1, minWidth: 0, minHeight: rem(54), justifyContent: 'flex-start', padding: `${rem(8)} ${rem(14)}`, borderRadius: rem(14), fontSize: rem(16.5), fontWeight: 650, letterSpacing: '-0.02em', textAlign: 'left', overflowWrap: 'anywhere', ...focus } }));

/** As many in a row as fit, and even rows when there are too many for one */
const inRow = (n: number, most: number) => `repeat(${Math.max(1, Math.ceil(n / Math.ceil(n / most)))}, minmax(0, 1fr))`;
export const Stages = styled('div', hide$)<{ $n: number }>(({ $n }) => ({ position: 'relative', display: 'grid', gridTemplateColumns: inRow($n, 7), margin: `${rem(16)} 0 ${rem(14)}`, [PHONE]: { gridTemplateColumns: inRow($n, 5), margin: `${rem(14)} 0 ${rem(10)}` } }));
export const Glide = styled('i')({ position: 'absolute', top: 0, left: 0, borderRadius: rem(22), backgroundColor: 'var(--pick)', transition: 'transform .5s cubic-bezier(.3,1.25,.4,1), width .3s, height .3s', '@media (prefers-reduced-motion: reduce)': { transition: 'none' } });
export const StageButton = styled(ButtonBase, hide$)<{ $on: boolean; $some: boolean; $edge: '' | 'first' | 'last' | 'only' }>(({ $on, $some, $edge }) => ({
  position: 'relative', minWidth: 0, flexDirection: 'column', justifyContent: 'flex-start', padding: `${rem(14)} ${rem(3)} ${rem(13)}`, borderRadius: rem(22), fontSize: rem(15), lineHeight: 1.2, fontWeight: 600, letterSpacing: '-0.035em', textAlign: 'center', overflowWrap: 'anywhere', ...focus,
  '&::before': { content: $edge === 'only' ? 'none' : '""', position: 'absolute', top: rem(37), height: rem(3), left: $edge === 'first' ? '50%' : 0, right: $edge === 'last' ? '50%' : 0, backgroundColor: 'var(--line)' },
  '& > b': { position: 'relative', display: 'grid', placeItems: 'center', width: rem(50), height: rem(50), marginBottom: rem(10), borderRadius: '50%', fontSize: rem(21), letterSpacing: '-0.04em', transition: 'background-color .3s, color .3s, box-shadow .3s', boxShadow: `0 0 0 5px ${$on ? 'transparent' : 'var(--paper)'}`, backgroundColor: $on ? INK : $some ? LIME : 'color-mix(in srgb, var(--then) 45%, var(--paper))', color: $on ? LIME : $some ? INK : 'var(--mut)' },
  '& > b > i': { position: 'absolute', top: rem(-2), right: rem(-2), width: rem(13), height: rem(13), borderRadius: '50%', backgroundColor: floowColors.ui.dangerFill, boxShadow: '0 0 0 2.5px var(--paper)' },
  [PHONE]: { padding: `${rem(12)} ${rem(1)} ${rem(11)}`, fontSize: rem(14), '&::before': { top: rem(30) }, '& > b': { width: rem(39), height: rem(39), fontSize: rem(17) } },
}));
export const FlowJobs = styled('ul')({ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: rem(6) });
export const FlowJob = styled('li', hide$)<{ $open: boolean; $back: boolean; $n: number }>(({ $open, $back, $n }) => ({ overflow: 'hidden', borderRadius: rem(18), backgroundColor: $open ? 'var(--pick)' : 'var(--soft)', transition: 'background-color .25s', animation: `${$back ? fromLeft : fromRight} .38s ${SMOOTH} ${$n * 0.05}s backwards`, ...calm }));
export const FlowJobTop = styled(ButtonBase)({ width: '100%', justifyContent: 'flex-start', gap: rem(13), minHeight: rem(56), padding: `${rem(7)} ${rem(13)}`, textAlign: 'left', '& > svg': { color: 'var(--mut)', transition: 'transform .25s' }, '&[aria-expanded=true] > svg': { transform: 'rotate(180deg)' }, '&:focus-visible': { outline: '2px solid var(--focus)', outlineOffset: -2 } });
export const Fold = styled('div', hide$)<{ $open: boolean }>(({ $open }) => ({ display: 'grid', gridTemplateRows: $open ? '1fr' : '0fr', transition: `grid-template-rows .32s ${SMOOTH}`, '& > div': { minHeight: 0, overflow: 'hidden', visibility: $open ? 'visible' : 'hidden', transition: 'visibility .32s' }, '@media (prefers-reduced-motion: reduce)': { transition: 'none' } }));
export const FoldIn = styled('div')({ padding: `${rem(2)} ${rem(13)} ${rem(14)}`, '& p': { margin: `0 0 ${rem(11)}`, fontSize: rem(16), lineHeight: 1.4, color: 'var(--mut)', overflowWrap: 'anywhere' }, '& > div': { display: 'flex', flexWrap: 'wrap', gap: rem(8), '& > *': { flex: `1 1 ${rem(140)}`, paddingInline: rem(8) } } });
export const Columns = styled('ol')({ listStyle: 'none', margin: `${rem(20)} 0 0`, padding: 0, display: 'grid', gap: rem(10), alignItems: 'start', gridTemplateColumns: `repeat(auto-fit, minmax(${rem(156)}, 1fr))` });
export const Column = styled('li', hide$)<{ $n: number }>(({ $n }) => ({ minWidth: 0, padding: `${rem(14)} ${rem(10)} ${rem(10)}`, borderRadius: rem(22), backgroundColor: 'var(--soft)', animation: `${fromRight} .38s ${SMOOTH} ${$n * 0.05}s backwards`, ...calm, '& > h3': { display: 'flex', alignItems: 'baseline', gap: rem(8), margin: `0 ${rem(5)}`, fontSize: rem(16.5), lineHeight: 1.25, fontWeight: 650, letterSpacing: '-0.03em', overflowWrap: 'anywhere', '& span': { flex: 1, minWidth: 0 }, '& b': { fontSize: rem(22), letterSpacing: '-0.05em' } } }));
export const ColumnBar = styled('i')({ display: 'block', height: rem(6), margin: `${rem(9)} ${rem(5)} ${rem(13)}`, borderRadius: rem(3), backgroundColor: 'var(--bar)', '& i': { display: 'block', height: '100%', borderRadius: rem(3), backgroundColor: LIME, transformOrigin: 'left', animation: `${growX} .7s ${SMOOTH} backwards`, ...calm } });
export const Card = styled('div', hide$)<{ $open: boolean; $late: boolean }>(({ $open, $late }) => ({ overflow: 'hidden', borderRadius: rem(16), backgroundColor: 'var(--paper)', boxShadow: $open ? '0 0 0 2px var(--now)' : $late ? '0 0 0 1.5px var(--bad)' : '0 1px 2px rgba(20,23,28,.08), 0 0 0 1px var(--line)', transition: 'box-shadow .25s, transform .2s', '&:hover': { transform: 'translateY(-2px)' } }));

// ─── Charts ───────────────────────────────────────────────────────────────────

export const Switch = styled('span')({ display: 'inline-flex', padding: rem(4), borderRadius: rem(14), backgroundColor: 'var(--soft)' });
export const SwitchButton = styled(ButtonBase, hide$)<{ $on: boolean }>(({ $on }) => ({ minHeight: rem(42), padding: `0 ${rem(14)}`, borderRadius: rem(11), fontSize: rem(15.5), fontWeight: 600, backgroundColor: $on ? 'var(--paper)' : 'transparent', color: 'inherit', boxShadow: $on ? '0 1px 3px rgba(20,23,28,.25)' : 'none', transition: 'background-color .2s', ...focus }));
export const Legend = styled('div')({ display: 'flex', flexWrap: 'wrap', gap: `${rem(4)} ${rem(18)}`, margin: `${rem(10)} 0 ${rem(14)}`, fontSize: rem(15.5), color: 'var(--mut)', '& > span': { display: 'flex', alignItems: 'center', gap: rem(8) }, '& i': { width: rem(14), height: rem(14), borderRadius: rem(4) }, '& p': { margin: '0 0 0 auto', fontVariantNumeric: 'tabular-nums', '& b': { color: 'var(--ink)' }, [PHONE]: { width: '100%', margin: 0 } } });
export const Plot = styled('div')({ display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr)', columnGap: rem(9), fontSize: rem(14.5), color: 'var(--mut)', fontVariantNumeric: 'tabular-nums' });
export const Scale = styled('div')({ position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'flex-end', margin: `${rem(-9)} 0`, lineHeight: rem(18), whiteSpace: 'nowrap' });
export const Field = styled('div', hide$)<{ $lines: number }>(({ $lines }) => ({ position: 'relative', height: rem(224), backgroundImage: 'linear-gradient(to bottom, var(--line) 1px, transparent 1px)', backgroundSize: `100% calc((100% - 1px) / ${$lines})`, '& > svg': { position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }, [PHONE]: { height: rem(196) } }));
export const Pairs = styled('div')({ position: 'absolute', inset: 0, display: 'flex' });
export const PairBox = styled(ButtonBase, hide$)<{ $on: boolean }>(({ $on }) => ({ flex: 1, minWidth: 0, alignItems: 'flex-end', gap: 2, height: '100%', borderRadius: rem(9), backgroundColor: $on ? 'var(--pick)' : 'transparent', transition: 'background-color .2s', '&:focus-visible': { outline: '2px solid var(--focus)', outlineOffset: -2 } }));
export const PairBar = styled('i', hide$)<{ $n: number }>(({ $n }) => ({ width: `min(${rem(28)}, 40%)`, borderRadius: `${rem(4)} ${rem(4)} 0 0`, transformOrigin: 'bottom', animation: `${growY} .7s ${SMOOTH} ${$n * 0.035}s backwards`, ...calm }));
export const Under = styled('div')({ gridColumn: 2, display: 'flex', marginTop: rem(8), letterSpacing: '-0.03em', '& span': { flex: 1, minWidth: 0, textAlign: 'center', overflow: 'hidden', whiteSpace: 'nowrap' }, '& .on': { color: 'var(--ink)', fontWeight: 600 } });
export const Reveal = styled('g')({ animation: `${reveal} 1.1s ${SMOOTH} backwards`, ...calm });
export const DotAt = styled('i')({ position: 'absolute', width: rem(12), height: rem(12), margin: rem(-6), borderRadius: '50%', boxShadow: '0 0 0 2.5px var(--paper)', pointerEvents: 'none' });
export const Shares = styled('ol')({ listStyle: 'none', margin: `${rem(14)} 0 0`, padding: 0, display: 'grid', gap: rem(13), '& p': { display: 'flex', alignItems: 'baseline', gap: rem(10), margin: `0 0 ${rem(6)}`, fontSize: rem(16.5), '& b': { fontWeight: 650, letterSpacing: '-0.02em', overflowWrap: 'anywhere' }, '& span': { flex: 1, fontSize: rem(15), color: 'var(--mut)', whiteSpace: 'nowrap' } } });
export const Meter = styled('span')({ display: 'block', height: rem(12), borderRadius: rem(4), backgroundColor: 'var(--bar)', '& i': { display: 'block', height: '100%', borderRadius: `0 ${rem(4)} ${rem(4)} 0`, transformOrigin: 'left', animation: `${growX} .7s ${SMOOTH} backwards`, ...calm } });
export const Compare = styled('div')({ marginTop: rem(20), paddingTop: rem(16), borderTop: '1px solid var(--line)', '& > b': { display: 'block', marginBottom: rem(8), fontSize: rem(17), letterSpacing: '-0.025em' }, '& span': { display: 'flex', alignItems: 'center', gap: rem(10), minHeight: rem(24), fontSize: rem(15.5) }, '& i': { flex: 'none', height: rem(12), minWidth: 2, borderRadius: `0 ${rem(4)} ${rem(4)} 0`, transformOrigin: 'left', animation: `${growX} .7s ${SMOOTH} backwards`, ...calm } });
export const Days = styled('div')({ display: 'grid', gridTemplateColumns: `auto repeat(7, minmax(0, 1fr))`, gap: rem(5), marginTop: rem(10), fontSize: rem(15), color: 'var(--mut)', '& > span': { alignSelf: 'center', textAlign: 'center' }, '& > .week': { paddingRight: rem(6), textAlign: 'left', whiteSpace: 'nowrap' } });
export const DayBox = styled('b', hide$)<{ $level: number; $today: boolean }>(({ theme, $level, $today }) => {
  const [back, front] = theme.palette.mode === 'dark'
    ? [['var(--soft)', 'var(--mut)'], ['#2F4215', '#fff'], ['#5C8A1C', '#fff'], [LIME, INK]][$level]
    : [['var(--soft)', 'var(--mut)'], ['#E3EFCB', INK], ['#9CC457', INK], ['#4C7A0C', '#fff']][$level];
  return { display: 'grid', placeItems: 'center', height: rem(43), borderRadius: rem(12), backgroundColor: back, color: front, fontSize: rem(16), fontWeight: 650, boxShadow: $today ? 'inset 0 0 0 2px var(--ink)' : 'none', animation: `${appear} .5s backwards`, ...calm };
});

export const River = styled('div')({ position: 'relative', height: rem(330), marginTop: rem(18), [PHONE]: { height: rem(280) }, '& > svg': { position: 'absolute', left: 0, top: 0, width: '60%', height: '100%', [PHONE]: { width: '50%' } } });
/** The money that is waiting for an invoice lights up twice, as that is the part to act on */
export const Lit = styled('path')({ animation: `${glow} .9s 1.4s 2`, ...calm });
export const RiverPart = styled('span', hide$)<{ $n: number }>(({ $n }) => ({ position: 'absolute', left: `calc(60% + ${rem(12)})`, [PHONE]: { left: `calc(50% + ${rem(12)})` }, right: 0, transform: 'translateY(-50%)', color: ON_NIGHT, fontSize: rem(15), lineHeight: 1.3, '& b': { display: 'block', fontSize: rem(22), lineHeight: 1.15, letterSpacing: '-0.04em', color: '#fff', fontVariantNumeric: 'tabular-nums' }, '& > span': { display: 'block', animation: `${rise} .5s ${SMOOTH} ${0.7 + $n * 0.15}s backwards`, ...calm } }));

export const Months = styled('div')({ display: 'grid', gap: rem(10), gridTemplateColumns: `repeat(auto-fit, minmax(${rem(150)}, 1fr))`, [PHONE]: { gridTemplateColumns: 'minmax(0, 1fr)' }, '& > div': { padding: `${rem(14)} ${rem(16)}`, borderRadius: rem(20), backgroundColor: 'var(--soft)' }, '& h3': { margin: 0, fontSize: rem(16), fontWeight: 600, color: 'var(--mut)' }, '& p': { margin: `${rem(4)} 0`, fontSize: rem(31), lineHeight: 1.1, fontWeight: Bold._700, letterSpacing: '-0.055em' }, '& span': { fontSize: rem(15.5), fontWeight: 600 }, '& .good': { color: 'var(--good)' } });
export const Road = styled('ol')({ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: rem(10), gridTemplateColumns: 'minmax(0, 1fr)', '@container home (min-width: 560px)': { gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }, '& li': { display: 'flex', flexDirection: 'column', padding: rem(16), borderRadius: rem(22), backgroundColor: 'var(--soft)' }, '& h3': { display: 'flex', alignItems: 'center', gap: rem(10), margin: 0, fontSize: rem(16.5), fontWeight: 650, letterSpacing: '-0.03em' }, '& h3 i': { width: rem(12), height: rem(12), flex: 'none', borderRadius: '50%' }, '& p': { margin: `${rem(10)} 0 ${rem(2)}`, fontSize: rem(30), lineHeight: 1.1, fontWeight: Bold._700, letterSpacing: '-0.055em', fontVariantNumeric: 'tabular-nums' }, '& small': { marginBottom: rem(14), fontSize: rem(15.5), color: 'var(--mut)' }, '& button': { marginTop: 'auto' } });

// ─── Organise and the cards below ─────────────────────────────────────────────

export const Library = styled('section')({ marginTop: rem(14), padding: rem(24), borderRadius: rem(28), backgroundColor: 'var(--pick)', animation: `${appear} .25s`, ...calm, [PHONE]: { padding: `${rem(20)} ${rem(14)}` }, '& > header': { display: 'flex', alignItems: 'center', gap: rem(14), '& > span': { flex: 1 }, '& h2': { margin: 0, fontSize: rem(24), lineHeight: 1.15, fontWeight: Bold._700, letterSpacing: '-0.045em' }, '& p': { margin: `${rem(4)} 0 0`, fontSize: rem(16), lineHeight: 1.4 } }, '& > h3': { margin: `${rem(20)} 0 ${rem(10)}`, fontSize: rem(17), fontWeight: Bold._700, letterSpacing: '-0.03em', '& span': { fontWeight: 500, letterSpacing: 0, opacity: 0.75 } } });
export const Choices = styled('div')({ display: 'grid', gap: rem(10), gridTemplateColumns: `repeat(auto-fill, minmax(${rem(205)}, 1fr))`, [PHONE]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' } });
export const Choice = styled(ButtonBase, hide$)<{ $on: boolean }>(({ $on }) => ({ alignItems: 'flex-start', justifyContent: 'space-between', gap: rem(8), minWidth: 0, minHeight: rem(66), padding: `${rem(12)} ${rem(12)} ${rem(12)} ${rem(15)}`, borderRadius: rem(20), backgroundColor: 'var(--paper)', boxShadow: $on ? 'inset 0 0 0 2.5px var(--now)' : '0 1px 2px rgba(20,23,28,.08)', textAlign: 'left', transition: 'box-shadow .2s', ...focus, '& b': { display: 'block', fontSize: rem(16), lineHeight: 1.25, fontWeight: 650, letterSpacing: '-0.025em' }, '& small': { fontSize: rem(15), color: 'var(--mut)' }, '& > i': { flex: 'none', display: 'grid', placeItems: 'center', width: rem(32), height: rem(32), borderRadius: '50%', backgroundColor: $on ? LIME : 'var(--strong)', color: $on ? INK : 'var(--on-strong)', '& svg': { fontSize: rem(19) } } }));
export const Cards = styled('div')({ display: 'grid', gap: rem(14), marginTop: rem(14), gridTemplateColumns: 'minmax(0, 1fr)', gridAutoFlow: 'dense', [WIDE]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }, '@container home (min-width: 1640px)': { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' } });
export const Panel = styled('section', hide$)<{ $night?: boolean; $full?: boolean; $edit: boolean }>(({ $night, $full, $edit }) => ({ gridColumn: $full ? '1 / -1' : undefined, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden', borderRadius: rem(26), boxShadow: $edit ? `0 0 0 3px ${LIME}` : $night ? 'var(--night-edge)' : 'var(--edge)', ...($night ? { background: NIGHT, color: '#fff' } : { backgroundColor: 'var(--paper)' }), animation: `${rise} .35s ${SMOOTH}`, ...calm }));
export const PanelBar = styled('div')({ display: 'flex', alignItems: 'center', gap: rem(8), padding: `${rem(10)} ${rem(12)}`, backgroundColor: 'var(--paper)', color: 'var(--ink)', borderBottom: '1px solid var(--line)', '& > b': { flex: 1, minWidth: 0, paddingLeft: rem(6), fontSize: rem(16), letterSpacing: '-0.02em' }, '& > button:not(:last-of-type)': { width: rem(46), padding: 0 } });
export const PanelIn = styled('div')({ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, padding: rem(26), [PHONE]: { padding: rem(20) } });
/** A part of the old dashboard, without its own frame */
export const Frameless = styled('div', hide$)<{ $fill?: boolean }>(({ $fill }) => ({ flex: 1, display: 'flex', minHeight: $fill ? rem(500) : undefined, '& > div': { width: '100%', height: $fill ? 'auto' : undefined, flex: 1, padding: 0, border: 0, boxShadow: 'none', backgroundColor: 'transparent' } }));

export const PickWindow = styled(Colours)({ display: 'flex', flexDirection: 'column', minHeight: 0, padding: rem(22), backgroundColor: 'var(--paper)', '& > header': { display: 'flex', alignItems: 'center', gap: rem(12), marginBottom: rem(14), '& > span': { flex: 1 }, '& small': { fontSize: rem(15.5), color: 'var(--mut)' }, '& h2': { margin: 0, fontSize: rem(22), lineHeight: 1.2, fontWeight: Bold._700, letterSpacing: '-0.04em' } } });
export const PickRows = styled('div')({ display: 'grid', gap: rem(8), overflowY: 'auto', margin: rem(-3), padding: rem(3), '& > button': { width: '100%', marginInline: 0, minHeight: rem(62), padding: `${rem(8)} ${rem(14)}`, borderRadius: rem(16), backgroundColor: 'var(--soft)' } });
export const Find = styled(InputBase)({ flex: 'none', minHeight: rem(50), marginBottom: rem(10), padding: `0 ${rem(16)}`, borderRadius: rem(15), backgroundColor: 'var(--soft)', color: 'inherit', fontSize: rem(16.5), '& input::placeholder': { color: 'var(--mut)', opacity: 1 }, '&.Mui-focused': { outline: '2px solid var(--focus)' } });
