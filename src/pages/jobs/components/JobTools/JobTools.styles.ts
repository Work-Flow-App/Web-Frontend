import { Box, styled } from '@mui/material';
import { rem, Bold } from '../../../../components/UI/Typography/utility';
import { Card, Search, Shelf } from '../../../assets/components/Equipment/Equipment.styles';

const hide$ = { shouldForwardProp: (p: PropertyKey) => !String(p).startsWith('$') };

/** The tools on this job. Unlike the shelf on the Equipment page, a phone needs its heading here. */
export const OnJob = styled(Shelf)(({ theme }) => ({
  [theme.breakpoints.down('sm')]: {
    '& header': { display: 'flex', marginBottom: rem(16), padding: `0 ${rem(10)}` },
    '& h2': { fontSize: rem(25) },
    '& header b': { fontSize: rem(38) },
  },
}));

/** A tool's picture with the person who has it on the corner */
export const Held = styled('span')({ position: 'relative', display: 'block', '& > span:last-of-type:not(:only-of-type)': { position: 'absolute', right: rem(-8), bottom: rem(-6), boxShadow: '0 0 0 3px #1B2026' } });
export const Who = styled('span', hide$)<{ $late: boolean }>(({ $late }) => ({ display: 'block', marginTop: rem(3), color: $late ? '#FF9A8F' : '#A9B4BC', fontSize: rem(15), lineHeight: 1.3, fontWeight: Bold._600 }));

export const Over = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: rem(12),
  marginTop: rem(24),
  paddingTop: rem(18),
  borderTop: '1px solid rgba(255,255,255,.14)',
  fontSize: rem(16.5),
  lineHeight: 1.35,
  fontWeight: Bold._600,
  '& span': { flex: 1 },
  [theme.breakpoints.down('sm')]: { margin: `${rem(20)} ${rem(10)} 0` },
}));

export const Below = styled(Box)(({ theme }) => ({ display: 'grid', gap: rem(18), marginTop: rem(18), [theme.breakpoints.down('sm')]: { gap: rem(12), marginTop: rem(12) } }));

export const Workshop = styled(Card)(({ theme }) => ({
  '& > header': { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: rem(12), marginBottom: rem(20) },
  '& > header > div:first-of-type': { flex: '1 1 200px' },
  '& > header h2': { margin: 0 },
  '& > header p': { margin: `${rem(3)} 0 0`, color: theme.palette.mode === 'dark' ? '#AEB4BA' : '#5A6165', fontSize: rem(16), lineHeight: 1.4, fontWeight: Bold._600 },
  // The card draws lines between list rows, and tools side by side have none
  '& ul > li': { display: 'block', minHeight: 0, padding: 0, borderBottom: 0 },
  '& ul > li b': { fontSize: rem(15.5), fontWeight: Bold._600 },
  '& > button': { width: '100%', marginTop: rem(20) },
  [theme.breakpoints.down('sm')]: { padding: `${rem(20)} ${rem(12)}`, '& > header, & > p': { paddingLeft: rem(8), paddingRight: rem(8) } },
}));
export const Find = styled(Search)(({ theme }) => ({ [theme.breakpoints.down('lg')]: { order: 0, flex: '1 1 220px', width: 'auto' } }));
