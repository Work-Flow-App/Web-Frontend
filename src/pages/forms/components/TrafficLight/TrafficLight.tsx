import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { InputAdornment, Skeleton } from '@mui/material';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { formService } from '../../../../services/api';
import type { FormSubmissionResponse } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { FormRow } from './FormRow';
import { FormSendBar } from './FormSendBar';
import { ProblemCard } from './ProblemCard';
import { useCheckForm } from './useCheckForm';
import { useSendForm } from './useSendForm';
import { progressOf, searchForms, sortIntoLights, titleOf, type Light } from './lights';
import * as S from './TrafficLight.styles';

const JOBS_OFFERED = 200;
const PAGE = 8;
const LIGHTS: { light: Light; name: string; hint: string; empty: string; nothing: string }[] = [
  { light: 'look', name: 'Look now', hint: 'Someone answered no', empty: 'Nothing here', nothing: 'Nothing to look at. A finished form with a “No” shows up here.' },
  { light: 'wait', name: 'Waiting', hint: 'Not finished yet', empty: 'Nobody has a form', nothing: 'Nobody has a form right now. Send one with the bar below.' },
  { light: 'done', name: 'Done', hint: 'Ready to download', empty: 'Nothing yet', nothing: 'Finished forms show up here, ready to download.' },
];

interface TrafficLightProps {
  onMyForms: () => void;
  onMakeForm: () => void;
}

/** The Forms page: red needs a look, yellow is with the team, green is finished. */
export const TrafficLight: React.FC<TrafficLightProps> = ({ onMyForms, onMakeForm }) => {
  const { showError } = useSnackbar();
  const submissions = useQuery(queries.formSubmissions());
  const templates = useQuery(queries.formTemplates());
  const { data: workers = [] } = useQuery(queries.workers());
  const { data: jobs = [] } = useQuery(queries.newestJobs(JOBS_OFFERED));

  const [chosen, setChosen] = useState<Light | null>(null);
  const [text, setText] = useState('');
  const [shown, setShown] = useState(PAGE);
  const choose = (light: Light | null) => {
    setChosen(light);
    setText('');
    setShown(PAGE);
  };

  const { checkedHere, checking, check } = useCheckForm();
  const { busy, reminded, sendNew, sendSaved, remind } = useSendForm(() => choose('wait'));
  const [downloading, setDownloading] = useState<number | null>(null);

  const lights = useMemo(() => sortIntoLights(submissions.data ?? [], checkedHere), [submissions.data, checkedHere]);
  // Until someone picks a colour, open the one that needs them most
  const open = chosen ?? LIGHTS.find(({ light }) => lights[light].length > 0)?.light ?? 'wait';
  const current = useMemo(() => templates.data?.filter((t) => !t.archived) ?? [], [templates.data]);
  const team = useMemo(() => workers.filter((w) => !w.archived), [workers]);
  const workerOf = (form: FormSubmissionResponse) => workers.find((w) => w.id === form.workerId);

  const download = async (form: FormSubmissionResponse) => {
    setDownloading(form.id!);
    try {
      await formService.downloadPdf(form.id!, `${titleOf(form)}${form.jobRef ? ` Job ${form.jobRef}` : ''}.pdf`);
    } catch (error) {
      showError(extractErrorMessage(error, "Couldn't make the PDF. Please try again."));
    } finally {
      setDownloading(null);
    }
  };

  const waiting = (form: FormSubmissionResponse) => {
    const { answered, total } = progressOf(form);
    const status = (form.status ?? '').toUpperCase();
    if (status === 'DRAFT') {
      return (
        <FormRow key={form.id} form={form} worker={workerOf(form)} about="not sent yet">
          <S.Strong disabled={busy} onClick={() => sendSaved(form)}>
            {form.workerId ? 'Send' : 'Finish'}
          </S.Strong>
        </FormRow>
      );
    }
    if (status === 'SENT') {
      return (
        <FormRow key={form.id} form={form} worker={workerOf(form)} about="not started">
          {reminded.has(form.id!) ? (
            <S.State>Reminded</S.State>
          ) : (
            form.workerId && (
              <S.Strong disabled={busy} aria-label={`Remind ${form.workerName} about ${titleOf(form)}`} onClick={() => remind(form)}>
                Remind
              </S.Strong>
            )
          )}
        </FormRow>
      );
    }
    return (
      <FormRow key={form.id} form={form} worker={workerOf(form)} about="filling it in">
        <S.State aria-label={`${answered} of ${total} questions answered`}>
          {answered} of {total}
        </S.State>
      </FormRow>
    );
  };

  const draw: Record<Light, (form: FormSubmissionResponse) => React.ReactNode> = {
    look: (form) => <ProblemCard key={form.id} form={form} worker={workerOf(form)} checking={checking === form.id} onCheck={() => void check(form).then(() => lights.look.length <= 1 && choose(null))} />,
    wait: waiting,
    done: (form) => (
      <FormRow key={form.id} form={form} worker={workerOf(form)} about="finished">
        <S.Plain disabled={downloading === form.id} aria-label={`Download ${titleOf(form)} as a PDF`} onClick={() => void download(form)}>
          <FileDownloadOutlinedIcon />
          PDF
        </S.Plain>
      </FormRow>
    ),
  };

  const contents = (light: Light, nothing: string) => {
    const forms = lights[light];
    if (forms.length === 0) return <S.Nothing>{nothing}</S.Nothing>;
    const found = searchForms(forms, text);
    return (
      <>
        {forms.length > PAGE && (
          <S.Search
            placeholder="Search by person, form or job"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setShown(PAGE);
            }}
            startAdornment={
              <InputAdornment position="start">
                <SearchRoundedIcon />
              </InputAdornment>
            }
            inputProps={{ 'aria-label': 'Search forms' }}
          />
        )}
        {found.slice(0, shown).map(draw[light])}
        {found.length === 0 && <S.Nothing>No form matches that.</S.Nothing>}
        {found.length > shown && <S.MoreButton onClick={() => setShown(shown + PAGE)}>Show more</S.MoreButton>}
      </>
    );
  };

  const failed = submissions.isError && !submissions.data;

  return (
    <S.Page>
      <S.Head>
        <h1>Forms</h1>
        <S.Plain onClick={onMyForms}>My forms</S.Plain>
      </S.Head>

      {failed ? (
        <S.Problems>
          <p>Couldn’t load your forms.</p>
          <S.Strong onClick={() => void submissions.refetch()}>Try again</S.Strong>
        </S.Problems>
      ) : submissions.isPending ? (
        <S.Lights aria-busy="true" aria-label="Loading forms">
          {LIGHTS.map(({ light }) => (
            <Skeleton key={light} variant="rounded" sx={{ flex: 1, borderRadius: '34px', height: 'auto', minHeight: 92 }} />
          ))}
        </S.Lights>
      ) : (
        <S.Lights>
          {LIGHTS.map(({ light, name, hint, empty, nothing }) => {
            const count = lights[light].length;
            const isOpen = open === light;
            return (
              <S.Panel key={light} $light={light} $open={isOpen} $empty={count === 0} aria-label={name}>
                <S.PanelButton $open={isOpen} aria-expanded={isOpen} onClick={() => choose(light)}>
                  <span className="count">{count}</span>
                  <span>
                    <span className="name">{name}</span>
                    <span className="hint">{count ? hint : empty}</span>
                  </span>
                </S.PanelButton>
                {isOpen && <S.Inside>{contents(light, nothing)}</S.Inside>}
              </S.Panel>
            );
          })}
        </S.Lights>
      )}

      {templates.isSuccess && <FormSendBar templates={current} workers={team} jobs={jobs} busy={busy} onSend={sendNew} onMakeForm={onMakeForm} />}
    </S.Page>
  );
};
