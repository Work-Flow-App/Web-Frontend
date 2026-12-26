import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Menu, MenuItem } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { AskDialog } from '../../../../components/UI/AskDialog';
import { queries } from '../../../../services/queries';
import { Action, Quiet } from '../../../assets/components/Equipment/Equipment.styles';
import { Page } from '../../../forms/components/TrafficLight/TrafficLight.styles';
import { stepTime, wholeTime } from '../WorkflowBuilder/steps';
import { aboutWorkflow, countText, findWorkflows, stepMatches, wordsOf, workflowsWithSteps, type Workflow } from './library';
import { MiniWheel } from './MiniWheel';
import { NameSheet } from './NameSheet';
import { useWorkflowActions } from './useWorkflowActions';
import * as S from './WorkflowLibrary.styles';

const SEARCH_FROM = 5;
/** Which workflow is shown, kept in the address so coming back from the wheel shows the same one */
const LOOK = 'look';

/** Every workflow by name, with the wheel and steps of the one that's picked. */
export const WorkflowLibrary: React.FC = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const list = useQuery(queries.workflows());
  const allSteps = useQuery(queries.workflowSteps());
  const actions = useWorkflowActions();
  const [text, setText] = useState('');
  const [naming, setNaming] = useState<'new' | Workflow | null>(null);
  const [asking, setAsking] = useState<{ what: 'away' | 'delete'; workflow: Workflow } | null>(null);
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const lookRef = useRef<HTMLElement>(null);

  const workflows = useMemo(() => workflowsWithSteps(list.data ?? [], allSteps.data ?? []), [list.data, allSteps.data]);
  const found = useMemo(() => findWorkflows(workflows, text), [workflows, text]);
  const shown = found.find((workflow) => String(workflow.id) === params.get(LOOK)) ?? found[0];
  const words = wordsOf(text);

  const look = (id: number) => setParams({ [LOOK]: String(id) }, { replace: true });

  // The dashboard links here to make a new one
  const wantsNew = params.get('openAddModal') === 'true';
  useEffect(() => {
    if (!wantsNew) return;
    setNaming('new');
    setParams({}, { replace: true });
  }, [wantsNew, setParams]);

  const sheet = naming && (
    <NameSheet
      now={naming === 'new' ? undefined : naming}
      onClose={() => setNaming(null)}
      onSave={async (name, note) => {
        if (naming !== 'new') return Boolean(await actions.rename(naming, name, note));
        const id = await actions.create(name, note);
        if (id) navigate(`/company/workflows/${id}/builder`);
        return Boolean(id);
      }}
    />
  );

  if (list.isPending || allSteps.isPending) {
    return (
      <Page>
        <Quiet className="busy" aria-busy="true" aria-label="Loading your workflows" sx={{ minHeight: 420 }} />
      </Page>
    );
  }
  if (!list.data || !allSteps.data) {
    return (
      <Page>
        <Quiet>
          <b>Couldn’t load your workflows.</b>
          <Action
            onClick={() => {
              void list.refetch();
              void allSteps.refetch();
            }}
          >
            Try again
          </Action>
        </Quiet>
      </Page>
    );
  }
  if (workflows.length === 0) {
    return (
      <Page>
        <S.Head>
          <h1>Workflows</h1>
        </S.Head>
        <S.Look sx={{ position: 'static' }}>
          <h2>What happens on a job?</h2>
          <p>Write the steps once, and every new job of that kind follows them. Your team sees what comes next.</p>
          <S.Acts>
            <S.Open onClick={() => setNaming('new')}>Make your first workflow</S.Open>
          </S.Acts>
        </S.Look>
        {sheet}
      </Page>
    );
  }

  const whole = shown && wholeTime(shown.steps);
  const open = (workflow: Workflow) => navigate(`/company/workflows/${workflow.id}/builder`);

  return (
    <Page>
      <S.Around>
        <S.Columns>
          <S.Head>
            <h1>Workflows</h1>
            <S.Plus aria-label="New workflow" title="New workflow" onClick={() => setNaming('new')}>
              <AddRoundedIcon />
            </S.Plus>
          </S.Head>
          {workflows.length >= SEARCH_FROM && (
            <S.Find
              placeholder="Find a workflow or step"
              value={text}
              onChange={(event) => setText(event.target.value)}
              startAdornment={<SearchRoundedIcon fontSize="small" />}
              inputProps={{ 'aria-label': 'Find a workflow or step', type: 'search' }}
            />
          )}

          {shown ? (
            <S.Look ref={lookRef} aria-label={shown.name}>
              <h2>{shown.name}</h2>
              {shown.note && <p>{shown.note}</p>}
              <S.Inside key={shown.id}>
                <S.Big>
                  <MiniWheel steps={shown.steps} size={316} thick={38} turns />
                  <span>
                    <b>{whole ?? countText(shown.steps)}</b>
                    <small>{whole ? countText(shown.steps) : shown.steps.length > 0 && 'No times yet'}</small>
                  </span>
                </S.Big>
                {shown.steps.length > 0 && (
                  <ol>
                    {shown.steps.map((step, index) => (
                      <li key={step.key} className={stepMatches(step, words) ? 'found' : undefined}>
                        <i>{index + 1}</i>
                        <span>{step.name || 'No name'}</span>
                        {whole && <small>{stepTime(step)}</small>}
                      </li>
                    ))}
                  </ol>
                )}
              </S.Inside>
              <S.Acts>
                <S.Open onClick={() => open(shown)}>{shown.steps.length === 0 ? 'Add the steps' : 'Open and change'}</S.Open>
                <S.Glass
                  disabled={actions.busy}
                  onClick={() =>
                    void actions
                      .copy(
                        shown,
                        workflows.map((workflow) => workflow.name)
                      )
                      .then((id) => {
                        if (!id) return;
                        setText('');
                        look(id);
                      })
                  }
                >
                  Copy
                </S.Glass>
                <S.Glass aria-haspopup="menu" onClick={(event) => setMenu(event.currentTarget)}>
                  More
                </S.Glass>
              </S.Acts>
            </S.Look>
          ) : (
            <S.Look>
              <h2>Nothing found</h2>
              <p>No workflow or step has “{text.trim()}” in it.</p>
              <S.Acts>
                <S.Glass onClick={() => setText('')}>Show them all</S.Glass>
              </S.Acts>
            </S.Look>
          )}

          <S.List aria-label="Your workflows">
            {found.length > 1 && <h2>Others</h2>}
            {found.map((workflow) => {
              const on = workflow.id === shown?.id;
              return (
                <S.Row
                  key={workflow.id}
                  $on={on}
                  aria-pressed={on}
                  onClick={(event) => {
                    look(workflow.id);
                    // On a phone the picked one is shown above the list, so go there
                    const panel = lookRef.current;
                    if (panel && panel.getBoundingClientRect().bottom <= event.currentTarget.getBoundingClientRect().top) panel.scrollIntoView({ behavior: 'smooth' });
                  }}
                  onDoubleClick={() => open(workflow)}
                >
                  <span className="wheel">
                    <MiniWheel steps={workflow.steps} size={60} thick={8.5} />
                  </span>
                  <span className="words">
                    <b>{workflow.name}</b>
                    <small>{aboutWorkflow(workflow)}</small>
                  </span>
                </S.Row>
              );
            })}
          </S.List>
        </S.Columns>
      </S.Around>

      {shown && (
        <Menu anchorEl={menu} open={menu !== null} onClose={() => setMenu(null)} anchorOrigin={{ vertical: 'top', horizontal: 'right' }} transformOrigin={{ vertical: 'bottom', horizontal: 'right' }} slotProps={{ paper: { sx: S.menuPaper } }}>
          <MenuItem
            onClick={() => {
              setMenu(null);
              setNaming(shown);
            }}
          >
            Change name or note
          </MenuItem>
          <MenuItem
            onClick={() => {
              setMenu(null);
              setAsking({ what: 'away', workflow: shown });
            }}
          >
            Put away
          </MenuItem>
          <MenuItem
            className="danger"
            onClick={() => {
              setMenu(null);
              setAsking({ what: 'delete', workflow: shown });
            }}
          >
            Delete
          </MenuItem>
        </Menu>
      )}
      <AskDialog
        open={asking !== null}
        title={asking ? `${asking.what === 'away' ? 'Put away' : 'Delete'} “${asking.workflow.name}”?` : ''}
        text={
          asking?.what === 'away'
            ? 'New jobs can’t use it any more, and you can’t bring it back. Jobs that already use it keep their steps.'
            : 'The workflow and its steps are deleted. You can’t get them back.'
        }
        choices={[
          { label: 'Keep it', look: 'plain', onPick: () => setAsking(null) },
          {
            label: asking?.what === 'away' ? 'Put away' : 'Delete',
            look: 'danger',
            onPick: async () => {
              if (!asking) return;
              await (asking.what === 'away' ? actions.putAway(asking.workflow) : actions.remove(asking.workflow));
              setAsking(null);
            },
          },
        ]}
        onClose={() => setAsking(null)}
      />
      {sheet}
    </Page>
  );
};
