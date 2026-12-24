import React, { useEffect, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useMediaQuery, useTheme } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import { AskDialog, type AskChoice } from '../../../../components/UI/AskDialog';
import { Loader } from '../../../../components/UI/Loader/Loader';
import { useCurrency } from '../../../../contexts/CurrencyContext';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { useCanMutate } from '../../../../hooks';
import { jobService } from '../../../../services/api';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { JobFilterPanel } from '../JobsList/JobFilterPanel';
import { Field, InkButton, MainButton, Page, QuietButton, Title } from '../JobOverview/JobOverview.styles';
import { copyJob } from './copyJob';
import { JobCards } from './JobCards';
import { TABS, filterNames, type Row } from './jobRows';
import { JobTable } from './JobTable';
import { QuickJob, type QuickAction } from './QuickJob';
import { useAllJobs } from './useAllJobs';
import * as S from './AllJobs.styles';

const LOOK = 'jobs-look';
const savedLook = () => {
  try {
    return localStorage.getItem(LOOK) === 'table' ? 'table' : 'cards';
  } catch {
    return 'cards';
  }
};
/** The job you just came from gets a green mark, once */
const takeMarked = () => {
  try {
    const id = Number(localStorage.getItem('highlightJobId')) || undefined;
    localStorage.removeItem('highlightJobId');
    return id;
  } catch {
    return undefined;
  }
};
const jobs = (count: number) => (count === 1 ? '1 job' : `${count} jobs`);
const options = (all: { name?: string }[]) => all.flatMap(({ name }) => (name ? [{ label: name, value: name }] : []));

interface Question {
  title: string;
  text: string;
  yes: string;
  danger?: boolean;
  run: () => Promise<unknown>;
  done: string;
  failed: string;
}

const JobsPage: React.FC = () => {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  /** Too narrow for the whole table: cards, or a table that moves sideways */
  const narrow = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const { formatCurrency } = useCurrency();
  const { showSuccess, showError } = useSnackbar();
  const { canMutate, reason } = useCanMutate();
  const list = useAllJobs();
  const { view, picked, counts, need } = list;
  const [look, setLook] = useState<'cards' | 'table'>(savedLook);
  const [marked, setMarked] = useState<number>();
  const [openId, setOpenId] = useState<number | null>(null);
  const [filterAt, setFilterAt] = useState<HTMLElement | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);

  useEffect(() => {
    const id = takeMarked();
    if (id) setMarked(id);
  }, []);

  // ── Search: typed here, or in the bar at the top of the app ──
  const [typed, setTyped] = useState(view.search);
  const [from, setFrom] = useState(view.search);
  if (from !== view.search) {
    setFrom(view.search);
    if (typed.trim() !== view.search) setTyped(view.search);
  }
  const { setSearch } = list;
  const wanted = typed.trim();
  useEffect(() => {
    if (wanted === view.search) return;
    const timer = window.setTimeout(() => setSearch(wanted), 350);
    return () => window.clearTimeout(timer);
  }, [wanted]); // eslint-disable-line react-hooks/exhaustive-deps -- only typing starts a search; everything else would repeat it

  const money = (value?: number) => (value === undefined ? '' : formatCurrency(value).replace(/([.,])00$/, ''));
  const open = list.matching.find((row) => row.id === openId) ?? null;
  const archived = view.tab === 'archived';
  const table = !narrow || look === 'table';

  /** The card closes first: pressing Back quickly would otherwise bring it up again */
  const goTo = (path: string) => {
    setOpenId(null);
    navigate(path);
  };
  const ask = (now: Question) => {
    setOpenId(null);
    setQuestion(now);
  };
  const answer = async ({ run, done, failed }: Question) => {
    try {
      await run();
      showSuccess(done);
      list.setPicked([]);
    } catch (error) {
      showError(extractErrorMessage(error, failed));
    } finally {
      setQuestion(null);
    }
  };

  const archivePicked = () => {
    const ids = picked;
    ask({
      title: `Archive ${jobs(ids.length)}?`,
      text: 'You can find them under Archived, and bring them back.',
      yes: 'Archive',
      done: `${jobs(ids.length)} archived`,
      failed: 'Couldn’t archive every job. Please check the list and try again.',
      run: async () => {
        const results = await Promise.allSettled(ids.map((id) => jobService.archiveJob(id)));
        const wrong = results.find((result) => result.status === 'rejected');
        if (wrong) throw wrong.reason;
      },
    });
  };

  const moreFor = ({ id, no }: Row): QuickAction[] =>
    archived
      ? [
          { label: 'Bring back', onClick: () => ask({ title: `Bring back job ${no}?`, text: 'It goes back to your jobs.', yes: 'Bring back', done: `Job ${no} is back`, failed: 'Couldn’t bring the job back. Please try again.', run: () => jobService.restoreJob(id) }) },
          { label: 'Delete', onClick: () => ask({ title: `Delete job ${no} for good?`, text: 'Everything in it goes too. This can’t be undone.', yes: 'Delete', danger: true, done: `Job ${no} deleted`, failed: 'Couldn’t delete the job. Please try again.', run: () => jobService.deleteJob(id) }) },
        ]
      : [
          { label: 'Edit', onClick: () => goTo(`/company/jobs/${id}/edit`) },
          { label: 'Copy', onClick: () => ask({ title: `Copy job ${no}?`, text: 'You get a new job with the same customer, address, answers, steps, workers and equipment.', yes: 'Copy', done: `Job ${no} copied`, failed: 'Couldn’t copy the job. Please try again.', run: () => copyJob(id) }) },
          { label: 'Archive', onClick: () => ask({ title: `Archive job ${no}?`, text: 'You can find it under Archived, and bring it back.', yes: 'Archive', done: `Job ${no} archived`, failed: 'Couldn’t archive the job. Please try again.', run: () => jobService.archiveJob(id) }) },
        ];

  const newJob = () => (canMutate ? navigate('/company/jobs/new') : showError(reason ?? 'Your subscription is inactive.'));

  const chips = [
    ...(view.search ? [{ key: 'search', text: `“${view.search}”`, off: () => setTyped('') }] : []),
    ...(view.today ? [{ key: 'today', text: 'Created today', off: () => list.setToday(false) }] : []),
    ...filterNames(view.filters).map(({ key, text }) => ({ key, text, off: () => list.setFilters({ ...view.filters, [key]: undefined }) })),
  ];
  const filterCount = filterNames(view.filters).length;
  const narrowed = chips.length > 0 || need !== null;
  const clear = () => {
    setTyped('');
    list.clear();
  };

  const choices: AskChoice[] = question
    ? [
        { label: question.yes, look: question.danger ? 'danger' : 'main', onPick: () => answer(question) },
        { label: 'Cancel', look: 'plain', onPick: () => setQuestion(null) },
      ]
    : [];

  return (
    <Page>
      <S.Top>
        <Title>Jobs</Title>
        <S.SearchBox>
          <SearchRoundedIcon />
          <Field type="search" value={typed} maxLength={100} placeholder={phone ? 'Find a job' : 'Customer, postcode, address or worker'} aria-label="Find a job" onChange={(event) => setTyped(event.target.value)} />
        </S.SearchBox>
        <MainButton onClick={newJob}>New job</MainButton>
      </S.Top>

      <S.TabRow aria-label="Which jobs">
        {TABS.map(({ key, name }) => (
          <S.TabButton key={key} $on={view.tab === key} aria-current={view.tab === key ? 'page' : undefined} onClick={() => list.setTab(key)}>
            {name}
          </S.TabButton>
        ))}
        {!archived && (
          <S.FilterButton onClick={(event) => setFilterAt(event.currentTarget)} aria-label={filterCount ? `Filter, ${filterCount} on` : 'Filter'}>
            <TuneRoundedIcon fontSize="small" />
            {!phone && 'Filter'}
            {filterCount > 0 && <i>{filterCount}</i>}
          </S.FilterButton>
        )}
      </S.TabRow>

      {chips.length > 0 && (
        <S.Chips>
          {chips.map(({ key, text, off }) => (
            <S.Chip key={key} onClick={off} aria-label={`Remove ${text}`}>
              <span>{text}</span>
              <CloseRoundedIcon />
            </S.Chip>
          ))}
        </S.Chips>
      )}

      {view.tab === 'active' && !list.loading && !list.failed && list.total > 0 && (
        <S.Counts role="group" aria-label="Show only">
          <S.CountButton $on={need === null} $tone="plain" aria-pressed={need === null} onClick={() => list.setNeed(null)}>
            <b>{list.total}</b>
            {narrowed ? 'All of these' : 'All active'}
          </S.CountButton>
          {counts.map(({ key, name, count }) => (
            <S.CountButton key={key} $on={need === key} $tone={count === 0 ? 'plain' : key === 'done' ? 'soon' : 'late'} aria-pressed={need === key} onClick={() => list.setNeed(need === key ? null : key)}>
              <b>{list.counting && !count ? '…' : count}</b>
              {name}
            </S.CountButton>
          ))}
        </S.Counts>
      )}

      {list.loading ? (
        <Loader size={36} centered minHeight="360px" />
      ) : list.failed ? (
        <S.Nothing role="alert" style={{ marginTop: 18 }}>
          <h3>Couldn’t load your jobs</h3>
          <p>Check your connection and try again.</p>
          <MainButton onClick={list.retry}>Try again</MainButton>
        </S.Nothing>
      ) : (
        <>
          <S.Summary>
            <h2 aria-live="polite">{jobs(list.matching.length)}</h2>
            {list.worth > 0 && !(narrow && list.matching.length > 0) && (
              <span>
                Worth <b>{money(list.worth)}</b> together
              </span>
            )}
            {narrow && list.matching.length > 0 && (
              <S.Look role="group" aria-label="Show as">
                {(['cards', 'table'] as const).map((one) => (
                  <S.LookButton
                    key={one}
                    $on={look === one}
                    aria-pressed={look === one}
                    onClick={() => {
                      setLook(one);
                      list.setPicked([]);
                      try {
                        localStorage.setItem(LOOK, one);
                      } catch {
                        // Private browsing: it's just not remembered
                      }
                    }}
                  >
                    {one === 'cards' ? 'Cards' : 'Table'}
                  </S.LookButton>
                ))}
              </S.Look>
            )}
          </S.Summary>
          {narrow && list.worth > 0 && (
            <S.Summary style={{ minHeight: 0, marginTop: -4, marginBottom: 12 }}>
              <span>
                Worth <b>{money(list.worth)}</b> together
              </span>
            </S.Summary>
          )}

          {!list.matching.length ? (
            <S.Nothing>
              <h3>{need ? (list.counting ? 'Still checking' : 'Nothing here, all good') : narrowed ? 'No job found' : view.tab === 'active' ? 'No active jobs' : view.tab === 'completed' ? 'No finished jobs yet' : view.tab === 'cancelled' ? 'No cancelled jobs' : 'Nothing archived'}</h3>
              <p>{narrowed ? 'Try another word, or show all jobs again.' : view.tab === 'active' ? 'Add a job and it shows up here.' : 'They show up here.'}</p>
              {narrowed ? <QuietButton onClick={clear}>Show all jobs</QuietButton> : view.tab === 'active' && <MainButton onClick={newJob}>New job</MainButton>}
            </S.Nothing>
          ) : table ? (
            <JobTable list={list} money={money} canPick={!archived} marked={marked} onOpen={setOpenId} />
          ) : (
            <JobCards list={list} money={money} marked={marked} onOpen={setOpenId} />
          )}
          {list.hidden > 0 && (
            <S.More>
              <QuietButton onClick={list.more}>Show more ({list.hidden} left)</QuietButton>
            </S.More>
          )}
        </>
      )}

      {picked.length > 0 && (
        <S.PickedBar role="status">
          <b>{picked.length} chosen</b>
          <InkButton onClick={() => list.setPicked([])}>Clear</InkButton>
          <MainButton onClick={archivePicked}>Archive</MainButton>
        </S.PickedBar>
      )}

      <QuickJob
        row={open}
        customers={list.customers}
        clients={list.clients}
        workers={list.workers}
        money={money}
        more={open ? moreFor(open) : []}
        onOpenJob={() => open && goTo(`/company/jobs/${open.id}/details`)}
        onClose={() => setOpenId(null)}
      />
      <JobFilterPanel
        withView={false}
        anchorEl={filterAt}
        onClose={() => setFilterAt(null)}
        viewTab={view.tab}
        onChangeViewTab={list.setTab}
        currentFilters={view.filters}
        onApply={list.setFilters}
        templateOptions={options(list.templates)}
        customerOptions={options(list.customers)}
        clientOptions={options(list.clients)}
        workflowOptions={options(list.workflows)}
      />
      <AskDialog open={question !== null} title={question?.title ?? ''} text={question?.text} choices={choices} onClose={() => setQuestion(null)} />
    </Page>
  );
};

/** All jobs. Older links that opened the "add a job" window go to its page. */
export const AllJobs: React.FC = () => {
  const [params] = useSearchParams();
  if (params.get('openAddModal') === 'true') {
    const template = Number(params.get('template'));
    return <Navigate to={`/company/jobs/new${template ? `?template=${template}` : ''}`} replace />;
  }
  return <JobsPage />;
};
