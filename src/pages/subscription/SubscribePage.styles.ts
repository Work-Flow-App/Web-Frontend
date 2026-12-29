import { styled, Box, ButtonBase, Slider } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { rem } from '../../components/UI/Typography/utility';
import { floowColors } from '../../theme/colors';

const LIME = floowColors.brand.lime;
const INK = floowColors.brand.ink;

const line = (theme: { palette: { text: { primary: string } } }, a = 0.12) => alpha(theme.palette.text.primary, a);

export const PageWrapper = styled(Box)(({ theme }) => ({
  width: '100%',
  maxWidth: rem(1120),
  margin: '0 auto',
  padding: `clamp(${rem(16)}, 4vw, ${rem(40)})`,
  display: 'flex',
  flexDirection: 'column',
  gap: rem(28),
  boxSizing: 'border-box',
  color: theme.palette.text.primary,
}));

/* ---------- trial bar ---------- */
export const TrialBar = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(16),
  flexWrap: 'wrap',
  padding: `${rem(14)} ${rem(18)}`,
  borderRadius: rem(16),
  border: `1px solid ${line(theme)}`,
  backgroundColor: theme.palette.background.paper,
}));
export const TrialText = styled(Box)({ flex: '1 1 240px', minWidth: 0 });
export const TrialTitle = styled('div')({ fontSize: rem(15), fontWeight: 800 });
export const TrialSub = styled('div')(({ theme }) => ({
  fontSize: rem(13),
  marginTop: rem(2),
  color: alpha(theme.palette.text.primary, 0.7),
}));
export const Track = styled('div')(({ theme }) => ({
  flex: '1 1 160px',
  height: rem(8),
  borderRadius: rem(8),
  backgroundColor: line(theme, 0.1),
  overflow: 'hidden',
}));
export const TrackFill = styled('div', { shouldForwardProp: (p) => p !== '$pct' })<{ $pct: number }>(({ $pct }) => ({
  height: '100%',
  width: `${$pct}%`,
  borderRadius: rem(8),
  backgroundColor: LIME,
}));

/* ---------- heading and mode toggle ---------- */
export const Heading = styled(Box)({ display: 'flex', flexDirection: 'column', gap: rem(8) });
export const H1 = styled('h1')({
  margin: 0,
  fontSize: 'clamp(1.6rem, 4.4vw, 2.4rem)',
  lineHeight: 1.1,
  fontWeight: 800,
  letterSpacing: '-0.02em',
});
export const Lead = styled('p')(({ theme }) => ({
  margin: 0,
  maxWidth: rem(640),
  fontSize: rem(16),
  lineHeight: 1.5,
  color: alpha(theme.palette.text.primary, 0.75),
}));
export const ModeToggle = styled('div')(({ theme }) => ({
  display: 'inline-flex',
  flexWrap: 'wrap',
  maxWidth: '100%',
  padding: rem(4),
  gap: rem(4),
  borderRadius: rem(14),
  backgroundColor: line(theme, 0.07),
  alignSelf: 'flex-start',
}));
export const ModeButton = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$active' })<{ $active: boolean }>(
  ({ theme, $active }) => ({
    fontFamily: 'inherit',
    fontSize: rem(14),
    fontWeight: 700,
    padding: `${rem(9)} ${rem(16)}`,
    borderRadius: rem(11),
    color: $active ? INK : alpha(theme.palette.text.primary, 0.75),
    backgroundColor: $active ? LIME : 'transparent',
    '&:focus-visible': { outline: `2px solid ${theme.palette.text.primary}`, outlineOffset: 2 },
  })
);

/* ---------- advisor layout ---------- */
export const Layout = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1.1fr) minmax(0, 0.9fr)',
  gap: rem(24),
  alignItems: 'start',
  [theme.breakpoints.down('md')]: { gridTemplateColumns: 'minmax(0, 1fr)' },
}));
export const Questions = styled(Box)({ display: 'flex', flexDirection: 'column', gap: rem(14), minWidth: 0 });
export const Question = styled('section')(({ theme }) => ({
  padding: `clamp(${rem(14)}, 3vw, ${rem(20)})`,
  borderRadius: rem(18),
  border: `1px solid ${line(theme)}`,
  backgroundColor: theme.palette.background.paper,
}));
export const QTitle = styled('h2')({ margin: 0, fontSize: rem(16), fontWeight: 800 });
export const QHint = styled('p')(({ theme }) => ({
  margin: `${rem(4)} 0 ${rem(14)}`,
  fontSize: rem(13.5),
  lineHeight: 1.45,
  color: alpha(theme.palette.text.primary, 0.7),
}));
export const Stepper = styled('div')({ display: 'flex', alignItems: 'center', gap: rem(14) });
export const StepButton = styled(ButtonBase)(({ theme }) => ({
  width: rem(44),
  height: rem(44),
  borderRadius: rem(12),
  fontSize: rem(22),
  fontWeight: 700,
  fontFamily: 'inherit',
  border: `1px solid ${line(theme, 0.2)}`,
  '&:hover': { backgroundColor: line(theme, 0.06) },
  '&.Mui-disabled': { opacity: 0.35 },
  '&:focus-visible': { outline: `2px solid ${theme.palette.text.primary}`, outlineOffset: 2 },
}));
export const StepValue = styled('div')({ minWidth: rem(88), textAlign: 'center', fontSize: rem(28), fontWeight: 800 });
export const StepUnit = styled('span')(({ theme }) => ({
  display: 'block',
  fontSize: rem(12.5),
  fontWeight: 600,
  color: alpha(theme.palette.text.primary, 0.65),
}));
export const Chips = styled('div')({ display: 'flex', flexWrap: 'wrap', gap: rem(8) });
export const Chip = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$active' })<{ $active: boolean }>(
  ({ theme, $active }) => ({
    fontFamily: 'inherit',
    fontSize: rem(14),
    fontWeight: 700,
    padding: `${rem(9)} ${rem(14)}`,
    borderRadius: rem(999),
    border: `1px solid ${$active ? INK : line(theme, 0.22)}`,
    backgroundColor: $active ? INK : 'transparent',
    color: $active ? LIME : theme.palette.text.primary,
    '&:hover': { backgroundColor: $active ? INK : line(theme, 0.06) },
    '&:focus-visible': { outline: `2px solid ${theme.palette.text.primary}`, outlineOffset: 2 },
  })
);
export const Pace = styled('p')(({ theme }) => ({
  margin: `${rem(12)} 0 0`,
  fontSize: rem(13.5),
  color: alpha(theme.palette.text.primary, 0.7),
}));
export const NeedRow = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$active' })<{ $active: boolean }>(
  ({ theme, $active }) => ({
    width: '100%',
    display: 'flex',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    gap: rem(12),
    textAlign: 'left',
    fontFamily: 'inherit',
    padding: `${rem(12)} ${rem(14)}`,
    borderRadius: rem(14),
    border: `1px solid ${$active ? INK : line(theme, 0.18)}`,
    backgroundColor: $active ? alpha(LIME, theme.palette.mode === 'dark' ? 0.16 : 0.3) : 'transparent',
    '&:focus-visible': { outline: `2px solid ${theme.palette.text.primary}`, outlineOffset: 2 },
  })
);
export const NeedBox = styled('span', { shouldForwardProp: (p) => p !== '$active' })<{ $active: boolean }>(
  ({ theme, $active }) => ({
    flexShrink: 0,
    width: rem(22),
    height: rem(22),
    marginTop: rem(1),
    borderRadius: rem(7),
    display: 'grid',
    placeItems: 'center',
    border: `2px solid ${$active ? INK : line(theme, 0.35)}`,
    backgroundColor: $active ? INK : 'transparent',
    color: LIME,
    '& svg': { fontSize: rem(16) },
  })
);
export const NeedText = styled('span')({ display: 'block', fontSize: rem(14.5), fontWeight: 700 });
export const NeedSub = styled('span')(({ theme }) => ({
  display: 'block',
  marginTop: rem(2),
  fontSize: rem(13),
  fontWeight: 500,
  color: alpha(theme.palette.text.primary, 0.7),
}));
export const NeedList = styled('div')({ display: 'flex', flexDirection: 'column', gap: rem(8) });

/* detail mode */
export const RangeRow = styled('div')({ display: 'flex', flexDirection: 'column', gap: rem(4) });
export const RangeLabel = styled('div')({
  display: 'flex',
  justifyContent: 'space-between',
  gap: rem(12),
  fontSize: rem(14),
  fontWeight: 700,
});
export const RangeSlider = styled(Slider)(({ theme }) => ({
  color: theme.palette.mode === 'dark' ? LIME : INK,
  '& .MuiSlider-thumb': { width: 22, height: 22 },
}));
export const TableWrap = styled('div')({ overflowX: 'auto', maxWidth: '100%' });
export const Table = styled('table')(({ theme }) => ({
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: rem(14),
  minWidth: rem(420),
  '& th, & td': { padding: `${rem(10)} ${rem(8)}`, textAlign: 'left', borderBottom: `1px solid ${line(theme, 0.1)}` },
  '& th': { fontWeight: 800 },
  '& td:first-of-type, & th:first-of-type': { paddingLeft: 0 },
}));
export const Yes = styled('span')(({ theme }) => ({
  color: theme.palette.mode === 'dark' ? LIME : floowColors.brand.limeText,
  fontWeight: 800,
}));
export const No = styled('span')(({ theme }) => ({ color: alpha(theme.palette.text.primary, 0.4) }));

/* ---------- answer panel ---------- */
export const Panel = styled('aside')({
  position: 'sticky',
  top: rem(16),
  padding: `clamp(${rem(18)}, 3.4vw, ${rem(26)})`,
  borderRadius: rem(22),
  backgroundColor: INK,
  color: '#F4F6F8',
  display: 'flex',
  flexDirection: 'column',
  gap: rem(14),
  minWidth: 0,
  '@media (max-width: 900px)': { position: 'static' },
});
export const PanelKicker = styled('div')({ fontSize: rem(13), fontWeight: 600, color: alpha('#F4F6F8', 0.7) });
export const PanelPlan = styled('div')({ fontSize: 'clamp(1.5rem, 4vw, 2rem)', fontWeight: 800, letterSpacing: '-0.01em' });
export const PanelPrice = styled('div')({ display: 'flex', alignItems: 'baseline', gap: rem(8), flexWrap: 'wrap' });
export const PanelAmount = styled('span')({ fontSize: 'clamp(2rem, 6vw, 2.9rem)', fontWeight: 800, color: LIME, lineHeight: 1 });
export const PanelPer = styled('span')({ fontSize: rem(14), color: alpha('#F4F6F8', 0.7) });
export const Payback = styled('div')({
  fontSize: rem(14),
  fontWeight: 700,
  padding: `${rem(10)} ${rem(12)}`,
  borderRadius: rem(12),
  backgroundColor: alpha(LIME, 0.14),
  color: LIME,
});
export const Receipt = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(6),
  paddingTop: rem(12),
  borderTop: `1px dashed ${alpha('#F4F6F8', 0.25)}`,
  fontSize: rem(14),
});
export const ReceiptLine = styled('div')({ display: 'flex', justifyContent: 'space-between', gap: rem(12) });
export const AddPeople = styled('div')({
  display: 'flex',
  flexDirection: 'column',
  gap: rem(6),
  padding: `${rem(12)} ${rem(14)}`,
  borderRadius: rem(12),
  border: `1px dashed ${alpha(LIME, 0.55)}`,
  fontSize: rem(13.5),
  lineHeight: 1.45,
  color: alpha('#F4F6F8', 0.85),
  '& strong': { color: LIME, whiteSpace: 'nowrap' },
});
export const PanelTextLink = styled('a')({
  color: LIME,
  fontWeight: 800,
  textDecoration: 'underline',
  textUnderlineOffset: rem(3),
  '&:focus-visible': { outline: '2px solid #fff', outlineOffset: 2 },
});
export const Reasons = styled('ul')({
  margin: 0,
  padding: 0,
  listStyle: 'none',
  display: 'flex',
  flexDirection: 'column',
  gap: rem(8),
  fontSize: rem(14),
  lineHeight: 1.45,
  color: alpha('#F4F6F8', 0.88),
  '& li': { display: 'flex', gap: rem(8) },
  '& li::before': { content: '"✓"', color: LIME, fontWeight: 800 },
});
export const Warn = styled('div')({
  fontSize: rem(14),
  padding: `${rem(10)} ${rem(12)}`,
  borderRadius: rem(12),
  backgroundColor: alpha('#F59E0B', 0.18),
  color: '#FCD34D',
});
export const UpgradeButton = styled(ButtonBase)({
  fontFamily: 'inherit',
  fontSize: rem(16),
  fontWeight: 800,
  padding: `${rem(14)} ${rem(20)}`,
  borderRadius: rem(14),
  backgroundColor: LIME,
  color: INK,
  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
  '&:hover': { transform: 'translateY(-1px)', boxShadow: `0 ${rem(10)} ${rem(24)} -${rem(8)} ${alpha(LIME, 0.9)}` },
  '&.Mui-disabled': { opacity: 0.45 },
  '&:focus-visible': { outline: '2px solid #fff', outlineOffset: 2 },
});
export const UpgradeLink = styled('a')({
  display: 'block',
  textAlign: 'center',
  textDecoration: 'none',
  fontSize: rem(16),
  fontWeight: 800,
  padding: `${rem(14)} ${rem(20)}`,
  borderRadius: rem(14),
  backgroundColor: LIME,
  color: INK,
  '&:hover': { boxShadow: `0 ${rem(10)} ${rem(24)} -${rem(8)} ${alpha(LIME, 0.9)}` },
  '&:focus-visible': { outline: '2px solid #fff', outlineOffset: 2 },
});
export const Fine = styled('p')({ margin: 0, fontSize: rem(12.5), lineHeight: 1.45, color: alpha('#F4F6F8', 0.62) });

/* ---------- plan cards ---------- */
export const CardsRow = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: rem(14),
  [theme.breakpoints.down('sm')]: { gridTemplateColumns: 'minmax(0, 1fr)' },
}));
export const PlanCard = styled(ButtonBase, { shouldForwardProp: (p) => p !== '$selected' })<{ $selected: boolean }>(
  ({ theme, $selected }) => ({
    display: 'block',
    width: '100%',
    textAlign: 'left',
    fontFamily: 'inherit',
    padding: `clamp(${rem(14)}, 3vw, ${rem(20)})`,
    borderRadius: rem(18),
    border: `2px solid ${$selected ? (theme.palette.mode === 'dark' ? LIME : INK) : line(theme)}`,
    backgroundColor: theme.palette.background.paper,
    '&:focus-visible': { outline: `2px solid ${theme.palette.text.primary}`, outlineOffset: 2 },
  })
);
export const CardName = styled('div')({ display: 'flex', alignItems: 'center', gap: rem(8), fontSize: rem(17), fontWeight: 800 });
export const Tag = styled('span')({
  fontSize: rem(12),
  fontWeight: 800,
  padding: `${rem(3)} ${rem(9)}`,
  borderRadius: rem(999),
  backgroundColor: LIME,
  color: INK,
});
export const CardPrice = styled('div')({ margin: `${rem(8)} 0`, fontSize: rem(26), fontWeight: 800 });
export const CardPer = styled('span')(({ theme }) => ({
  fontSize: rem(13),
  fontWeight: 600,
  color: alpha(theme.palette.text.primary, 0.65),
}));
export const CardList = styled('ul')(({ theme }) => ({
  margin: 0,
  padding: 0,
  listStyle: 'none',
  display: 'flex',
  flexDirection: 'column',
  gap: rem(6),
  fontSize: rem(13.5),
  color: alpha(theme.palette.text.primary, 0.85),
  '& li::before': { content: '"✓ "', fontWeight: 800 },
}));
export const CardNote = styled('div')(({ theme }) => ({
  marginTop: rem(10),
  fontSize: rem(13),
  fontWeight: 600,
  color: theme.palette.mode === 'dark' ? '#FCD34D' : '#B45309',
}));

/* ---------- sections ---------- */
export const Section = styled('section')(({ theme }) => ({
  padding: `clamp(${rem(16)}, 3.4vw, ${rem(28)})`,
  borderRadius: rem(22),
  border: `1px solid ${line(theme)}`,
  backgroundColor: theme.palette.background.paper,
  display: 'flex',
  flexDirection: 'column',
  gap: rem(16),
}));
export const SectionTitle = styled('h2')({ margin: 0, fontSize: 'clamp(1.2rem, 3vw, 1.5rem)', fontWeight: 800, letterSpacing: '-0.01em' });
export const SectionLead = styled('p')(({ theme }) => ({
  margin: 0,
  fontSize: rem(14.5),
  lineHeight: 1.5,
  color: alpha(theme.palette.text.primary, 0.72),
}));
export const CalcGrid = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: rem(20),
  [theme.breakpoints.down('sm')]: { gridTemplateColumns: 'minmax(0, 1fr)' },
}));
export const Bars = styled('div')({ display: 'flex', flexDirection: 'column', gap: rem(10) });
export const BarRow = styled('div')({ display: 'flex', flexDirection: 'column', gap: rem(4), fontSize: rem(13.5), fontWeight: 700 });
export const BarTrack = styled('div')(({ theme }) => ({
  height: rem(12),
  borderRadius: rem(12),
  backgroundColor: line(theme, 0.1),
  overflow: 'hidden',
}));
export const BarFill = styled('div', { shouldForwardProp: (p) => p !== '$pct' && p !== '$muted' })<{ $pct: number; $muted?: boolean }>(
  ({ theme, $pct, $muted }) => ({
    height: '100%',
    width: `${$pct}%`,
    borderRadius: rem(12),
    backgroundColor: $muted ? alpha(theme.palette.text.primary, 0.35) : LIME,
    transition: 'width 0.3s ease',
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  })
);
export const Result = styled('div')({
  padding: `${rem(14)} ${rem(16)}`,
  borderRadius: rem(14),
  backgroundColor: INK,
  color: '#F4F6F8',
  fontSize: rem(15),
  lineHeight: 1.45,
  '& strong': { color: LIME, fontSize: 'clamp(1.3rem, 4vw, 1.7rem)', display: 'block' },
});
export const Band = styled('section')({
  padding: `clamp(${rem(20)}, 4vw, ${rem(36)})`,
  borderRadius: rem(22),
  backgroundColor: INK,
  color: '#F4F6F8',
  display: 'flex',
  flexDirection: 'column',
  gap: rem(18),
});
export const BandTitle = styled('h2')({ margin: 0, fontSize: 'clamp(1.35rem, 3.6vw, 2rem)', fontWeight: 800, letterSpacing: '-0.015em', maxWidth: rem(640) });
export const BandGrid = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: rem(12),
  [theme.breakpoints.down('md')]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
  [theme.breakpoints.down('sm')]: { gridTemplateColumns: 'minmax(0, 1fr)' },
}));
export const BandCard = styled('div')({
  padding: rem(16),
  borderRadius: rem(16),
  backgroundColor: alpha('#F4F6F8', 0.07),
});
export const BandCardTitle = styled('div')({ fontSize: rem(16), fontWeight: 800, color: LIME });
export const BandCardText = styled('div')({ marginTop: rem(6), fontSize: rem(14), lineHeight: 1.45, color: alpha('#F4F6F8', 0.85) });
export const BenefitGrid = styled(Box)(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: `${rem(10)} ${rem(28)}`,
  [theme.breakpoints.down('sm')]: { gridTemplateColumns: 'minmax(0, 1fr)' },
}));
export const Benefit = styled('div')(({ theme }) => ({
  display: 'flex',
  gap: rem(10),
  alignItems: 'flex-start',
  fontSize: rem(14.5),
  lineHeight: 1.45,
  padding: `${rem(8)} 0`,
  borderBottom: `1px solid ${line(theme, 0.08)}`,
}));
export const BenefitText = styled('span')({ flex: 1, minWidth: 0 });
export const PlanTag = styled('span')(({ theme }) => ({
  flexShrink: 0,
  fontSize: rem(11.5),
  fontWeight: 800,
  padding: `${rem(2)} ${rem(8)}`,
  borderRadius: rem(999),
  backgroundColor: line(theme, 0.1),
}));

/* ---------- custom plan ---------- */
export const Custom = styled('section')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1.5fr) minmax(0, 1fr)',
  gap: rem(24),
  alignItems: 'center',
  padding: `clamp(${rem(18)}, 4vw, ${rem(34)})`,
  borderRadius: rem(22),
  border: `2px dashed ${line(theme, 0.3)}`,
  [theme.breakpoints.down('md')]: { gridTemplateColumns: 'minmax(0, 1fr)' },
}));
export const CustomText = styled(Box)({ display: 'flex', flexDirection: 'column', gap: rem(12), minWidth: 0 });
export const CustomTitle = styled('h2')({ margin: 0, fontSize: 'clamp(1.25rem, 3.2vw, 1.75rem)', fontWeight: 800, letterSpacing: '-0.01em' });
export const CustomLead = styled('p')(({ theme }) => ({
  margin: 0,
  fontSize: rem(15),
  lineHeight: 1.5,
  color: alpha(theme.palette.text.primary, 0.75),
}));
export const CustomList = styled('ul')(({ theme }) => ({
  margin: 0,
  padding: 0,
  listStyle: 'none',
  display: 'flex',
  flexDirection: 'column',
  gap: rem(10),
  '& li': { display: 'flex', flexDirection: 'column', gap: rem(2), fontSize: rem(14), lineHeight: 1.45 },
  '& strong': { fontWeight: 800 },
  '& span': { color: alpha(theme.palette.text.primary, 0.72) },
}));
export const CustomAction = styled(Box)({ display: 'flex', flexDirection: 'column', gap: rem(10), alignItems: 'stretch' });
export const CustomButton = styled('a')({
  display: 'block',
  textAlign: 'center',
  textDecoration: 'none',
  fontSize: rem(16),
  fontWeight: 800,
  padding: `${rem(14)} ${rem(20)}`,
  borderRadius: rem(14),
  backgroundColor: INK,
  color: LIME,
  border: `1px solid ${alpha(LIME, 0.6)}`,
  '&:hover': { boxShadow: `0 ${rem(10)} ${rem(24)} -${rem(10)} ${alpha(INK, 0.9)}` },
  '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 2 },
});
export const CustomCopy = styled(ButtonBase)(({ theme }) => ({
  fontFamily: 'inherit',
  fontSize: rem(14.5),
  fontWeight: 700,
  padding: `${rem(11)} ${rem(18)}`,
  borderRadius: rem(14),
  border: `1px solid ${line(theme, 0.3)}`,
  '&:hover': { backgroundColor: line(theme, 0.06) },
  '&:focus-visible': { outline: `2px solid ${theme.palette.text.primary}`, outlineOffset: 2 },
}));
export const CustomFine = styled('p')(({ theme }) => ({
  margin: 0,
  textAlign: 'center',
  fontSize: rem(12.5),
  color: alpha(theme.palette.text.primary, 0.65),
}));

/* ---------- mobile app ---------- */
export const AppSection = styled('section')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: rem(20),
  flexWrap: 'wrap',
  padding: `clamp(${rem(16)}, 3.4vw, ${rem(28)})`,
  borderRadius: rem(22),
  border: `1px solid ${line(theme)}`,
  backgroundColor: theme.palette.background.paper,
}));
export const AppText = styled(Box)({ flex: '1 1 320px', display: 'flex', flexDirection: 'column', gap: rem(8), minWidth: 0 });
export const AppButtons = styled(Box)({ display: 'flex', gap: rem(12), flexWrap: 'wrap' });
export const StoreLink = styled('a')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  minWidth: rem(200),
  padding: `${rem(10)} ${rem(18)}`,
  borderRadius: rem(14),
  backgroundColor: theme.palette.mode === 'dark' ? '#2A3038' : INK,
  border: `1px solid ${theme.palette.mode === 'dark' ? alpha('#F4F6F8', 0.5) : INK}`,
  color: '#F4F6F8',
  textDecoration: 'none',
  fontSize: rem(16),
  fontWeight: 800,
  lineHeight: 1.25,
  '& svg': { fontSize: rem(30), flexShrink: 0 },
  '& small': { display: 'block', fontSize: rem(11.5), fontWeight: 600, color: alpha('#F4F6F8', 0.75) },
  '&:hover': { borderColor: LIME },
  '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 2 },
}));
