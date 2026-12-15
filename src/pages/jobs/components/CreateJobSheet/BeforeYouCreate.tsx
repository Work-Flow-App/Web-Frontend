import React from 'react';
import { Box, ButtonBase, Typography, alpha, useTheme } from '@mui/material';
import type { WizardData } from '../AddJobWizard/AddJobWizard';

interface BeforeYouCreateProps {
  data: WizardData;
  /** Jump back to a step so something can be changed. */
  onEdit: (step: number) => void;
}

/**
 * Last-step recap: what the job will be created with, and a quick way back to change it.
 * Uses only what the wizard already holds in memory, so it adds no requests or load time.
 */
export const BeforeYouCreate: React.FC<BeforeYouCreateProps> = ({ data, onEdit }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const s = data.summary ?? {};
  const rows: { label: string; value: string; step: number }[] = [
    { label: 'Template', value: s.templateName || 'Not chosen', step: 0 },
    { label: 'Customer', value: s.customerName || 'Not chosen', step: 0 },
    { label: 'Client', value: s.clientName || 'None', step: 1 },
    { label: 'Workers', value: s.workerNames?.length ? s.workerNames.join(', ') : 'Not assigned', step: 2 },
    { label: 'Workfloow', value: s.workflowName || 'Not chosen', step: 2 },
    { label: 'Location', value: s.location || 'Not set', step: 2 },
  ];

  return (
    <Box
      component="section"
      aria-label="Before you create"
      sx={{
        mt: 3,
        p: 2,
        borderRadius: '16px',
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: isDark ? alpha('#fff', 0.03) : '#FAFAF7',
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
      }}
    >
      <Typography sx={{ fontSize: 12, fontWeight: 600, color: 'text.secondary', letterSpacing: 0.6 }}>
        Before you create
      </Typography>
      {rows.map((row) => (
        <Box key={row.label} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, fontSize: 13 }}>
          <Typography component="span" sx={{ width: 96, flexShrink: 0, fontSize: 13, color: 'text.secondary' }}>
            {row.label}
          </Typography>
          <Typography component="span" sx={{ flex: 1, minWidth: 0, fontSize: 13, fontWeight: 500, wordBreak: 'break-word' }}>
            {row.value}
          </Typography>
          <ButtonBase
            onClick={() => onEdit(row.step)}
            aria-label={`Edit ${row.label}`}
            sx={{
              minHeight: 32,
              px: 1,
              borderRadius: '8px',
              fontSize: 13,
              fontWeight: 600,
              color: isDark ? '#A3E635' : '#3F6212',
              '&:hover': { bgcolor: alpha(isDark ? '#A3E635' : '#3F6212', 0.1) },
            }}
          >
            Edit
          </ButtonBase>
        </Box>
      ))}
    </Box>
  );
};
