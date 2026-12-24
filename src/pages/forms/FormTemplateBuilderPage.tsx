import React, { useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import { Loader } from '../../components/UI';
import { NotFoundState } from '../../components/UI/NotFoundState';
import { queries } from '../../services/queries';
import type { FormTemplateRequest } from '../../services/api';
import { FormEditor, type FormStart } from './components/FormEditor';
import { toQuestions } from './components/FormEditor/questions';
import { READY_FORMS } from './components/FormEditor/readyForms';

const NEW = 'new';

/** What the editor opens with: a saved form, a new one, a ready-made one, a copy, or an older version. */
const startFrom = (templates: FormTemplateRequest[], id: string, query: URLSearchParams): FormStart | null => {
  const find = (wanted: string | null) => (wanted ? templates.find((t) => String(t.id) === wanted) : undefined);
  if (id === NEW) {
    const ready = READY_FORMS.find((form) => form.id === query.get('ready'));
    if (ready) return { name: ready.name, about: ready.about, questions: ready.questions(), unsaved: true, note: 'This is a ready-made form. Read it, change what you like, then save it.' };
    const copied = find(query.get('copy'));
    if (copied) return { name: `${copied.name} copy`, about: copied.description ?? '', questions: toQuestions(copied), unsaved: true, note: 'This is a copy. Give it a new name, then save it.' };
    return { name: '', about: '', questions: [] };
  }
  const form = find(id);
  if (!form || form.archived) return null;
  const older = find(query.get('from'));
  const shown = older ?? form;
  return {
    id: form.id,
    name: shown.name ?? '',
    about: shown.description ?? '',
    questions: toQuestions(shown),
    ...(older && { unsaved: true, note: `This is version ${older.version}. Save it to use it again. Forms you already sent stay as they are.` }),
  };
};

export const FormTemplateBuilderPage: React.FC = () => {
  const { templateId = NEW } = useParams<{ templateId: string }>();
  const [query] = useSearchParams();
  const navigate = useNavigate();
  const { data, isError, isFetchedAfterMount, refetch } = useQuery(queries.formTemplates());
  // Wait for a fresh list once, then leave the editor alone: a later refresh must not wipe what is being typed
  const ready = data !== undefined && (isFetchedAfterMount || templateId === NEW);
  const start = useMemo(
    () => (ready ? startFrom(data, templateId, query) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ready, templateId, query]
  );

  if (start) return <FormEditor key={`${templateId}?${query}`} start={start} />;
  const back = { label: 'Back to my forms', onClick: () => navigate('/company/forms?tab=my-forms') };
  if (isError) {
    return <NotFoundState icon={<DescriptionOutlinedIcon />} title="Couldn't load this form" message="Check your internet connection, then try again." primaryAction={{ label: 'Try again', onClick: () => void refetch() }} secondaryAction={back} />;
  }
  if (!ready) return <Loader />;
  return <NotFoundState icon={<DescriptionOutlinedIcon />} title="This form doesn't exist" message="It may have been changed or deleted." documentTitle="Form not found" primaryAction={back} />;
};

export default FormTemplateBuilderPage;
