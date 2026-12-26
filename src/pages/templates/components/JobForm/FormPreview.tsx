import React, { useEffect, useRef } from 'react';
import { kindInfo, sameName, type Box } from './boxes';
import * as S from './JobForm.styles';

const EVERY_JOB = [
  ['Customer', 'Choose a customer'],
  ['Address', 'Find the address'],
  ['Workers', 'Choose who goes'],
  ['Workflow', 'Choose the steps'],
];

interface FormPreviewProps {
  boxes: Box[];
  wide: boolean[];
  /** Names of boxes that were just added */
  fresh: string[];
  onOpen: (box: Box) => void;
}

/** The form as it looks when someone adds a job. Nothing can be typed here, only the own boxes can be changed. */
export const FormPreview: React.FC<FormPreviewProps> = ({ boxes, wide, fresh, onOpen }) => {
  const listRef = useRef<HTMLUListElement>(null);
  const isFresh = (box: Box) => fresh.some((name) => sameName(name, box.label));
  const newest = fresh.length > 0 && boxes.length > 0 && isFresh(boxes[boxes.length - 1]) ? boxes[boxes.length - 1].id : 0;
  useEffect(() => {
    if (newest) listRef.current?.lastElementChild?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [newest]);

  return (
    <>
      <S.Every>
        {EVERY_JOB.map(([name, empty]) => (
          <div key={name}>
            <b>{name}</b>
            <S.Slot>{empty}</S.Slot>
          </div>
        ))}
      </S.Every>
      <h2>Your own boxes</h2>
      <S.Own ref={listRef}>
        {boxes.map((box, index) => (
          <S.OwnBox key={box.id} $wide={wide[index]} $fresh={isFresh(box)}>
            <header>
              <b>
                {box.label}
                {box.must && <small>must be filled in</small>}
              </b>
              <button type="button" aria-label={`Change ${box.label}`} onClick={() => onOpen(box)}>
                Change
              </button>
            </header>
            {box.kind === 'yesno' || box.kind === 'list' ? (
              <S.Picks>
                {(box.kind === 'yesno' ? ['Yes', 'No'] : box.choices).map((choice) => (
                  <span key={choice}>{choice}</span>
                ))}
              </S.Picks>
            ) : (
              <S.Slot $own>{kindInfo(box.kind).empty}</S.Slot>
            )}
          </S.OwnBox>
        ))}
      </S.Own>
    </>
  );
};
