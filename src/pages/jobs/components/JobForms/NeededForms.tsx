import React from 'react';
import { Dialog } from '@mui/material';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import type { FormTemplateRequest } from '../../../../services/api';
import { Choice, Choices, Text, Title, container, paper } from '../../../../components/UI/AskDialog/AskDialog.styles';
import { rootOf } from './stamps';
import * as S from './JobForms.styles';

interface NeededFormsProps {
  open: boolean;
  templates: FormTemplateRequest[];
  needed: ReadonlySet<number>;
  onToggle: (root: number) => void;
  onClose: () => void;
}

/** Choosing which forms every job should have. */
export const NeededForms: React.FC<NeededFormsProps> = ({ open, templates, needed, onToggle, onClose }) => (
  <Dialog open={open} onClose={onClose} aria-labelledby="needed-forms" slotProps={{ paper: { sx: paper }, container: { sx: container } }}>
    <Title id="needed-forms">What does every job need?</Title>
    <Text>These show as dashed circles on each job until you send them. Only this computer remembers your choice.</Text>
    <S.Picks>
      {templates.map((template) => {
        const root = rootOf(template)!;
        const on = needed.has(root);
        return (
          <S.Pick key={template.id} role="checkbox" aria-checked={on} $on={on} onClick={() => onToggle(root)}>
            <span className="box">{on && <CheckRoundedIcon fontSize="small" />}</span>
            {template.name}
          </S.Pick>
        );
      })}
    </S.Picks>
    <Choices>
      <Choice $look="main" onClick={onClose}>
        Done
      </Choice>
    </Choices>
  </Dialog>
);
