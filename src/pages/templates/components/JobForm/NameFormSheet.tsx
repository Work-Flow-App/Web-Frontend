import React from 'react';
import { NameSheet } from '../../../../components/UI/Sheet';
import { LONGEST_LABEL, sameName } from './boxes';

interface NameFormSheetProps {
  now: string;
  /** Two forms can't have the same name */
  others: string[];
  /** Resolves to true when it was saved */
  onSave: (name: string) => Promise<boolean>;
  onClose: () => void;
}

export const NameFormSheet: React.FC<NameFormSheetProps> = ({ now, others, onSave, onClose }) => (
  <NameSheet
    title="Name of the form"
    question="What kind of job is it for?"
    name={now}
    longest={LONGEST_LABEL}
    problemWith={(name) => (others.some((other) => sameName(other, name)) ? 'Another form has this name.' : '')}
    onSave={onSave}
    onClose={onClose}
  />
);
