import { ButtonBase, keyframes, styled } from '@mui/material';
import { rem, Bold } from '../../../components/UI/Typography/utility';
import { floowColors } from '../../../theme/colors';

const { lime: LIME, ink: INK } = floowColors.brand;
/** The page looks the same for every customer, whatever their phone is set to. */
const PAPER = '#F3F4EF';
const QUIET = '#5A6165';
const FADED = '#7E8580';
const LINE = '1px solid rgba(20,23,28,.1)';
const NIGHT = 'radial-gradient(85% 60% at 50% -12%, #46525C 0, #232A31 46%, #14171C 100%)';

/** Side by side when it all fits on one screen, one above the other when it doesn't */
export const BESIDE = '@media (min-width: 1080px) and (min-height: 600px)';
const PHONE = '@media (max-width: 599.98px)';
/** A phone on its side has no room for a picture that stays in view */
const LOW = '@media (max-height: 559.98px)';
const calm = { '@media (prefers-reduced-motion: reduce)': { animation: 'none', transition: 'none' } };
const focus = { '&:focus-visible': { outline: `3px solid ${INK}`, outlineOffset: 3 } };
const lines = (number: number) => ({ display: '-webkit-box', WebkitBoxOrient: 'vertical' as const, WebkitLineClamp: number, overflow: 'hidden' });
const hide$ = { shouldForwardProp: (p: PropertyKey) => !String(p).startsWith('$') };

const wipe = keyframes`from { clip-path: inset(0 0 100% 0 round 34px); } to { clip-path: inset(0 0 0 0 round 34px); }`;
const settle = keyframes`from { transform: scale(1.12); } to { transform: none; }`;
const unfold = keyframes`from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: none; }`;
const hang = keyframes`from { opacity: 0; transform: translateY(-26px) scale(.965); } to { opacity: 1; transform: none; }`;
const shine = keyframes`from { transform: translateX(-160%) skewX(-18deg); } to { transform: translateX(520%) skewX(-18deg); }`;

export const Page = styled('div')({
  colorScheme: 'light',
  minHeight: '100dvh',
  boxSizing: 'border-box',
  backgroundColor: PAPER,
  color: INK,
  display: 'flex',
  flexDirection: 'column',
  padding: rem(20),
  // One above the other: company, picture, buttons, names
  '& nav': { order: 2 }, '& main': { order: 3 }, '& footer': { order: 4 },
  [BESIDE]: { display: 'grid', gridTemplateColumns: `clamp(${rem(440)}, 41.6vw, ${rem(760)}) minmax(0, 1fr)`, height: '100dvh', padding: 0 },
  // The buttons at the bottom lie over the page
  [PHONE]: { padding: `0 ${rem(10)} calc(${rem(104)} + env(safe-area-inset-bottom))` },
});
export const Side = styled('div')({
  display: 'contents',
  [BESIDE]: { display: 'flex', '& > nav, & > main, & > footer': { order: 0 }, flexDirection: 'column', minHeight: 0, padding: `clamp(${rem(20)}, 3.8vh, ${rem(48)}) clamp(${rem(24)}, 2.8vw, ${rem(56)}) clamp(${rem(18)}, 3.3vh, ${rem(40)}) clamp(${rem(28)}, 3.6vw, ${rem(72)})` },
});

// ── The company ──────────────────────────────────────────────────────────────
export const Top = styled('header')({
  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: rem(12), padding: `0 ${rem(4)} ${rem(18)}`,
  [BESIDE]: { padding: 0 },
  [PHONE]: { padding: `${rem(14)} ${rem(4)}` },
});
export const Who = styled('div')({
  display: 'flex', alignItems: 'center', gap: rem(15), minWidth: 0,
  '& > div': { minWidth: 0 },
  '& h1': { margin: 0, fontSize: rem(23), lineHeight: 1.12, fontWeight: Bold._700, letterSpacing: '-0.045em', overflowWrap: 'anywhere', ...lines(2) },
  '& p': { margin: `${rem(3)} 0 0`, fontSize: rem(16), lineHeight: 1.3, letterSpacing: '-0.015em', color: QUIET, ...lines(2) },
  [PHONE]: { gap: rem(12), '& h1': { fontSize: rem(19) }, '& p': { fontSize: rem(15) } },
});
export const Logo = styled('span', hide$)<{ $picture: boolean }>(({ $picture }) => ({
  flex: 'none', display: 'grid', placeItems: 'center', width: rem(60), height: rem(60), boxSizing: 'border-box', overflow: 'hidden', borderRadius: rem(18),
  backgroundColor: $picture ? '#fff' : LIME, color: INK, padding: $picture ? rem(6) : 0, boxShadow: $picture ? '0 0 0 1px rgba(20,23,28,.1)' : 'none',
  fontSize: rem(21), fontWeight: Bold._800, letterSpacing: '-0.04em',
  '& img': { width: '100%', height: '100%', objectFit: 'contain' },
  [PHONE]: { width: rem(48), height: rem(48), borderRadius: rem(15), fontSize: rem(17) },
}));
const website = {
  flex: 'none', alignItems: 'center', justifyContent: 'center', gap: rem(9), borderRadius: rem(20), backgroundColor: LIME, color: INK, fontWeight: Bold._700, letterSpacing: '-0.03em', textDecoration: 'none', whiteSpace: 'nowrap' as const,
  transition: 'filter .15s, transform .15s', '&:hover': { filter: 'brightness(1.05)' }, '&:active': { transform: 'scale(.98)' }, '& svg': { fontSize: rem(21) }, ...focus, ...calm,
};
/** At the bottom on a computer, at the top on anything smaller */
export const WebsiteTop = styled('a')({ ...website, display: 'inline-flex', minHeight: rem(56), padding: `0 ${rem(22)}`, fontSize: rem(17), '& .short': { display: 'none' }, [BESIDE]: { display: 'none' }, [PHONE]: { minHeight: rem(48), padding: `0 ${rem(15)}`, borderRadius: rem(16), fontSize: rem(16), '& .long, & svg': { display: 'none' }, '& .short': { display: 'inline' } } });
export const WebsiteLow = styled('a')({ ...website, display: 'none', minHeight: rem(58), padding: `0 ${rem(25)}`, fontSize: rem(17.5), [BESIDE]: { display: 'inline-flex' } });

// ── The three buttons ────────────────────────────────────────────────────────
export const Views = styled('nav')({
  display: 'flex', alignSelf: 'flex-start', width: 'fit-content', gap: rem(4), padding: rem(5), borderRadius: rem(22), backgroundColor: 'rgba(20,23,28,.06)', margin: `${rem(18)} 0 ${rem(6)}`,
  [BESIDE]: { margin: `clamp(${rem(18)}, 3.6vh, ${rem(40)}) 0 ${rem(8)}` },
  [PHONE]: {
    position: 'fixed', zIndex: 5, left: rem(12), right: rem(12), bottom: `calc(${rem(12)} + env(safe-area-inset-bottom))`, width: 'auto', margin: 0, borderRadius: rem(24), backgroundColor: '#fff',
    boxShadow: '0 0 0 1px rgba(20,23,28,.08), 0 20px 40px -18px rgba(20,23,28,.45)',
  },
});
export const ViewButton = styled(ButtonBase, hide$)<{ $on: boolean }>(({ $on }) => ({
  minHeight: rem(48), padding: `0 ${rem(18)}`, borderRadius: rem(17), backgroundColor: $on ? INK : 'transparent', color: $on ? '#fff' : INK, fontFamily: 'inherit', fontSize: rem(16), fontWeight: Bold._600, letterSpacing: '-0.028em', whiteSpace: 'nowrap',
  transition: 'background-color .2s, color .2s', '&:hover': { boxShadow: $on ? 'none' : 'inset 0 0 0 2px rgba(20,23,28,.14)' }, ...focus, ...calm,
  [PHONE]: { flex: 1, minHeight: rem(50), padding: `0 ${rem(8)}`, borderRadius: rem(19), fontSize: rem(15.5) },
}));

// ── The names ────────────────────────────────────────────────────────────────
export const Middle = styled('main')({
  padding: `0 ${rem(6)}`,
  // In the middle while it is short, and scrolling from the top once it isn't
  [BESIDE]: { flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflowY: 'auto', scrollbarWidth: 'thin', padding: `${rem(14)} ${rem(6)} ${rem(14)} 0`, '& > *': { margin: 'auto 0', width: '100%' } },
  [PHONE]: { padding: `${rem(8)} ${rem(8)} 0` },
});
export const Names = styled('ul')({ margin: 0, padding: 0, listStyle: 'none', '& > li + li': { borderTop: LINE } });
export const Name = styled(ButtonBase, hide$)<{ $on: boolean }>(({ $on }) => ({
  display: 'block', width: '100%', minHeight: rem(48), padding: `${rem(15)} 0`, borderRadius: rem(10), textAlign: 'left', fontFamily: 'inherit', color: $on ? INK : FADED,
  fontSize: `clamp(${rem(29)}, 2.65vw, ${rem(48)})`, lineHeight: 1.1, fontWeight: Bold._700, letterSpacing: '-0.055em', overflowWrap: 'anywhere', transition: 'color .25s',
  '&:hover': { color: INK }, ...focus, ...calm,
  '& small': { display: 'block', marginTop: rem(6), fontSize: rem(16.5), lineHeight: 1.35, fontWeight: 500, letterSpacing: '-0.015em', color: QUIET },
  [PHONE]: { padding: `${rem(13)} 0`, fontSize: rem(25) },
}));
export const Story = styled('div')({
  padding: `0 0 ${rem(22)}`, animation: `${unfold} .4s cubic-bezier(.2,.8,.2,1)`, ...calm,
  '& > small': { fontSize: rem(16), fontWeight: Bold._600, letterSpacing: '-0.015em', color: '#4D7C0F' },
});
export const Words = styled('div')({
  maxWidth: rem(560), marginTop: rem(7), fontSize: rem(18), lineHeight: 1.5, letterSpacing: '-0.012em', overflowWrap: 'anywhere',
  '& > :first-of-type': { marginTop: 0 }, '& > :last-child': { marginBottom: 0 }, '& p': { margin: `0 0 ${rem(10)}` }, '& h1, & h2, & h3': { margin: `${rem(14)} 0 ${rem(6)}`, fontSize: rem(21), lineHeight: 1.2, letterSpacing: '-0.035em' },
  '& ul, & ol': { margin: `0 0 ${rem(10)}`, paddingLeft: rem(22) }, '& blockquote': { margin: `0 0 ${rem(10)}`, paddingLeft: rem(14), borderLeft: `3px solid ${LIME}` }, '& a': { color: 'inherit' }, '& img': { maxWidth: '100%' },
  [PHONE]: { fontSize: rem(17) },
});
export const FileLink = styled('a')({
  display: 'flex', alignItems: 'center', gap: rem(9), width: 'fit-content', maxWidth: '100%', minHeight: rem(46), boxSizing: 'border-box', marginTop: rem(10), padding: `${rem(8)} ${rem(15)}`, borderRadius: rem(14), backgroundColor: '#fff', color: INK, boxShadow: '0 0 0 1px rgba(20,23,28,.1)',
  fontSize: rem(16), fontWeight: Bold._600, letterSpacing: '-0.02em', textDecoration: 'none', overflowWrap: 'anywhere', '& svg': { flex: 'none', fontSize: rem(20) }, '&:hover': { boxShadow: '0 0 0 1px rgba(20,23,28,.35)' }, ...focus,
});
export const About = styled('div', hide$)<{ $long: 0 | 1 | 2 }>(({ $long }) => ({
  '& p': {
    margin: 0, whiteSpace: 'pre-line', overflowWrap: 'anywhere', letterSpacing: $long === 2 ? '-0.015em' : '-0.05em', fontWeight: $long === 2 ? 500 : Bold._700, lineHeight: $long === 2 ? 1.55 : 1.15,
    fontSize: [`clamp(${rem(30)}, 3.05vw, ${rem(56)})`, `clamp(${rem(23)}, 1.9vw, ${rem(34)})`, rem(18)][$long], [PHONE]: { fontSize: [rem(28), rem(22), rem(17)][$long] },
  },
  '& span': { display: 'flex', alignItems: 'center', gap: rem(9), marginTop: rem(22), fontSize: rem(17.5), fontWeight: Bold._600, letterSpacing: '-0.02em' },
  [PHONE]: { paddingTop: rem(6) },
}));
export const Nothing = styled('div')({ '& b': { display: 'block', fontSize: rem(29), lineHeight: 1.12, letterSpacing: '-0.05em' }, '& span': { display: 'block', marginTop: rem(8), fontSize: rem(17.5), lineHeight: 1.45, color: QUIET }, '& button': { marginTop: rem(18) }, [PHONE]: { '& b': { fontSize: rem(25) } } });
export const Foot = styled('footer')({
  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: rem(16), padding: `${rem(26)} ${rem(6)} ${rem(6)}`,
  '& > a:last-child': { display: 'inline-flex', alignItems: 'center', minHeight: rem(44), borderRadius: rem(8), fontSize: rem(15), color: QUIET, textDecoration: 'none', '&:hover': { color: INK }, ...focus },
  [BESIDE]: { padding: `${rem(14)} 0 0` }, [PHONE]: { padding: `${rem(18)} ${rem(8)} 0` },
});

// ── The big picture ──────────────────────────────────────────────────────────
/** Stays in view above the names, so a press further down can still be seen */
export const Stage = styled('div')({
  order: 1, flex: 'none', position: 'sticky', zIndex: 2, top: rem(10), height: `clamp(${rem(320)}, 43dvh, ${rem(520)})`,
  [BESIDE]: { position: 'static', height: 'auto', minHeight: 0, padding: `${rem(18)} ${rem(18)} ${rem(18)} 0`, '& > *': { height: '100%' } },
  [PHONE]: { height: `clamp(${rem(250)}, 42dvh, ${rem(380)})`, top: rem(8), '&::before': { content: '""', position: 'absolute', inset: `${rem(-8)} ${rem(-10)} ${rem(-6)}`, backgroundColor: PAPER } },
  [LOW]: { position: 'static', height: rem(300) },
});
export const Picture = styled('section', hide$)<{ $look: 'photo' | 'lime' | 'wall' | 'night' }>(({ $look }) => ({
  position: 'relative', height: '100%', overflow: 'hidden', borderRadius: rem(34), animation: `${wipe} .75s cubic-bezier(.7,0,.15,1)`, ...calm,
  background: { photo: '#DDE1DA', lime: LIME, wall: 'radial-gradient(75% 62% at 50% 34%, #F4F5F1 0%, #DDE1DA 58%, #C2C8C0 100%)', night: NIGHT }[$look],
  color: $look === 'night' ? '#fff' : INK,
  // Everything in it is measured from the room there is
  containerType: 'size',
  [PHONE]: { borderRadius: rem(28) },
}));
export const Photo = styled('img')({ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', animation: `${settle} 1.3s cubic-bezier(.2,.7,.2,1)`, ...calm });
export const Small = styled('div')({
  position: 'absolute', left: rem(22), bottom: rem(22), maxWidth: `calc(100% - ${rem(44)})`, boxSizing: 'border-box', display: 'flex', gap: rem(7), padding: rem(7), overflowX: 'auto', scrollbarWidth: 'none', borderRadius: rem(24), backgroundColor: 'rgba(255,255,255,.86)', backdropFilter: 'blur(14px)',
  [PHONE]: { left: rem(12), bottom: rem(12), maxWidth: `calc(100% - ${rem(24)})`, borderRadius: rem(20) },
});
export const SmallButton = styled(ButtonBase, hide$)<{ $on: boolean }>(({ $on }) => ({
  flex: 'none', width: rem(84), height: rem(64), overflow: 'hidden', borderRadius: rem(17), boxShadow: $on ? `0 0 0 3px ${INK}` : 'none', transition: 'box-shadow .15s', '& img': { width: '100%', height: '100%', objectFit: 'cover' }, '&:focus-visible': { outline: `3px solid ${INK}`, outlineOffset: 1 },
  [PHONE]: { width: rem(52), height: rem(52), borderRadius: rem(14) },
}));
export const Big = styled('div', hide$)<{ $letters: number }>(({ $letters }) => ({
  height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: rem(12), padding: 'clamp(22px, 6.6cqw, 72px)',
  '& svg': { fontSize: 'clamp(46px, 11cqw, 110px)', marginLeft: '-.08em' },
  // Shorter words are bigger, and always stay on the card
  '& b': { marginTop: 'auto', fontSize: `clamp(${rem(21)}, min(${$letters < 60 ? 9.6 : $letters < 120 ? 7.4 : 5.3}cqw, ${$letters < 60 ? 15 : $letters < 120 ? 11.5 : 8.6}cqh), ${rem(92)})`, lineHeight: 1.02, fontWeight: Bold._700, letterSpacing: '-0.058em', overflowWrap: 'anywhere', textWrap: 'balance' },
}));

// ── Certificates in metal ────────────────────────────────────────────────────
const METALS = { silver: ['#FBFCFC', '#C3CBD0', '#EDF1F3', '#8E9AA1'], gold: ['#FFF6E3', '#CDB283', '#F3E2BF', '#97794A'] } as const;
export type Metal = keyof typeof METALS;
const brushed = (turn: number) => `repeating-linear-gradient(${turn}deg, rgba(255,255,255,.1) 0 1px, rgba(0,0,0,.045) 1px 2px, rgba(255,255,255,0) 2px 4px)`;
const gleam = (light: number) => ({ content: '""', position: 'absolute' as const, zIndex: 2, top: '-10%', left: 0, width: '26%', height: '120%', pointerEvents: 'none' as const, background: `linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,${light}), rgba(255,255,255,0))`, animation: `${shine} 1.6s .45s cubic-bezier(.4,0,.2,1) both`, '@media (prefers-reduced-motion: reduce)': { display: 'none' } });

export const Wall = styled('div', hide$)<{ $wide: boolean }>(({ $wide }) => ({
  '--low': $wide ? 'clamp(64px, 11cqh, 96px)' : 'clamp(10px, 4cqh, 34px)',
  height: '100%', boxSizing: 'border-box', display: 'grid', placeItems: 'center', paddingBottom: 'var(--low)',
  // On a tall wall the button would lie over the corner
  '@container (min-width: 600px) and (max-aspect-ratio: 1.35)': { '--low': 'clamp(64px, 11cqh, 96px)' },
}));
/** As big as the wall allows, in the shape of the paper that is in it */
export const Frame = styled('div', hide$)<{ $metal: Metal; $shape: number; $ready: boolean }>(({ $metal, $shape, $ready }) => {
  const [a, b, c, d] = METALS[$metal];
  const side = (clip: string, colours: string, turn: number) => ({ content: '""', position: 'absolute' as const, inset: 0, clipPath: `polygon(${clip})`, background: `${brushed(turn)}, linear-gradient(${colours})` });
  return {
    '--bar': 'clamp(10px, 2.9cqmin, 26px)',
    '--mat': 'clamp(8px, 3cqmin, 28px)',
    '--edge': 'calc(2 * (var(--bar) + var(--mat)))',
    position: 'relative', boxSizing: 'border-box', overflow: 'hidden', borderRadius: 3, padding: 'calc(var(--bar) + var(--mat))',
    width: `min(calc(100cqw - 36px), calc((100cqh - var(--low) - clamp(20px, 9cqh, 90px) - var(--edge)) * ${$shape} + var(--edge)))`,
    visibility: $ready ? 'visible' : 'hidden',
    backgroundColor: '#FBFBF8',
    boxShadow: '0 3px 4px rgba(30,36,34,.28), 0 34px 60px -14px rgba(30,36,34,.5)',
    ...($ready && { animation: `${hang} .7s cubic-bezier(.16,.8,.2,1) both` }),
    ...calm,
    '& > img': { display: 'block', width: '100%', aspectRatio: String($shape), objectFit: 'cover', boxShadow: '0 0 0 1px rgba(0,0,0,.14)' },
    // Four bars with cut corners, like a real frame
    '& > i:nth-of-type(1)::before': side('0 0, 100% 0, calc(100% - var(--bar)) var(--bar), var(--bar) var(--bar)', `100deg, ${c}, ${a} 32%, ${b} 60%, ${a} 82%, ${c}`, 90),
    '& > i:nth-of-type(1)::after': side('100% 0, 100% 100%, calc(100% - var(--bar)) calc(100% - var(--bar)), calc(100% - var(--bar)) var(--bar)', `180deg, ${b}, ${c} 30%, ${b} 62%, ${d}`, 0),
    '& > i:nth-of-type(2)::before': side('0 100%, 100% 100%, calc(100% - var(--bar)) calc(100% - var(--bar)), var(--bar) calc(100% - var(--bar))', `100deg, ${d}, ${b} 34%, ${d} 66%, ${b}`, 90),
    '& > i:nth-of-type(2)::after': side('0 0, var(--bar) var(--bar), var(--bar) calc(100% - var(--bar)), 0 100%', `180deg, ${a}, ${b} 36%, ${c} 64%, ${b}`, 0),
    '& > i:nth-of-type(3)': { position: 'absolute', inset: 'var(--bar)', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,.35), inset 0 5px 12px rgba(0,0,0,.3)', pointerEvents: 'none' },
    '&::after': gleam(0.6),
  };
});
export const Plate = styled('div')({
  position: 'relative', width: 'min(calc(100cqw - 36px), max(640px, 52cqw), calc((100cqh - var(--low) - 24px) * 1.55))', minHeight: 'min(calc(100cqh - var(--low) - 24px), max(404px, 33cqw), 62cqw)', maxHeight: 'calc(100cqh - 20px)', boxSizing: 'border-box', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: rem(14),
  padding: 'clamp(18px, 5cqw, 40px)', borderRadius: 'clamp(22px, 4cqw, 30px)', color: '#fff', background: `${brushed(90)}, linear-gradient(118deg, #7C878F 0%, #3A434A 30%, #59646C 54%, #161B1F 100%)`,
  boxShadow: 'inset 0 1.5px 0 rgba(255,255,255,.55), inset 0 0 0 1.5px rgba(255,255,255,.16), 0 3px 4px rgba(30,36,34,.3), 0 40px 50px -18px rgba(30,36,34,.55)',
  animation: `${hang} .7s cubic-bezier(.16,.8,.2,1) both`, ...calm,
  '& > div:first-of-type': { display: 'flex', justifyContent: 'space-between', gap: rem(16), '& svg': { flex: 'none', fontSize: 'clamp(34px, 6.8cqw, 56px)', color: LIME } },
  '& b': { fontSize: 'clamp(25px, 6.2cqw, max(52px, 4.2cqw))', lineHeight: 1.04, fontWeight: Bold._700, letterSpacing: '-0.055em', overflowWrap: 'anywhere', ...lines(3), paddingBottom: '.08em' },
  '& p': { margin: `0 0 ${rem(10)}`, fontSize: 'clamp(16px, 2.4cqw, 20px)', lineHeight: 1.4, letterSpacing: '-0.015em', overflowWrap: 'anywhere', ...lines(4) },
  '& small': { display: 'block', fontSize: 'clamp(15.5px, 2.2cqw, 18px)', lineHeight: 1.4, fontWeight: Bold._600, letterSpacing: '-0.02em', color: '#D5DCE0' },
  '&::after': gleam(0.32),
});
export const OpenPaper = styled('a')({
  position: 'absolute', zIndex: 3, right: rem(22), bottom: rem(22), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: rem(8), minHeight: rem(54), padding: `0 ${rem(20)}`, borderRadius: rem(19), backgroundColor: '#fff', color: INK, fontSize: rem(16.5), fontWeight: Bold._600, letterSpacing: '-0.025em', textDecoration: 'none', boxShadow: '0 10px 24px -12px rgba(20,23,28,.5)', '& svg': { fontSize: rem(21) }, ...focus,
  [PHONE]: { right: rem(12), bottom: rem(12), width: rem(50), minHeight: rem(50), padding: 0, borderRadius: rem(16), '& span': { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' } },
});
export const CompanyFace = styled('div')({
  height: '100%', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: rem(16), padding: 'clamp(22px, 6.6cqw, 72px)',
  '& b': { fontSize: 'clamp(34px, min(11cqw, 17cqh), 116px)', lineHeight: 0.98, fontWeight: Bold._700, letterSpacing: '-0.062em', overflowWrap: 'anywhere' },
});

// ── No page to show ──────────────────────────────────────────────────────────
export const Whole = styled('div')({
  minHeight: '100dvh', boxSizing: 'border-box', display: 'grid', placeItems: 'center', alignContent: 'center', gap: rem(10), padding: rem(28), backgroundColor: PAPER, color: INK, textAlign: 'center',
  '& h1': { margin: 0, maxWidth: rem(620), fontSize: 'clamp(30px, 5vw, 52px)', lineHeight: 1.06, letterSpacing: '-0.055em' }, '& p': { margin: 0, maxWidth: rem(440), fontSize: rem(17.5), lineHeight: 1.5, color: QUIET },
});
