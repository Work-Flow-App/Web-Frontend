import React, { useState } from 'react';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { formatAddress } from '../../../../utils/googleGeocoding';
import { Field } from '../../../../components/UI/PageParts/PageParts.styles';
import { findParties, type Party } from './newJob';
import * as S from './NewJob.styles';

const WITHOUT_SEARCH = 5;
const WITH_SEARCH = 12;

interface PartyPickerProps {
  /** "customer" or "client" */
  what: string;
  all: Party[];
  picked: Party | null;
  autoFocus?: boolean;
  onPick: (party: Party) => void;
}

/** Find someone by typing a bit of their name, phone or address, or add them if they're new. */
export const PartyPicker: React.FC<PartyPickerProps> = ({ what, all, picked, autoFocus, onPick }) => {
  const [typed, setTyped] = useState('');
  const name = typed.trim();
  const found = findParties(all, typed, name ? WITH_SEARCH : WITHOUT_SEARCH);
  const isNew = name.length > 1 && !all.some((one) => one.name.toLowerCase() === name.toLowerCase());

  const enter = () => {
    if (!name) return;
    const same = all.filter((one) => one.name.toLowerCase() === name.toLowerCase());
    if (same.length === 1) onPick(same[0]);
    else if (found.length === 1) onPick(found[0]);
    else if (!found.length && isNew) onPick({ name });
  };

  return (
    <>
      <Field
        type="search"
        value={typed}
        maxLength={150}
        autoFocus={autoFocus}
        autoComplete="off"
        placeholder="Name, phone or address"
        aria-label={`Find a ${what}`}
        onChange={(event) => setTyped(event.target.value)}
        onKeyDown={(event) => event.key === 'Enter' && enter()}
      />
      <S.Options style={{ marginTop: 6 }}>
        {found.map((one) => (
          <S.Option key={one.id} onClick={() => onPick(one)} aria-pressed={picked?.id === one.id}>
            <span className="words">
              <b>{one.name}</b>
              {(formatAddress(one.address) || one.telephone) && <span className="more">{formatAddress(one.address) || one.telephone}</span>}
            </span>
            {picked?.id === one.id && <CheckRoundedIcon />}
          </S.Option>
        ))}
        {isNew && (
          <S.Option onClick={() => onPick({ name })}>
            <AddRoundedIcon />
            <span className="words">
              <b>
                Add “{name}” as a new {what}
              </b>
            </span>
          </S.Option>
        )}
        {!found.length && !isNew && <S.Quiet style={{ margin: '14px 0 0' }}>{all.length ? `No ${what} found.` : `Type the name of your first ${what}.`}</S.Quiet>}
      </S.Options>
    </>
  );
};
