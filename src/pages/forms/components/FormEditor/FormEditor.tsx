import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { ButtonBase } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { useCanMutate } from '../../../../hooks/useCanMutate';
import { FormFieldDtoTypeEnum, formService } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { Back, Bar, Page, Paper } from '../FormSheet/FormSheet.styles';
import { AskDialog } from '../../../../components/UI/AskDialog';
import { QuestionItem } from './QuestionItem';
import { MOST_ABOUT, MOST_LETTERS, checkedByQuestion, customerQuestions, fingerprint, hasCheckedBy, hasCustomer, newQuestion, problemIn, toFields, type Question } from './questions';
import * as S from './FormEditor.styles';

const MY_FORMS = '/company/forms?tab=my-forms';

export interface FormStart {
  /** The saved form being changed. Left out for a new one */
  id?: number;
  name: string;
  about: string;
  questions: Question[];
  /** Said above the paper, for example when it came from a ready-made form */
  note?: string;
  /** Nothing typed yet, but there is already something to save (a copy, an older version) */
  unsaved?: boolean;
}

/** Making or changing a form, on the same paper people fill in. Nothing is saved until "Save". */
export const FormEditor: React.FC<{ start: FormStart }> = ({ start }) => {
  const navigate = useNavigate();
  const client = useQueryClient();
  const { showSuccess, showError } = useSnackbar();
  const { canMutate, reason } = useCanMutate();
  const [name, setName] = useState(start.name);
  const [about, setAbout] = useState(start.about);
  const [questions, setQuestions] = useState(start.questions);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const savingRef = useRef(false);
  const nameRef = useRef<HTMLTextAreaElement>(null);

  const before = useMemo(() => fingerprint(start.name, start.about, start.questions), [start]);
  const unsaved = start.unsaved || fingerprint(name, about, questions) !== before;
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  useEffect(() => {
    if (!unsaved) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [unsaved]);

  const change = (key: string, more: Partial<Question>) => setQuestions((all) => all.map((q) => (q.key === key ? { ...q, ...more } : q)));
  const move = (from: number, to: number) => setQuestions((all) => arrayMove(all, from, to));
  const add = (added: Question[], openIt = false) => {
    setQuestions((all) => [...all, ...added]);
    setOpenKey(openIt ? added[0].key : null);
  };
  const close = (question: Question) => {
    // A new question nobody wrote anything in is just a slip
    if (!question.text.trim() && !question.help.trim()) setQuestions((all) => all.filter((q) => q.key !== question.key));
    setOpenKey(null);
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    move(
      questions.findIndex((q) => q.key === active.id),
      questions.findIndex((q) => q.key === over.id)
    );
  };

  const leave = () => (unsaved ? setLeaving(true) : navigate(MY_FORMS));

  const save = async () => {
    if (savingRef.current) return;
    if (!canMutate) {
      showError(reason ?? 'Your subscription is inactive.');
      return;
    }
    // The question left open and empty is dropped, as it would be by "Done"
    const kept = questions.filter((q) => q.text.trim() || q.help.trim() || q.key !== openKey);
    setQuestions(kept);
    setChecked(true);
    if (!name.trim()) {
      showError('Give the form a name first.');
      nameRef.current?.focus();
      return;
    }
    const wrong = kept.find((q) => problemIn(q) !== null);
    if (wrong) {
      setOpenKey(wrong.key);
      showError(problemIn(wrong)!);
      return;
    }
    if (kept.length === 0) {
      showError('Add at least one question first.');
      return;
    }
    savingRef.current = true;
    setSaving(true);
    try {
      const form = { name: name.trim(), description: about.trim(), fields: toFields(kept) };
      if (start.id !== undefined) await formService.updateTemplate(start.id, form);
      else await formService.createTemplate(form);
      await client.invalidateQueries({ queryKey: queries.formTemplates().queryKey });
      showSuccess(`${form.name} saved`);
      navigate(MY_FORMS);
    } catch (error) {
      showError(extractErrorMessage(error, "Couldn't save the form. Please try again."));
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const saveButton = (
    <S.SaveButton disabled={saving || !unsaved} onClick={() => void save()}>
      {saving ? 'Saving…' : 'Save'}
    </S.SaveButton>
  );

  return (
    <Page>
      <Bar>
        <Back onClick={leave}>
          <ArrowBackIosNewRoundedIcon fontSize="small" />
          My forms
        </Back>
        <span className="space" />
        {saveButton}
      </Bar>
      <S.Lead>{start.note ?? (start.id === undefined ? 'Give it a name, then add your questions.' : 'Tap anything to change it. Forms you already sent stay as they are.')}</S.Lead>

      <Paper aria-label="Form">
        <S.Title
          multiline
          autoFocus={start.name === ''}
          value={name}
          placeholder="Name of the form"
          onChange={(e) => setName(e.target.value.replace(/\n/g, ' '))}
          onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
          inputRef={nameRef}
          inputProps={{ 'aria-label': 'Name of the form', maxLength: MOST_LETTERS }}
        />
        <S.Title
          className="about"
          multiline
          value={about}
          placeholder="When is it used? For example: before work starts"
          onChange={(e) => setAbout(e.target.value)}
          inputProps={{ 'aria-label': 'When is it used?', maxLength: MOST_ABOUT }}
        />

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={questions.map((q) => q.key)} strategy={verticalListSortingStrategy}>
            <S.List>
              {questions.map((question, index) => (
                <QuestionItem
                  key={question.key}
                  question={question}
                  open={openKey === question.key}
                  checked={checked}
                  first={index === 0}
                  last={index === questions.length - 1}
                  onOpen={() => setOpenKey(question.key)}
                  onClose={() => close(question)}
                  onChange={(more) => change(question.key, more)}
                  onRemove={() => {
                    setQuestions((all) => all.filter((q) => q.key !== question.key));
                    setOpenKey(null);
                  }}
                  onMove={(by) => move(index, index + by)}
                />
              ))}
            </S.List>
          </SortableContext>
        </DndContext>

        <S.Adders>
          <ButtonBase className="main" onClick={() => add([newQuestion()], true)}>
            <AddRoundedIcon />
            Add a question
          </ButtonBase>
          <ButtonBase onClick={() => add([newQuestion({ kind: FormFieldDtoTypeEnum.Section })], true)}>Add a heading</ButtonBase>
          {!hasCustomer(questions) && (
            <ButtonBase
              onClick={() => {
                setQuestions((all) => [...customerQuestions(), ...all]);
                setOpenKey(null);
              }}
            >
              Add customer details
            </ButtonBase>
          )}
          {!hasCheckedBy(questions) && <ButtonBase onClick={() => add([checkedByQuestion()])}>Add “Checked by”</ButtonBase>}
        </S.Adders>
      </Paper>

      <Bar style={{ marginTop: 20 }}>
        <span className="space" />
        {saveButton}
      </Bar>
      <S.Lead>Word your Yes or no questions so that “Yes” is the good answer. A “No” turns the form red. Customer details fill themselves in when you send the form for a job.</S.Lead>

      <AskDialog
        open={leaving}
        title="Save before you go?"
        text={`You changed ${name.trim() ? `“${name.trim()}”` : 'this form'}. If you leave without saving, the changes are lost.`}
        choices={[
          {
            label: 'Save and leave',
            look: 'main',
            onPick: () => {
              // Closed first: if something still needs fixing, the editor shows what
              setLeaving(false);
              return save();
            },
          },
          { label: 'Leave without saving', look: 'danger', onPick: () => navigate(MY_FORMS) },
          { label: 'Keep editing', look: 'plain', onPick: () => setLeaving(false) },
        ]}
        onClose={() => setLeaving(false)}
      />
    </Page>
  );
};
