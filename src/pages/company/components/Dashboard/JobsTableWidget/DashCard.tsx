import React from 'react';
import { Box, Link, Typography } from '@mui/material';
import type { BoxProps } from '@mui/material';

/** Plain white card used by the redesigned dashboard sections. */
export const DashCard: React.FC<BoxProps> = ({ sx, children, ...rest }) => (
  <Box
    component="section"
    sx={{
      bgcolor: 'background.paper',
      border: '1px solid',
      borderColor: 'divider',
      borderRadius: '14px',
      overflow: 'hidden',
      height: '100%',
      ...sx,
    }}
    {...rest}
  >
    {children}
  </Box>
);

export const DashCardHeader: React.FC<{ id?: string; title: string; linkLabel?: string; onLinkClick?: () => void }> = ({
  id,
  title,
  linkLabel,
  onLinkClick,
}) => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2.5, pt: 2.25 }}>
    <Typography id={id} component="h2" sx={{ fontSize: 16, fontWeight: 800 }}>
      {title}
    </Typography>
    {linkLabel && (
      <Link
        component="button"
        type="button"
        underline="hover"
        onClick={onLinkClick}
        sx={{ color: 'text.secondary', fontWeight: 600, fontSize: 14 }}
      >
        {linkLabel}
      </Link>
    )}
  </Box>
);
