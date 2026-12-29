import React from 'react';
import { Look, LookButton } from './ViewSwitch.styles';

export type View = 'cards' | 'table';

/** Cards or Table, for lists on small screens. */
export const ViewSwitch: React.FC<{ view: View; onChange: (view: View) => void }> = ({ view, onChange }) => (
  <Look role="group" aria-label="Show as">
    {(['cards', 'table'] as const).map((one) => (
      <LookButton key={one} $on={view === one} aria-pressed={view === one} onClick={() => onChange(one)}>
        {one === 'cards' ? 'Cards' : 'Table'}
      </LookButton>
    ))}
  </Look>
);
