import React from 'react';
import { Box, Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';

interface EstimateEmptyStateProps {
  onAdd: () => void;
}

/** Shown instead of an empty table when the job has no line items yet. */
export const EstimateEmptyState: React.FC<EstimateEmptyStateProps> = ({ onAdd }) => (
  <Box sx={{ p: { xs: 2, sm: 3 } }}>
    <Box
      sx={(theme) => ({
        border: `1.5px dashed ${theme.palette.divider}`,
        borderRadius: '16px',
        textAlign: 'center',
        px: 2.5,
        py: { xs: 3.5, sm: 4.5 },
      })}
    >
      <Box
        sx={(theme) => ({
          width: 52,
          height: 52,
          borderRadius: '16px',
          mx: 'auto',
          mb: 1.5,
          display: 'grid',
          placeItems: 'center',
          backgroundColor: theme.palette.mode === 'dark' ? '#A3E635' : '#16181B',
          color: theme.palette.mode === 'dark' ? '#16181B' : '#A3E635',
        })}
      >
        <DescriptionOutlinedIcon />
      </Box>
      <Box sx={{ fontSize: 16, fontWeight: 700, mb: 0.5 }}>No line items yet</Box>
      <Box sx={{ fontSize: 13, color: 'text.secondary', maxWidth: 340, mx: 'auto', mb: 2, lineHeight: 1.5 }}>
        Add the work and materials for this job. Once the customer approves them, you can turn them into an invoice.
      </Box>
      <Button variant="contained" color="primary" startIcon={<AddIcon />} onClick={onAdd} sx={{ minHeight: 44 }}>
        Add line item
      </Button>
    </Box>
  </Box>
);
