import React from 'react';
import { ButtonBase, Skeleton, Typography } from '@mui/material';

interface MetricCardProps {
  label: string;
  value: string | number;
  /** One short line in plain words explaining the figure. */
  description: string;
  /** 'alert' colours the number when it needs action. */
  tone?: 'default' | 'alert';
  loading?: boolean;
  onClick?: () => void;
}

/** Calm summary card: plain label, black number, one-line explanation. */
export const MetricCard: React.FC<MetricCardProps> = ({ label, value, description, tone = 'default', loading = false, onClick }) => (
  <ButtonBase
    onClick={loading ? undefined : onClick}
    disabled={loading}
    sx={{
      display: 'block',
      width: '100%',
      textAlign: 'left',
      bgcolor: 'background.paper',
      border: '1px solid',
      borderColor: 'divider',
      borderRadius: '14px',
      p: { xs: 2, md: 2.5 },
      transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
      '&:hover': { borderColor: 'text.disabled', boxShadow: '0 6px 18px -12px rgba(15,23,42,0.35)' },
    }}
  >
    <Typography sx={{ color: 'text.secondary', fontWeight: 600, fontSize: 14 }}>{label}</Typography>
    {loading ? (
      <>
        <Skeleton width="55%" height={40} />
        <Skeleton width="80%" />
      </>
    ) : (
      <>
        <Typography
          sx={{
            fontSize: { xs: 24, md: 28 },
            fontWeight: 800,
            letterSpacing: '-0.8px',
            lineHeight: 1.25,
            mt: 0.75,
            mb: 0.25,
            fontVariantNumeric: 'tabular-nums',
            color: tone === 'alert' ? 'warning.dark' : 'text.primary',
          }}
        >
          {value}
        </Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: 13, fontWeight: 500, display: { xs: 'none', sm: 'block' } }}>{description}</Typography>
      </>
    )}
  </ButtonBase>
);
