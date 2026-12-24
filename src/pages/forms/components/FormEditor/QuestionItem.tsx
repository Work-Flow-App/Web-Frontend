import React, { useRef, useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import DragIndicatorRoundedIcon from '@mui/icons-material/DragIndicatorRounded';
import { FormFieldDtoRoleTargetEnum } from '../../../../services/api';
import { KINDS, MOST_LETTERS, WHO, hasChoices, isHeading, kindLabel, problemIn, type Question } from './questions';
import * as S from './FormEditor.styles';

interface QuestionItemProps {
  question: Question;
  open: boolean;
  /** Someone tried to save, so say what is wrong */
  checked: boolean;
  first: boolean;
  last: boolean;
  onOpen: () => void;
  onClose: () => void;
  onChange: (change: Partial<Question>) => void;
  onRemove: () => void;
  onMove: (by: 1 | -1) => void;
}

/** A question on the form. Tap it and it opens in place to be changed. */
export const QuestionItem: React.FC<QuestionItemProps> = ({ question, open, checked, first, last, onOpen, onClose, onChange, onRemove, onMove }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: question.key, disabled: open });
  const [showHelp, setShowHelp] = useState(question.help !== '');
  const choicesRef = useRef<HTMLDivElement>(null);
  const heading = isHeading(question);
  const problem = checked ? problemIn(question) : null;
  const style = { transform: CSS.Translate.toString(transform), transition };
  const name = question.text.trim() || (heading ? 'New heading' : 'New question');

  if (!open) {
    return (
      <S.Item ref={setNodeRef} style={style} $open={false} $dragging={isDragging} $wrong={false}>
        <S.Row>
          <S.Grip {...attributes} {...listeners} aria-label={`Move ${name}`}>
            <DragIndicatorRoundedIcon />
          </S.Grip>
          <S.Open aria-expanded={false} onClick={onOpen}>
            <span className="words">
              <b className={heading ? 'heading' : undefined}>
                {name}
                {question.needed && !heading && <em aria-label="must be answered"> *</em>}
              </b>
              {problem ? <small className="wrong">{problem}</small> : !heading && <small>{kindLabel(question.kind)}</small>}
            </span>
            {!heading && <S.Chip $office={question.who === FormFieldDtoRoleTargetEnum.Company}>{WHO.find((w) => w.who === question.who)?.short}</S.Chip>}
          </S.Open>
        </S.Row>
      </S.Item>
    );
  }

  const setChoice = (index: number, text: string) => onChange({ choices: question.choices.map((c, i) => (i === index ? text : c)) });
  const addChoice = () => {
    onChange({ choices: [...question.choices, ''] });
    // The new box is on screen after the next paint
    requestAnimationFrame(() => [...(choicesRef.current?.querySelectorAll('input') ?? [])].at(-1)?.focus());
  };

  return (
    <S.Item ref={setNodeRef} style={style} $open $dragging={false} $wrong={problem !== null}>
      <S.Edit role="group" aria-label={name}>
        <S.Field
          autoFocus
          multiline
          value={question.text}
          placeholder={heading ? 'Heading, for example: Outside' : 'Your question, for example: Is it safe to start?'}
          onChange={(e) => onChange({ text: e.target.value.replace(/\n/g, ' ') })}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), onClose())}
          inputProps={{ 'aria-label': heading ? 'Heading' : 'Question', maxLength: MOST_LETTERS }}
        />
        {showHelp ? (
          <S.Field className="small" multiline value={question.help} placeholder="A tip under the question" onChange={(e) => onChange({ help: e.target.value })} inputProps={{ 'aria-label': 'Tip' }} />
        ) : (
          <S.Quiet onClick={() => setShowHelp(true)}>
            <AddRoundedIcon fontSize="small" />
            Add a tip
          </S.Quiet>
        )}

        {!heading && (
          <>
            <fieldset>
              <legend>How is it answered?</legend>
              <div className="options">
                {KINDS.map(({ kind, label }) => (
                  <S.Pill
                    key={kind}
                    $on={question.kind === kind}
                    aria-pressed={question.kind === kind}
                    onClick={() => onChange({ kind, ...(hasChoices(kind) && question.choices.length === 0 && { choices: ['', ''] }) })}
                  >
                    {label}
                  </S.Pill>
                ))}
              </div>
            </fieldset>

            {hasChoices(question.kind) && (
              <fieldset>
                <legend>Choices</legend>
                <div ref={choicesRef}>
                  {question.choices.map((choice, index) => (
                    <S.Choice key={index}>
                      <S.Field
                        className="small"
                        sx={{ '&&': { mt: 0 } }}
                        value={choice}
                        placeholder={`Choice ${index + 1}`}
                        onChange={(e) => setChoice(index, e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addChoice())}
                        inputProps={{ 'aria-label': `Choice ${index + 1}` }}
                      />
                      <S.Quiet className="icon" aria-label={`Remove choice ${index + 1}`} onClick={() => onChange({ choices: question.choices.filter((_, i) => i !== index) })}>
                        <CloseRoundedIcon fontSize="small" />
                      </S.Quiet>
                    </S.Choice>
                  ))}
                </div>
                <S.Quiet onClick={addChoice}>
                  <AddRoundedIcon fontSize="small" />
                  Add a choice
                </S.Quiet>
              </fieldset>
            )}

            <fieldset>
              <legend>Who answers it?</legend>
              <div className="options">
                {WHO.map(({ who, label }) => (
                  <S.Pill key={who} $on={question.who === who} aria-pressed={question.who === who} onClick={() => onChange({ who })}>
                    {label}
                  </S.Pill>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend>Can it be left blank?</legend>
              <div className="options">
                <S.Pill $on={!question.needed} aria-pressed={!question.needed} onClick={() => onChange({ needed: false })}>
                  Yes
                </S.Pill>
                <S.Pill $on={question.needed} aria-pressed={question.needed} onClick={() => onChange({ needed: true })}>
                  No, it must be answered
                </S.Pill>
              </div>
            </fieldset>
          </>
        )}

        {problem && <S.Wrong role="alert">{problem}</S.Wrong>}

        <div className="end">
          <S.Pill $on onClick={onClose}>
            <CheckRoundedIcon fontSize="small" />
            Done
          </S.Pill>
          <S.Quiet className="danger" onClick={onRemove}>
            Remove
          </S.Quiet>
          <span className="space" />
          <S.Quiet className="icon" aria-label="Move up" disabled={first} onClick={() => onMove(-1)}>
            <ArrowUpwardRoundedIcon />
          </S.Quiet>
          <S.Quiet className="icon" aria-label="Move down" disabled={last} onClick={() => onMove(1)}>
            <ArrowDownwardRoundedIcon />
          </S.Quiet>
        </div>
      </S.Edit>
    </S.Item>
  );
};
