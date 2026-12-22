import React from 'react';
import type { WizardData } from '../AddJobWizard/AddJobWizard';
import * as S from './BeforeYouCreate.styles';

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
    <S.Section aria-label="Before you create">
      <S.Heading>Before you create</S.Heading>
      {rows.map((row) => (
        <S.Row key={row.label}>
          <S.RowLabel>{row.label}</S.RowLabel>
          <S.RowValue>{row.value}</S.RowValue>
          <S.EditButton onClick={() => onEdit(row.step)} aria-label={`Edit ${row.label}`}>
            Edit
          </S.EditButton>
        </S.Row>
      ))}
    </S.Section>
  );
};
