import React from 'react';
import { Box } from '@mui/material';
import { alpha } from '@mui/material/styles';

interface EstimateSummaryProps {
  total: number;
  waiting: number;
  approved: number;
  invoiced: number;
  format: (n?: number) => string;
}

const PARTS = [
  { key: 'waiting', label: 'Waiting approval', color: '#F59E0B' },
  { key: 'approved', label: 'Approved', color: '#10B981' },
  { key: 'invoiced', label: 'Invoiced', color: '#6366F1' },
] as const;

/** One summary card: the estimate total, a split bar by status, and the three amounts. */
export const EstimateSummary: React.FC<EstimateSummaryProps> = ({ total, waiting, approved, invoiced, format }) => {
  const values = { waiting, approved, invoiced };
  const sum = waiting + approved + invoiced;

  let hint = 'Add line items, then send them for approval.';
  if (sum > 0) {
    hint =
      waiting > 0
        ? 'Some items are waiting for the customer to approve.'
        : approved > 0
          ? 'Approved items are ready to invoice.'
          : 'Everything has been invoiced.';
  }

  return (
    <Box
      sx={(theme) => ({
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: '16px',
        p: { xs: 2, sm: '16px 20px' },
        backgroundColor: theme.palette.background.paper,
      })}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 2, flexWrap: 'wrap' }}>
        <Box>
          <Box sx={{ fontSize: 12, fontWeight: 600, color: 'text.secondary' }}>Estimate total</Box>
          <Box sx={{ fontSize: { xs: 26, sm: 30 }, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.1 }}>
            {format(total)}
          </Box>
        </Box>
        <Box sx={{ ml: { sm: 'auto' }, fontSize: 12, color: 'text.secondary', maxWidth: 260, textAlign: { sm: 'right' } }}>
          {hint}
        </Box>
      </Box>

      <Box
        role="img"
        aria-label="Split of the estimate by status"
        sx={(theme) => ({
          display: 'flex',
          height: 10,
          borderRadius: 99,
          overflow: 'hidden',
          my: 1.75,
          backgroundColor: alpha(theme.palette.text.primary, 0.08),
        })}
      >
        {PARTS.map((p) =>
          sum > 0 && values[p.key] > 0 ? (
            <Box key={p.key} sx={{ width: `${(values[p.key] / sum) * 100}%`, backgroundColor: p.color }} />
          ) : null
        )}
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1.25 }}>
        {PARTS.map((p) => (
          <Box key={p.key} sx={{ minWidth: 0 }}>
            <Box sx={{ fontSize: 12, fontWeight: 600, color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: p.color, flexShrink: 0 }} />
              {p.label}
            </Box>
            <Box sx={{ fontSize: { xs: 14, sm: 16 }, fontWeight: 800 }}>{format(values[p.key])}</Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};
