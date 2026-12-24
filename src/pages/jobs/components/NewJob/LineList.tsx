import React, { useEffect, useRef } from 'react';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import { Loader } from '../../../../components/UI/Loader/Loader';
import * as J from '../JobOverview/JobOverview.styles';
import * as S from './NewJob.styles';

export interface Line<Key extends string> {
  key: Key;
  name: string;
  /** What is chosen, in a few words */
  says: string;
  done: boolean;
  needed?: boolean;
  faces?: React.ReactNode;
  body: () => React.ReactNode;
}

interface LineListProps<Key extends string> {
  lines: Line<Key>[];
  open: Key | null;
  onOpen: (key: Key | null) => void;
  loading: boolean;
  disabled: boolean;
  phone: boolean;
}

/** The numbered lines of a job. Tapping one opens it in place. */
export const LineList = <Key extends string>({ lines, open, onOpen, loading, disabled, phone }: LineListProps<Key>) => {
  // The line that opens may be below the screen, or behind the panel on a phone
  const listRef = useRef<HTMLDivElement>(null);
  const openedRef = useRef(open);
  useEffect(() => {
    if (openedRef.current === open) return;
    openedRef.current = open;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    listRef.current?.querySelector('li[data-open="true"]')?.scrollIntoView({ block: phone ? 'start' : 'nearest', behavior: still ? 'auto' : 'smooth' });
  }, [open, phone]);

  return (
    <S.Lines as="div" ref={listRef}>
      {loading ? (
        <Loader size={32} centered minHeight={`${lines.length * 66}px`} />
      ) : (
        <J.StepList>
          {lines.map(({ key, name, says, done, needed = false, faces, body }, index) => {
            const isOpen = !disabled && open === key;
            return (
              <J.StepRow key={key} $now={isOpen} data-open={isOpen}>
                {index > 0 && <J.Rail $part="above" $done={lines[index - 1].done} />}
                {index < lines.length - 1 && !(phone && isOpen) && <J.Rail $part="below" $done={done} />}
                <J.StepButton aria-expanded={isOpen} disabled={disabled} onClick={() => onOpen(isOpen ? null : key)}>
                  <J.Marker $state={isOpen ? 'now' : done ? 'done' : 'next'}>
                    {done && !isOpen ? (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m5.5 12.5 4.2 4.2L18.5 8" />
                      </svg>
                    ) : (
                      index + 1
                    )}
                  </J.Marker>
                  <J.StepText>
                    <J.StepName $now={isOpen} $skipped={false}>
                      {name}
                    </J.StepName>
                    <S.Says $needed={needed}>{says}</S.Says>
                  </J.StepText>
                  {faces && <J.Faces aria-hidden="true">{faces}</J.Faces>}
                  <J.Chevron $open={isOpen}>
                    <ChevronRightRoundedIcon />
                  </J.Chevron>
                </J.StepButton>
                {isOpen && <S.LineBody>{body()}</S.LineBody>}
              </J.StepRow>
            );
          })}
        </J.StepList>
      )}
    </S.Lines>
  );
};
