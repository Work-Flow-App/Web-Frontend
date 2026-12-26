import React, { useMemo, useState } from 'react';
import { ButtonBase } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { FormFace } from '../../../forms/components/TrafficLight/FormFace';
import type { Person } from './certificateRules';
import * as S from './AddCertificate.styles';

interface WhoPickerProps {
  people: Person[];
  picked?: Person;
  onPick: (person: Person) => void;
}

const FACES = 5;
const firstName = (name: string) => name.split(/\s+/)[0];

/** A few faces to press, and a search for everyone else. */
export const WhoPicker: React.FC<WhoPickerProps> = ({ people, picked, onPick }) => {
  const [finding, setFinding] = useState(false);
  const [text, setText] = useState('');

  // Someone found by searching joins the faces, so it stays clear who was picked
  const faces = useMemo(() => {
    const first = people.slice(0, people.length > FACES + 1 ? FACES : FACES + 1);
    return picked && !first.includes(picked) ? [picked, ...first.slice(0, -1)] : first;
  }, [people, picked]);
  const found = useMemo(() => {
    const words = text.toLowerCase().split(/\s+/).filter(Boolean);
    return people.filter(({ name, about }) => words.every((word) => `${name} ${about}`.toLowerCase().includes(word)));
  }, [people, text]);

  return (
    <>
      <S.People role="group" aria-label="Workers">
        {faces.map((person) => (
          <S.PersonButton key={person.id} type="button" $on={picked === person} aria-pressed={picked === person} aria-label={[person.name, person.about].filter(Boolean).join(', ')} onClick={() => onPick(person)}>
            <span className="face">
              <FormFace worker={person.worker} id={person.id} name={person.name} size={52} />
            </span>
            {person.about ? person.name : firstName(person.name)}
            {person.about && <small>{person.about}</small>}
          </S.PersonButton>
        ))}
        {people.length > faces.length && (
          <S.PersonButton type="button" aria-expanded={finding} onClick={() => setFinding((now) => !now)}>
            <span className="face find">
              <SearchRoundedIcon />
            </span>
            Find
          </S.PersonButton>
        )}
      </S.People>
      {finding && (
        <div className="next">
          <S.Field autoFocus type="search" value={text} placeholder="Type a name" inputProps={{ 'aria-label': 'Find a worker' }} startAdornment={<SearchRoundedIcon />} onChange={(e) => setText(e.target.value)} />
          <S.Found>
            {found.map((person) => (
              <li key={person.id}>
                <ButtonBase
                  type="button"
                  onClick={() => {
                    onPick(person);
                    setFinding(false);
                    setText('');
                  }}
                >
                  <FormFace worker={person.worker} id={person.id} name={person.name} size={40} />
                  <span>
                    {person.name}
                    {person.about && <small>{person.about}</small>}
                  </span>
                </ButtonBase>
              </li>
            ))}
            {!found.length && <li className="none">Nobody with that name.</li>}
          </S.Found>
        </div>
      )}
    </>
  );
};
