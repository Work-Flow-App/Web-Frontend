import React, { useState } from 'react';
import { READY_MADE } from './steps';
import * as S from './WorkflowBuilder.styles';

/** For a workflow without steps: type the first one, or start from a list. */
export const StartSteps: React.FC<{ onAdd: (names: string[]) => void }> = ({ onAdd }) => {
  const [name, setName] = useState('');
  return (
    <>
      <S.First
        onSubmit={(event) => {
          event.preventDefault();
          if (name.trim()) onAdd([name.trim()]);
        }}
      >
        <input autoFocus aria-label="The first step" placeholder="What happens first?" value={name} onChange={(event) => setName(event.target.value)} />
        <button type="submit">Add the first step</button>
      </S.First>
      <S.Half>Or start with ready-made steps</S.Half>
      <S.ReadyMade>
        {READY_MADE.map((ready) => (
          <S.Ready key={ready.name} onClick={() => onAdd(ready.steps)}>
            <b>{ready.name}</b>
            <ol>
              {ready.steps.map((one, index) => (
                <li key={one}>
                  <i>{index + 1}</i>
                  {one}
                </li>
              ))}
            </ol>
            <span className="use">Use these steps</span>
          </S.Ready>
        ))}
      </S.ReadyMade>
    </>
  );
};
