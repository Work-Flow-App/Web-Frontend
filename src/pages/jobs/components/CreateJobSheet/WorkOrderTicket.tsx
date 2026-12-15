import React, { useState } from 'react';
import { Box, ButtonBase, Collapse, Typography, alpha, useTheme } from '@mui/material';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import { keyframes } from '@mui/material/styles';
import type { WizardData } from '../AddJobWizard/AddJobWizard';

const ACCENT = '#A3E635';
const MONO = "'JetBrains Mono', 'SFMono-Regular', Menlo, Consolas, monospace";

const ticketIn = keyframes`
  from { opacity: 0; transform: rotate(-2deg) translateY(18px); }
  to { opacity: 1; transform: rotate(-2deg); }
`;

const valueIn = keyframes`
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: none; }
`;

interface TicketRow {
  key: string;
  value?: string;
  /** Step index that has to be finished before this row is shown as filled. */
  step: number;
}

export interface WorkOrderProps {
  data: WizardData;
  activeStep: number;
  totalSteps: number;
  isEdit?: boolean;
}

const buildRows = (data: WizardData): TicketRow[] => {
  const s = data.summary ?? {};
  return [
    { key: 'TEMPLATE', value: s.templateName, step: 0 },
    { key: 'CUSTOMER', value: s.customerName, step: 0 },
    { key: 'CLIENT', value: s.clientName ?? 'None', step: 1 },
    { key: 'WORKERS', value: s.workerNames?.length ? s.workerNames.join(', ') : 'Not assigned', step: 2 },
    { key: 'WORKFLOOW', value: s.workflowName, step: 2 },
    { key: 'LOCATION', value: s.location, step: 2 },
  ];
};

const useStamp = (activeStep: number, totalSteps: number, isEdit?: boolean) => {
  const theme = useTheme();
  const ready = activeStep >= totalSteps - 1;
  if (isEdit) return { label: 'EDITING', color: theme.palette.info.main };
  return ready
    ? { label: 'READY', color: theme.palette.success.main }
    : { label: 'DRAFT', color: theme.palette.warning.dark };
};

const progressOf = (activeStep: number, totalSteps: number) =>
  Math.round((activeStep / Math.max(1, totalSteps - 1)) * 100);

const ProgressBar: React.FC<{ value: number; height?: number }> = ({ value, height = 8 }) => {
  const theme = useTheme();
  return (
    <Box
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      sx={{ flex: 1, height, borderRadius: 999, bgcolor: alpha(theme.palette.text.primary, 0.08), overflow: 'hidden' }}
    >
      <Box
        sx={{
          height: '100%',
          width: `${value}%`,
          bgcolor: ACCENT,
          borderRadius: 999,
          transition: 'width 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      />
    </Box>
  );
};

/** The review list: what has been chosen so far. Filled in as each step is completed. */
const ReviewRows: React.FC<{ data: WizardData; activeStep: number }> = ({ data, activeStep }) => (
  <>
    {buildRows(data).map((row) => {
      const filled = activeStep > row.step && !!row.value;
      return (
        <Box
          key={row.key}
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 2,
            py: 1.375,
            borderBottom: '1px dashed',
            borderColor: 'divider',
          }}
        >
          <Typography sx={{ fontFamily: MONO, fontSize: 11, letterSpacing: 0.8, color: 'text.secondary', pt: 0.25 }}>
            {row.key}
          </Typography>
          <Typography
            key={filled ? row.value : 'empty'}
            sx={{
              fontSize: 14,
              fontWeight: 500,
              textAlign: 'right',
              color: filled ? 'text.primary' : 'text.disabled',
              animation: `${valueIn} 0.3s ease both`,
              wordBreak: 'break-word',
            }}
          >
            {filled ? row.value : '·  ·  ·'}
          </Typography>
        </Box>
      );
    })}
  </>
);

/** Large paper-style ticket shown beside the sheet on wide screens. */
export const WorkOrderTicket: React.FC<WorkOrderProps> = ({ data, activeStep, totalSteps, isEdit }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const stamp = useStamp(activeStep, totalSteps, isEdit);
  const pct = progressOf(activeStep, totalSteps);
  const paper = isDark ? theme.palette.background.paper : '#FFFDF7';
  const perforation = isDark ? theme.palette.background.default : '#EEEDE7';

  return (
    <Box
      aria-label="Work order preview"
      sx={{
        width: 400,
        maxWidth: '100%',
        bgcolor: paper,
        borderRadius: '18px',
        boxShadow: '0 30px 80px rgba(21,23,26,0.18)',
        overflow: 'hidden',
        transform: 'rotate(-2deg)',
        animation: `${ticketIn} 0.6s cubic-bezier(0.16, 1, 0.3, 1) both`,
        userSelect: 'none',
        '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
      }}
    >
      <Box sx={{ p: '26px 28px 20px', display: 'flex', flexDirection: 'column', gap: 1.25 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography sx={{ fontFamily: MONO, fontSize: 12, letterSpacing: 1, color: 'text.secondary' }}>
            WORK ORDER
          </Typography>
          <Typography
            sx={{
              fontFamily: MONO,
              fontSize: 11,
              fontWeight: 600,
              color: stamp.color,
              border: `2px solid ${stamp.color}`,
              borderRadius: '6px',
              px: 1,
              py: 0.25,
              transform: 'rotate(4deg)',
            }}
          >
            {stamp.label}
          </Typography>
        </Box>
        <Typography sx={{ fontSize: 44, fontWeight: 700, letterSpacing: '-1px', lineHeight: 1 }}>
          {isEdit ? 'Edit job' : 'New job'}
        </Typography>
        <Typography color="text.secondary" sx={{ fontSize: 14 }}>
          {data.summary?.templateName ?? 'Choose a template to start'}
        </Typography>
      </Box>

      <Box
        aria-hidden
        sx={{
          height: 14,
          backgroundImage: `radial-gradient(circle at 7px 7px, ${perforation} 5px, transparent 5.5px)`,
          backgroundSize: '18px 14px',
          backgroundRepeat: 'repeat-x',
        }}
      />

      <Box sx={{ p: '16px 28px 26px' }}>
        <ReviewRows data={data} activeStep={activeStep} />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mt: 2.25 }}>
          <ProgressBar value={pct} />
          <Typography sx={{ fontFamily: MONO, fontSize: 12, color: 'text.secondary' }}>{pct}%</Typography>
        </Box>
      </Box>
    </Box>
  );
};

/** Slim version shown at the top of the sheet below lg. Tap it to open the full review. */
export const WorkOrderBar: React.FC<WorkOrderProps> = ({ data, activeStep, totalSteps, isEdit }) => {
  const stamp = useStamp(activeStep, totalSteps, isEdit);
  const pct = progressOf(activeStep, totalSteps);
  const [open, setOpen] = useState(false);
  return (
    <Box sx={{ borderRadius: '14px', border: '1px dashed', borderColor: 'divider', userSelect: 'none' }}>
      <ButtonBase
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Review job summary"
        sx={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 1.75,
          py: 1.25,
          borderRadius: '14px',
          textAlign: 'left',
        }}
      >
        <Typography sx={{ fontFamily: MONO, fontSize: 11, letterSpacing: 1, color: 'text.secondary' }}>
          REVIEW
        </Typography>
        <Typography
          sx={{
            fontFamily: MONO,
            fontSize: 10,
            fontWeight: 600,
            color: stamp.color,
            border: `2px solid ${stamp.color}`,
            borderRadius: '5px',
            px: 0.75,
          }}
        >
          {stamp.label}
        </Typography>
        <ProgressBar value={pct} height={6} />
        <Typography sx={{ fontFamily: MONO, fontSize: 12, color: 'text.secondary' }}>{pct}%</Typography>
        <ExpandMoreRoundedIcon
          fontSize="small"
          sx={{ color: 'text.secondary', transition: 'transform 0.25s', transform: open ? 'rotate(180deg)' : 'none' }}
        />
      </ButtonBase>
      <Collapse in={open} unmountOnExit>
        <Box sx={{ px: 1.75, pb: 1 }}>
          <ReviewRows data={data} activeStep={activeStep} />
        </Box>
      </Collapse>
    </Box>
  );
};
