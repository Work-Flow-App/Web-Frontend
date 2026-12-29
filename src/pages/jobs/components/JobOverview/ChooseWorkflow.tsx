import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import { Loader } from '../../../../components/UI/Loader/Loader';
import { useCanMutate } from '../../../../hooks';
import { queries } from '../../../../services/queries';
import { NEW_WORKFLOW_PATH } from '../../../workflows/paths';
import { formatAllowed, workflowChoices } from './jobRules';
import * as C from './ChooseWorkflow.styles';
import * as S from './JobOverview.styles';
import { plural } from '../../../../utils/words';

const FEW = 8;
const MOST_DOTS = 10;

interface ChooseWorkflowProps {
  /** The job's own workflow, when it has one whose steps were never made. No other can be used then. */
  workflowId?: number;
  onStart: (workflowId: number, steps: number) => Promise<void>;
}

/** For a job without steps: press a workflow to see its steps, then add them. */
export const ChooseWorkflow: React.FC<ChooseWorkflowProps> = ({ workflowId, onStart }) => {
  const navigate = useNavigate();
  const { canMutate, reason } = useCanMutate();
  const workflows = useQuery(queries.workflows());
  const steps = useQuery(queries.workflowSteps());
  // Only for the order of the list, so nobody waits for it and nothing is said when it fails
  const primaryId = useQuery(queries.dashboardPreferences()).data?.primaryWorkflowId;
  const [openId, setOpenId] = useState<number | null>(null);
  const [find, setFind] = useState('');
  const [saving, setSaving] = useState(false);

  const choices = useMemo(() => workflowChoices(workflows.data ?? [], steps.data ?? [], primaryId, workflowId), [workflows.data, steps.data, primaryId, workflowId]);
  const wanted = find.trim().toLowerCase();
  const shown = wanted ? choices.filter(({ name }) => name.toLowerCase().includes(wanted)) : choices;

  if (workflows.isPending || steps.isPending) return <Loader size={32} centered minHeight="220px" />;
  if (workflows.isError || steps.isError) {
    return (
      <S.Empty role="alert">
        <strong>Couldn’t load your workflows</strong>
        Check your connection and try again.
        <S.QuietButton
          onClick={() => {
            void workflows.refetch();
            void steps.refetch();
          }}
        >
          Try again
        </S.QuietButton>
      </S.Empty>
    );
  }

  const start = async (id: number, count: number) => {
    if (saving) return;
    setSaving(true);
    try {
      await onStart(id, count);
    } finally {
      setSaving(false);
    }
  };

  return (
    <C.Paper>
      <C.Question>{choices.length ? 'What kind of work is it?' : 'You have no workflows yet. Make one first, then choose it here.'}</C.Question>
      {choices.length > FEW && (
        <C.Find>
          <S.Field type="search" aria-label="Find a workflow" placeholder="Find a workflow" maxLength={100} value={find} onChange={(event) => setFind(event.target.value)} />
        </C.Find>
      )}
      {shown.map(({ id, name, isDefault, steps: own }) => {
        const open = id === openId;
        const count = own.length;
        return (
          <C.Option key={id} $open={open}>
            <C.OptionButton aria-expanded={open} disabled={saving} onClick={() => setOpenId(open ? null : id)}>
              <span>
                <b>{name}</b>
                <small>
                  {count > 0 && (
                    <C.Dots $on={open} aria-hidden="true">
                      {own.slice(0, MOST_DOTS).map((step) => (
                        <i key={step.id} />
                      ))}
                    </C.Dots>
                  )}
                  {count ? plural(count, 'step') : 'No steps yet'}
                  {isDefault && ', your default'}
                </small>
              </span>
              <S.Chevron $open={open}>
                <ChevronRightRoundedIcon />
              </S.Chevron>
            </C.OptionButton>
            {open && (
              <C.Inside>
                {count > 0 && (
                  <C.Steps>
                    {own.map((step, index) => (
                      <li key={step.id}>
                        <i>{index + 1}</i>
                        <span>{step.name || `Step ${index + 1}`}</span>
                        {step.expectedDurationMinutes ? <small>{formatAllowed(step.expectedDurationMinutes)}</small> : null}
                      </li>
                    ))}
                  </C.Steps>
                )}
                <C.Save>
                  <S.MainButton disabled={saving || !canMutate} onClick={() => void start(id, count)}>
                    {saving ? 'Adding' : count ? `Add ${count === 1 ? 'this step' : `these ${count} steps`}` : 'Use this workflow'}
                  </S.MainButton>
                  <p>{canMutate ? 'You can’t swap the workflow later, but you can add, move and skip steps.' : reason}</p>
                </C.Save>
              </C.Inside>
            )}
          </C.Option>
        );
      })}
      {wanted && !shown.length && <C.Question>Nothing found. Try another word.</C.Question>}
      {workflowId === undefined && (
        <>
          {choices.length > 0 && <C.Line />}
          <C.NewOne disabled={saving} onClick={() => navigate(NEW_WORKFLOW_PATH)}>
            <AddRoundedIcon />
            Make a new workflow
          </C.NewOne>
        </>
      )}
    </C.Paper>
  );
};
