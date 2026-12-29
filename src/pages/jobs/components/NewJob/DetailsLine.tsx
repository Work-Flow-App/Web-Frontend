import React from 'react';
import { Loader } from '../../../../components/UI/Loader/Loader';
import { formatAddress } from '../../../../utils/googleGeocoding';
import type { Box } from '../../../templates/components/JobForm/boxes';
import { Field, QuietButton } from '../../../../components/UI/PageParts/PageParts.styles';
import { AddressPicker } from './AddressPicker';
import type { JobInProgress } from './newJob';
import * as S from './NewJob.styles';

/** The boxes of the job template. */
export const DetailsLine: React.FC<{ job: JobInProgress }> = ({ job }) => {
  const { boxes, values } = job;

  if (!job.template) {
    return (
      <>
        <S.Quiet>Choose the job template first. It decides what to fill in here.</S.Quiet>
        <QuietButton onClick={() => job.setOpen('type')}>Choose a template</QuietButton>
      </>
    );
  }
  if (job.boxesFailed) {
    return (
      <>
        <S.Quiet role="alert">Couldn’t load the boxes. Check your connection and try again.</S.Quiet>
        <QuietButton onClick={job.retryBoxes}>Try again</QuietButton>
      </>
    );
  }
  if (!job.boxesReady) return <Loader size={28} centered minHeight="120px" />;

  const input = (box: Box) => {
    const value = values[box.id];
    const text = typeof value === 'string' ? value : '';
    const id = `new-job-${box.id}`;
    const set = (next: string) => job.setValue(box.id, next);
    if (box.kind === 'yesno' || box.kind === 'list') {
      const choices = box.kind === 'list' ? box.choices.map((choice) => [choice, choice]) : [['Yes', 'true'], ['No', 'false']];
      return (
        <S.Choices role="group" aria-labelledby={`${id}-name`}>
          {choices.map(([name, saved]) => (
            // A second tap takes the answer away again
            <S.Choice key={saved} $on={text === saved} aria-pressed={text === saved} onClick={() => set(text === saved ? '' : saved)}>
              {name}
            </S.Choice>
          ))}
        </S.Choices>
      );
    }
    if (box.kind === 'address') return <AddressPicker value={typeof value === 'object' ? formatAddress(value) : undefined} onPick={(address) => job.setValue(box.id, address)} />;
    return (
      <Field
        id={id}
        type={box.kind === 'date' ? 'date' : box.kind === 'phone' ? 'tel' : 'text'}
        inputMode={box.kind === 'number' ? 'decimal' : undefined}
        aria-labelledby={`${id}-name`}
        value={text}
        onChange={(event) => set(event.target.value)}
      />
    );
  };

  return (
    <S.Fields>
      {!boxes.length && <S.Quiet style={{ margin: 0 }}>This job template has no boxes to fill in.</S.Quiet>}
      {boxes.map((box) => {
        const problem = job.problems.find((one) => one.box.id === box.id);
        return (
          <div key={box.id}>
            <S.FieldName id={`new-job-${box.id}-name`}>
              {box.label}
              {problem && <em>{problem.text}</em>}
            </S.FieldName>
            {input(box)}
          </div>
        );
      })}
      {!job.saved && (
        <div>
          <S.NextButton onClick={() => job.next('details')}>Done</S.NextButton>
        </div>
      )}
    </S.Fields>
  );
};
