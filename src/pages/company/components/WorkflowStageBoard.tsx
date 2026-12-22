import React from 'react';
import { useTheme } from '@mui/material/styles';
import * as S from './WorkflowStageBoard.styles';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import type { StepEventGroup } from '../dashboardMappers';
import type { WorkflowEventJobResponse } from '../../../services/api';

const JOBS_PER_COLUMN = 3;

const since = (iso?: string) => {
  if (!iso) return '';
  const mins = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  if (h < 24) return `${h} hr`;
  const d = Math.floor(h / 24);
  return `${d} day${d === 1 ? '' : 's'}`;
};

interface Props {
  groups: StepEventGroup[];
  onSelectStep: (stepName: string) => void;
  onJobClick: (jobId: number) => void;
  /** The workflow or its jobs failed to load, so an empty board does not mean "no stages". */
  loadFailed?: boolean;
}

/**
 * One board for a workflow: a summary line, a bar split by stage, and a column per
 * stage with its count and first few jobs. Replaces the separate stat card, chip
 * row, events list and summary panel, which repeated the same numbers.
 */
export const WorkflowStageBoard: React.FC<Props> = ({ groups, onSelectStep, onJobClick, loadFailed }) => {
  const theme = useTheme();
  const total = groups.reduce((n, g) => n + g.count, 0);
  const last = groups[groups.length - 1];
  const finished = last?.count ?? 0;
  const stuck = groups.reduce((n, g) => n + g.jobs.filter((j) => j.currentStepSlaBreached).length, 0);

  if (groups.length === 0 && loadFailed) {
    return (
      <S.Message role="alert" $error>
        Couldn't load this workflow. Refresh the page to try again.
      </S.Message>
    );
  }

  if (groups.length === 0) {
    return <S.Message>This workflow has no stages yet. Add stages to it on the Workflows page.</S.Message>;
  }

  return (
    <div>
      <S.Summary>
        <S.SummaryText>
          {total} job{total === 1 ? '' : 's'} in this workflow
          <S.SummaryMuted>, {finished} at the last stage</S.SummaryMuted>
        </S.SummaryText>
        {stuck > 0 && <S.Late>{stuck} past their time limit</S.Late>}
      </S.Summary>

      {/* Bar split by stage */}
      <S.Bar aria-hidden>
        {total > 0 &&
          groups.map((g) =>
            g.count > 0 ? <S.BarPart key={g.stepName} $grow={g.count} $color={g.color} title={`${g.stepName}: ${g.count}`} /> : null
          )}
      </S.Bar>

      {/* Stage columns */}
      <S.Columns>
        {groups.map((g) => {
          const empty = g.count === 0;
          const shown: WorkflowEventJobResponse[] = g.jobs.slice(0, JOBS_PER_COLUMN);
          const more = g.count - shown.length;
          return (
            <S.Column key={g.stepName} $empty={empty}>
              <S.ColumnHead onClick={() => onSelectStep(g.stepName)}>
                <S.ColumnName>
                  <S.Dot $color={empty ? theme.palette.text.disabled : g.color} />
                  <S.StageName>{g.stepName}</S.StageName>
                </S.ColumnName>
                <S.Count $empty={empty}>{g.count}</S.Count>
              </S.ColumnHead>

              {empty && <S.NoJobs>No jobs here</S.NoJobs>}

              {shown.map((j) => (
                <S.JobCard key={j.jobId} $late={j.currentStepSlaBreached} onClick={() => j.jobId && onJobClick(j.jobId)}>
                  <S.JobTitle>
                    {j.jobTitle || 'Job'} #{j.jobRef ?? j.jobId}
                  </S.JobTitle>
                  <S.JobMeta $late={j.currentStepSlaBreached}>
                    {[j.customerName || j.clientName, j.currentStepStartedAt ? `here ${since(j.currentStepStartedAt)}` : '']
                      .filter(Boolean)
                      .join(', ') || 'No customer'}
                  </S.JobMeta>
                </S.JobCard>
              ))}

              {more > 0 && (
                <S.More onClick={() => onSelectStep(g.stepName)}>
                  {more} more <ChevronRightRoundedIcon />
                </S.More>
              )}
            </S.Column>
          );
        })}
      </S.Columns>
    </div>
  );
};
