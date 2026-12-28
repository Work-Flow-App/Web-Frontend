import React from 'react';
import { NameSheet as Named } from '../../../../components/UI/Sheet';

interface NameSheetProps {
  /** The one being renamed. Nothing: it's a new one. */
  now?: { name: string; note: string };
  /** Resolves to true when it was saved */
  onSave: (name: string, note: string) => Promise<boolean>;
  onClose: () => void;
}

/** Name a new workflow, or change the name and note of one. */
export const NameSheet: React.FC<NameSheetProps> = ({ now, onSave, onClose }) => (
  <Named
    title={now ? 'Name and note' : 'New workflow'}
    question="What kind of job is it for?"
    name={now?.name}
    placeholder="Boiler service"
    longest={150}
    note={{ now: now?.note ?? '', question: 'A short note, if you like', placeholder: 'Once a year', longest: 255 }}
    hint={now ? undefined : 'You add the steps on the next page, or pick ready-made ones.'}
    saveLabel={now ? 'Save' : 'Next, add the steps'}
    onSave={onSave}
    onClose={onClose}
  />
);
