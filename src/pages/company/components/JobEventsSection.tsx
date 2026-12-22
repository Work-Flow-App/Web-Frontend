import React, { useMemo, useState } from 'react';
import { CircularProgress } from '@mui/material';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { rem } from '../../../components/UI/Typography/utility';
import { queries } from '../../../services/queries';
import type { WorkflowResponse } from '../../../services/api';
import { toStepEventGroups, type StepEventGroup } from '../dashboardMappers';
import { useDashboardPreferences } from '../dashboardQueries';
import { JobStepDetailDrawer } from './JobStepDetailDrawer';
import * as S from './JobEventsSection.styles';
import { WorkflowStageBoard } from './WorkflowStageBoard';
import { useNavigate } from 'react-router-dom';

// ─── Helpers ──────────────────────────────────────────────────────────────────


// ─── Main Component ───────────────────────────────────────────────────────────

const NO_WORKFLOWS: WorkflowResponse[] = [];
const NO_GROUPS: StepEventGroup[] = [];

export const JobEventsSection: React.FC = () => {
  const navigate = useNavigate();
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<number | null>(null);
  const [activeStep, setActiveStep] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isPrimaryMode, setIsPrimaryMode] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [pendingPrimaryId, setPendingPrimaryId] = useState<number | null>(null);

  const { primaryWorkflowId: savedPrimaryWorkflowId, update: updatePreferences } = useDashboardPreferences();
  const workflowsQuery = useQuery(queries.workflows());
  const workflows = workflowsQuery.data ?? NO_WORKFLOWS;

  // The first workflow is primary until the user picks one, or if theirs has since been deleted
  const primaryWorkflowId = workflows.some((w) => w.id === savedPrimaryWorkflowId)
    ? savedPrimaryWorkflowId
    : (workflows[0]?.id ?? null);
  const activeWorkflowId = selectedWorkflowId ?? primaryWorkflowId;

  // Cached per workflow so switching back is instant
  const eventsQuery = useQuery({
    ...queries.workflowEvents(activeWorkflowId!),
    enabled: activeWorkflowId != null,
    placeholderData: keepPreviousData,
  });
  const events = eventsQuery.data;
  const groups = useMemo(() => (events ? toStepEventGroups(events) : NO_GROUPS), [events]);
  const loading = workflowsQuery.isLoading || eventsQuery.isLoading;

  const handleSelectStep = (stepName: string) => {
    setActiveStep(stepName);
    setDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setDrawerOpen(false);
    setActiveStep(null);
  };

  const handleSetPrimary = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (isPrimaryMode) {
      // Save mode — persist pending selection as primary
      if (pendingPrimaryId != null) {
        updatePreferences({ primaryWorkflowId: pendingPrimaryId });
      }
      setIsPrimaryMode(false);
      setPendingPrimaryId(null);
      // Keep open after save
    } else {
      // Enter primary-selection mode — highlight the current primary
      setPendingPrimaryId(primaryWorkflowId);
      setIsPrimaryMode(true);
    }
  };

  const selectedGroup = groups.find((g) => g.stepName === activeStep) ?? null;

  return (
    <S.SectionWrapper>
      {/* Header */}
      <S.SectionHeader>
        <S.HeaderRow>
          <S.SectionTitle>Workflow</S.SectionTitle>

          {workflows.length > 0 && (
            <S.WorkflowFormControl size="small">
              <S.WorkflowSelect
                value={activeWorkflowId ?? ''}
                open={dropdownOpen}
                onOpen={() => setDropdownOpen(true)}
                onClose={(e) => {
                  const target = e?.target as HTMLElement | undefined;
                  const clickedAction = target && (
                    target.closest('[class*="PrimaryMenuAction"]') || 
                    target.closest('[class*="PrimaryMenuDivider"]') ||
                    target.textContent === 'Choose your default workflow' ||
                    target.textContent === 'Save'
                  );
                  if (clickedAction) {
                    return;
                  }

                  if (isPrimaryMode) {
                    const clickedInsideMenu = target && (
                      target.closest('.MuiMenu-paper') || 
                      target.closest('.MuiMenu-list') ||
                      target.closest('li') ||
                      target.closest('ul')
                    );
                    if (clickedInsideMenu) {
                      return;
                    }
                  }
                  setDropdownOpen(false);
                  setIsPrimaryMode(false);
                  setPendingPrimaryId(null);
                }}
                onChange={(e) => {
                  if (isPrimaryMode) return;
                  const newId = Number(e.target.value);
                  if (isNaN(newId) || newId === 0) return;
                  setSelectedWorkflowId(newId);
                  setDropdownOpen(false);
                }}
                displayEmpty
                startAdornment={<S.WorkflowAdornment />}
              >
                {workflows.map((wf) => {
                  const isPrimary = wf.id === primaryWorkflowId;
                  const isHighlighted = isPrimaryMode && wf.id === pendingPrimaryId;
                  return (
                    <S.WorkflowMenuItem
                      key={wf.id}
                      value={wf.id}
                      isHighlighted={isHighlighted}
                      isPrimary={!isPrimaryMode && isPrimary}
                      isPrimaryMode={isPrimaryMode}
                      onMouseDown={(e) => {
                        if (isPrimaryMode) {
                          e.stopPropagation();
                          e.preventDefault();
                        }
                      }}
                      onClick={(e) => {
                        if (isPrimaryMode) {
                          e.stopPropagation();
                          e.preventDefault();
                          if (wf.id != null) {
                            setPendingPrimaryId(wf.id);
                          }
                        }
                      }}
                    >
                      <S.WorkflowMenuItemContent>
                        <S.WorkflowName>{wf.name ?? `Workflow #${wf.id}`}</S.WorkflowName>
                        {!isPrimaryMode && isPrimary && (
                          <S.PrimaryTag>default</S.PrimaryTag>
                        )}
                      </S.WorkflowMenuItemContent>
                    </S.WorkflowMenuItem>
                  );
                })}

                {/* Divider + Primary action */}
                <S.PrimaryMenuDivider />
                <S.PrimaryMenuAction
                  isSaveMode={isPrimaryMode}
                  value=""
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                  }}
                  onClick={handleSetPrimary}
                >
                  {isPrimaryMode ? 'Save' : 'Choose your default workflow'}
                </S.PrimaryMenuAction>
              </S.WorkflowSelect>
            </S.WorkflowFormControl>
          )}
        </S.HeaderRow>
      </S.SectionHeader>

      {/* Pipeline bar */}
      {loading ? (
        <S.LoadingBox>
          <CircularProgress size={rem(28)} />
        </S.LoadingBox>
      ) : (
        <WorkflowStageBoard
          groups={groups}
          loadFailed={workflowsQuery.isError || eventsQuery.isError}
          onSelectStep={handleSelectStep}
          onJobClick={(jobId) => navigate(`/company/jobs/${jobId}/details?tab=overview`)}
        />
      )}

      {selectedGroup && (
        <JobStepDetailDrawer
          open={drawerOpen}
          onClose={handleCloseDrawer}
          stepGroup={selectedGroup}
          allSteps={groups}
        />
      )}
    </S.SectionWrapper>
  );
};
