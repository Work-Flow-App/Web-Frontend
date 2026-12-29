import React, { useState } from 'react';
import { Menu, MenuItem } from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import type { JobResponse, JobUpdateRequest } from '../../../../services/api';
import { JOB_STATUS_OPTIONS } from '../../../../enums';
import { floowColors } from '../../../../theme/colors';
import * as S from './JobOverview.styles';

type JobStatus = NonNullable<JobUpdateRequest['status']>;

const DOT: Record<string, string> = {
  NEW: '#3B82F6',
  PENDING: '#E9A23B',
  IN_PROGRESS: '#7CC21A',
  COMPLETED: '#1B8049',
  CANCELLED: floowColors.grey[400],
};

export interface JobTab {
  id: string;
  label: string;
}

interface JobHeaderProps {
  job: JobResponse;
  templateName?: string;
  /** Tabs always on show; the rest wait under "More" */
  tabs: JobTab[];
  moreTabs: JobTab[];
  activeTab: string;
  savingStatus: boolean;
  onTab: (id: string) => void;
  onBack: () => void;
  onStatus: (status: JobStatus) => void;
}

export const JobHeader: React.FC<JobHeaderProps> = ({ job, templateName, tabs, moreTabs, activeTab, savingStatus, onTab, onBack, onStatus }) => {
  const [statusAnchor, setStatusAnchor] = useState<HTMLElement | null>(null);
  const [moreAnchor, setMoreAnchor] = useState<HTMLElement | null>(null);
  const status = JOB_STATUS_OPTIONS.find((option) => option.value === job.status);
  const openMore = moreTabs.find((tab) => tab.id === activeTab);

  const item = (key: string, label: string, selected: boolean, onClick: () => void) => (
    <MenuItem key={key} selected={selected} onClick={onClick} sx={{ minHeight: 48, minWidth: 210, gap: 1.5, fontSize: 15, fontWeight: selected ? 700 : 500 }}>
      <span style={{ flex: 1 }}>{label}</span>
      {selected && <CheckRoundedIcon fontSize="small" />}
    </MenuItem>
  );
  const paper = { paper: { sx: { borderRadius: '16px', mt: 0.75 } } };

  return (
    <>
      <S.Header>
        <S.BackButton onClick={onBack} aria-label="Back to jobs">
          <ArrowBackRoundedIcon />
        </S.BackButton>
        <S.HeaderText>
          <S.Title>Job {job.jobRef ?? job.id}</S.Title>
          {templateName && <S.Subtitle>{templateName}</S.Subtitle>}
        </S.HeaderText>
        <S.QuietButton
          disabled={savingStatus}
          aria-haspopup="menu"
          aria-expanded={Boolean(statusAnchor)}
          aria-label={`Job status: ${status?.label ?? 'not set'}`}
          onClick={(e) => setStatusAnchor(e.currentTarget)}
        >
          <S.StatusDot $color={DOT[job.status ?? ''] ?? floowColors.grey[400]} />
          {status?.label ?? 'Set status'}
          <ExpandMoreRoundedIcon />
        </S.QuietButton>
        <Menu anchorEl={statusAnchor} open={Boolean(statusAnchor)} onClose={() => setStatusAnchor(null)} slotProps={paper}>
          {JOB_STATUS_OPTIONS.map((option) =>
            item(option.value, option.label, option.value === job.status, () => {
              setStatusAnchor(null);
              if (option.value !== job.status) onStatus(option.value);
            })
          )}
        </Menu>
      </S.Header>

      <S.Tabs aria-label="Job sections">
        {tabs.map((tab) => (
          <S.Tab key={tab.id} $on={tab.id === activeTab} aria-current={tab.id === activeTab ? 'page' : undefined} onClick={() => onTab(tab.id)}>
            {tab.label}
          </S.Tab>
        ))}
        <S.TabSpace />
        <S.Tab
          $on={Boolean(openMore)}
          aria-current={openMore ? 'page' : undefined}
          aria-haspopup="menu"
          aria-expanded={Boolean(moreAnchor)}
          onClick={(e) => setMoreAnchor(e.currentTarget)}
        >
          {openMore?.label ?? 'More'}
          <ExpandMoreRoundedIcon />
        </S.Tab>
        <Menu anchorEl={moreAnchor} open={Boolean(moreAnchor)} onClose={() => setMoreAnchor(null)} slotProps={paper}>
          {moreTabs.map((tab) =>
            item(tab.id, tab.label, tab.id === activeTab, () => {
              setMoreAnchor(null);
              onTab(tab.id);
            })
          )}
        </Menu>
      </S.Tabs>
    </>
  );
};
