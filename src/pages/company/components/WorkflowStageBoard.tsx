import React from 'react';
import { Box, ButtonBase, Typography } from '@mui/material';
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
  const total = groups.reduce((n, g) => n + g.count, 0);
  const last = groups[groups.length - 1];
  const finished = last?.count ?? 0;
  const stuck = groups.reduce((n, g) => n + g.jobs.filter((j) => j.currentStepSlaBreached).length, 0);

  if (groups.length === 0 && loadFailed) {
    return (
      <Typography role="alert" sx={{ color: 'error.main', py: 3 }}>
        Couldn't load this workflow. Refresh the page to try again.
      </Typography>
    );
  }

  if (groups.length === 0) {
    return (
      <Typography sx={{ color: 'text.secondary', py: 3 }}>
        This workflow has no stages yet. Add stages to it on the Workflows page.
      </Typography>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: 1.5, mb: 1.25 }}>
        <Typography sx={{ fontWeight: 700, fontSize: 15 }}>
          {total} job{total === 1 ? '' : 's'} in this workflow
          <Box component="span" sx={{ color: 'text.secondary', fontWeight: 500 }}>
            , {finished} at the last stage
          </Box>
        </Typography>
        {stuck > 0 && (
          <Typography sx={{ color: 'error.main', fontWeight: 700, fontSize: 14 }}>
            {stuck} past their time limit
          </Typography>
        )}
      </Box>

      {/* Bar split by stage */}
      <Box sx={{ display: 'flex', gap: '3px', height: 8, borderRadius: 4, overflow: 'hidden', mb: 2, bgcolor: 'action.hover' }} aria-hidden>
        {total > 0 &&
          groups.map((g) =>
            g.count > 0 ? <Box key={g.stepName} sx={{ flex: g.count, bgcolor: g.color }} title={`${g.stepName}: ${g.count}`} /> : null
          )}
      </Box>

      {/* Stage columns */}
      <Box
        sx={{
          display: 'grid',
          gridAutoFlow: { xs: 'row', md: 'column' },
          gridAutoColumns: { md: 'minmax(200px, 1fr)' },
          gap: 1.5,
          overflowX: { md: 'auto' },
          pb: 0.5,
        }}
      >
        {groups.map((g) => {
          const empty = g.count === 0;
          const shown: WorkflowEventJobResponse[] = g.jobs.slice(0, JOBS_PER_COLUMN);
          const more = g.count - shown.length;
          return (
            <Box
              key={g.stepName}
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '14px',
                p: 1.5,
                bgcolor: empty ? 'action.hover' : 'background.paper',
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
                minWidth: 0,
              }}
            >
              <ButtonBase
                onClick={() => onSelectStep(g.stepName)}
                sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'space-between', borderRadius: '8px', p: 0.5, textAlign: 'left' }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: empty ? 'text.disabled' : g.color, flexShrink: 0 }} />
                  <Typography noWrap sx={{ fontWeight: 700, fontSize: 14, '&::first-letter': { textTransform: 'uppercase' } }}>
                    {g.stepName}
                  </Typography>
                </Box>
                <Typography sx={{ fontWeight: 800, fontSize: 18, color: empty ? 'text.disabled' : 'text.primary' }}>{g.count}</Typography>
              </ButtonBase>

              {empty && <Typography sx={{ color: 'text.secondary', fontSize: 13, px: 0.5 }}>No jobs here</Typography>}

              {shown.map((j) => (
                <ButtonBase
                  key={j.jobId}
                  onClick={() => j.jobId && onJobClick(j.jobId)}
                  sx={{
                    display: 'block',
                    textAlign: 'left',
                    width: '100%',
                    border: '1px solid',
                    borderColor: j.currentStepSlaBreached ? 'error.light' : 'divider',
                    borderRadius: '10px',
                    px: 1.25,
                    py: 1,
                    transition: 'background-color 0.15s, transform 0.15s',
                    '&:hover': { bgcolor: 'action.hover', transform: 'translateY(-1px)' },
                  }}
                >
                  <Typography noWrap sx={{ fontWeight: 700, fontSize: 13.5 }}>
                    {j.jobTitle || 'Job'} #{j.jobRef ?? j.jobId}
                  </Typography>
                  <Typography noWrap sx={{ fontSize: 12.5, color: j.currentStepSlaBreached ? 'error.main' : 'text.secondary' }}>
                    {[j.customerName || j.clientName, j.currentStepStartedAt ? `here ${since(j.currentStepStartedAt)}` : '']
                      .filter(Boolean)
                      .join(', ') || 'No customer'}
                  </Typography>
                </ButtonBase>
              ))}

              {more > 0 && (
                <ButtonBase
                  onClick={() => onSelectStep(g.stepName)}
                  sx={{ justifyContent: 'flex-start', gap: 0.5, color: 'text.secondary', fontWeight: 700, fontSize: 13, p: 0.5, borderRadius: '8px' }}
                >
                  {more} more <ChevronRightRoundedIcon sx={{ fontSize: 16 }} />
                </ButtonBase>
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};
