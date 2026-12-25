import { styled } from '@mui/material/styles';
import { rem } from '../../../../../components/UI/Typography/utility';

/** Plain card used by the redesigned dashboard sections. */
export const DashCard = styled('section')(({ theme }) => ({
  backgroundColor: theme.palette.background.paper,
  border: `1px solid ${theme.palette.divider}`,
  borderRadius: rem(14),
  overflow: 'hidden',
  height: '100%',
}));

export const Header = styled('div')({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: `${rem(18)} ${rem(20)} 0`,
});

export const Title = styled('h2')({ margin: 0, fontSize: rem(16), fontWeight: 800 });

export const HeaderLink = styled('button')(({ theme }) => ({
  border: 0,
  padding: `${rem(10)} 0`,
  margin: `${rem(-10)} 0`,
  background: 'none',
  cursor: 'pointer',
  font: 'inherit',
  color: theme.palette.text.secondary,
  fontWeight: 600,
  fontSize: rem(14),
  '&:hover': { textDecoration: 'underline' },
}));
