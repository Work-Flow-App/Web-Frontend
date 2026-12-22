import React, { useId, useState } from 'react';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import * as S from './CollapsibleGroup.styles';

interface CollapsibleGroupProps {
  title: string;
  /** Small pill after the title, e.g. the number of fields. */
  count?: number | string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

/** A group of rows with a tappable header, so long panels can be folded away. */
export const CollapsibleGroup: React.FC<CollapsibleGroupProps> = ({ title, count, defaultOpen = true, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  const bodyId = useId();

  return (
    <div>
      <S.Header onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls={bodyId}>
        <S.Title>{title}</S.Title>
        {count !== undefined && <S.Count>{count}</S.Count>}
        <S.Knob aria-hidden $open={open}>
          <KeyboardArrowDownIcon />
        </S.Knob>
      </S.Header>
      <div id={bodyId} hidden={!open}>
        {children}
      </div>
    </div>
  );
};
