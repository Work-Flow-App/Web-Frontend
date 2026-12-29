import React from 'react';
import { styled } from '@mui/material/styles';
import { rem } from '../Typography/utility';

const Link = styled('a')(({ theme }) => ({
  color: 'inherit',
  textDecoration: 'none',
  whiteSpace: 'nowrap',
  '&:hover, &:focus-visible': { textDecoration: 'underline' },
  // Room for a finger, without pushing the lines apart
  '@media (pointer: coarse)': {
    display: 'inline-block',
    padding: `${rem(10)} ${rem(12)} ${rem(10)} 0`,
    margin: `${rem(-10)} 0`,
    textDecoration: 'underline',
    textDecorationColor: theme.palette.colors.grey_300,
    textUnderlineOffset: rem(3),
  },
}));

/** A phone number that rings when tapped. */
export const PhoneLink: React.FC<{ phone?: string }> = ({ phone = '' }) => {
  const number = phone.replace(/[^\d+]/g, '');
  return number.length > 3 ? <Link href={`tel:${number}`}>{phone}</Link> : <>{phone}</>;
};
