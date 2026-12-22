import React, { useState } from 'react';
import { Collapse, useTheme } from '@mui/material';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import type { WizardData } from '../AddJobWizard/AddJobWizard';
import * as S from './WorkOrderTicket.styles';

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

const ProgressBar: React.FC<{ value: number; height?: number }> = ({ value, height = 8 }) => (
  <S.Track role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} $height={height}>
    <S.Fill $pct={value} />
  </S.Track>
);

/** The review list: what has been chosen so far. Filled in as each step is completed. */
const ReviewRows: React.FC<{ data: WizardData; activeStep: number }> = ({ data, activeStep }) => (
  <>
    {buildRows(data).map((row) => {
      const filled = activeStep > row.step && !!row.value;
      return (
        <S.Row key={row.key}>
          <S.RowKey>{row.key}</S.RowKey>
          <S.RowValue key={filled ? row.value : 'empty'} $filled={filled}>
            {filled ? row.value : '·  ·  ·'}
          </S.RowValue>
        </S.Row>
      );
    })}
  </>
);

/** Large paper-style ticket shown beside the sheet on wide screens. */
export const WorkOrderTicket: React.FC<WorkOrderProps> = ({ data, activeStep, totalSteps, isEdit }) => {
  const stamp = useStamp(activeStep, totalSteps, isEdit);
  const pct = progressOf(activeStep, totalSteps);

  return (
    <S.Ticket aria-label="Work order preview">
      <S.TicketTop>
        <S.TicketHeadRow>
          <S.Label>WORK ORDER</S.Label>
          <S.Stamp $color={stamp.color}>{stamp.label}</S.Stamp>
        </S.TicketHeadRow>
        <S.BigTitle>{isEdit ? 'Edit job' : 'New job'}</S.BigTitle>
        <S.Subtitle>{data.summary?.templateName ?? 'Choose a template to start'}</S.Subtitle>
      </S.TicketTop>

      <S.Perforation aria-hidden />

      <S.TicketBottom>
        <ReviewRows data={data} activeStep={activeStep} />
        <S.ProgressRow>
          <ProgressBar value={pct} />
          <S.Percent>{pct}%</S.Percent>
        </S.ProgressRow>
      </S.TicketBottom>
    </S.Ticket>
  );
};

/** Slim version shown at the top of the sheet below lg. Tap it to open the full review. */
export const WorkOrderBar: React.FC<WorkOrderProps> = ({ data, activeStep, totalSteps, isEdit }) => {
  const stamp = useStamp(activeStep, totalSteps, isEdit);
  const pct = progressOf(activeStep, totalSteps);
  const [open, setOpen] = useState(false);
  return (
    <S.Bar>
      <S.BarButton onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label="Review job summary">
        <S.BarLabel>REVIEW</S.BarLabel>
        <S.Stamp $color={stamp.color} $small>
          {stamp.label}
        </S.Stamp>
        <ProgressBar value={pct} height={6} />
        <S.Percent>{pct}%</S.Percent>
        <S.Chevron $open={open}>
          <ExpandMoreRoundedIcon fontSize="small" />
        </S.Chevron>
      </S.BarButton>
      <Collapse in={open} unmountOnExit>
        <S.BarDetails>
          <ReviewRows data={data} activeStep={activeStep} />
        </S.BarDetails>
      </Collapse>
    </S.Bar>
  );
};
