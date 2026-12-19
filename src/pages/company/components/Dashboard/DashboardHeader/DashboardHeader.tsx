import React from 'react';
import { Avatar, Box, Button, ButtonBase, Skeleton, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';

interface DashboardHeaderProps {
  companyName?: string;
  logoUrl?: string;
  loading?: boolean;
  onCustomizeClick: () => void;
  onNewJobClick: () => void;
  onProfileClick: () => void;
}

const greeting = (date = new Date()) => {
  const h = date.getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
};

const initials = (name?: string) =>
  (name || 'W')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');

/**
 * Compact page header that replaces the large HeaderBanner. It still shows the
 * company's own logo and name from their company page, so owners see their brand
 * every day, but takes far less space. Clicking the logo opens the company page.
 */
export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  companyName,
  logoUrl,
  loading,
  onCustomizeClick,
  onNewJobClick,
  onProfileClick,
}) => (
  <Box component="header" sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 3 }}>
    <ButtonBase
      onClick={onProfileClick}
      aria-label="Open your company page"
      sx={{ display: 'flex', alignItems: 'center', gap: 2, mr: 'auto', borderRadius: '14px', p: 0.5, pr: 1.5, minWidth: 0, textAlign: 'left' }}
    >
      {loading ? (
        <Skeleton variant="rounded" width={56} height={56} sx={{ borderRadius: '14px' }} />
      ) : (
        <Avatar
          src={logoUrl || undefined}
          alt={companyName ? `${companyName} logo` : 'Company logo'}
          variant="rounded"
          sx={{
            width: 56,
            height: 56,
            borderRadius: '14px',
            bgcolor: logoUrl ? 'background.paper' : 'primary.main',
            border: '1px solid',
            borderColor: 'divider',
            fontWeight: 800,
            fontSize: 20,
            '& img': { objectFit: 'contain', p: 0.75 },
          }}
        >
          {initials(companyName)}
        </Avatar>
      )}
      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ color: 'text.secondary', fontWeight: 500, fontSize: 14 }}>{greeting()}</Typography>
        <Typography
          component="h1"
          noWrap
          sx={{ fontSize: { xs: 22, md: 26 }, fontWeight: 800, letterSpacing: '-0.6px', lineHeight: 1.2, color: 'text.primary' }}
        >
          {loading ? <Skeleton width={220} /> : companyName || 'Dashboard'}
        </Typography>
      </Box>
    </ButtonBase>
    <Button variant="outlined" size="medium" startIcon={<TuneRoundedIcon />} onClick={onCustomizeClick}>
      Customize
    </Button>
    <Button variant="contained" size="medium" startIcon={<AddRoundedIcon />} onClick={onNewJobClick}>
      New job
    </Button>
  </Box>
);
