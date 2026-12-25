import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Tab } from '@mui/material';
import PersonAddAltRoundedIcon from '@mui/icons-material/PersonAddAltRounded';
import { queries } from '../../../../../services/queries';
import { useCurrency } from '../../../../../contexts/CurrencyContext';
import type { JobResponse } from '../../../../../services/api';
import { Table } from '../../../../../components/UI/Table';
import type { ITableColumn } from '../../../../../components/UI/Table/ITable';
import { Button } from '../../../../../components/UI/Button';
import { DashCard, DashCardHeader } from './DashCard';
import * as S from './JobsTableWidget.styles';

type StatusTab = 'NEW' | 'IN_PROGRESS' | 'COMPLETED';

const TABS: { value: StatusTab; label: string; color: string }[] = [
  { value: 'NEW', label: 'New', color: '#F59E0B' },
  { value: 'IN_PROGRESS', label: 'In progress', color: '#2563EB' },
  { value: 'COMPLETED', label: 'Completed', color: '#16A34A' },
];

const ROWS = 5;

interface JobsTableWidgetProps {
  counts: Partial<Record<StatusTab | 'ARCHIVED', number>>;
  onJobClick: (jobId: number) => void;
  onViewAll: () => void;
  onViewArchived: () => void;
}

interface JobRow {
  id: number;
  job: JobResponse;
}

const formatDate = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  const today = new Date();
  const days = Math.floor((today.setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

/**
 * Replaces the four job-status metric cards: one table with a tab per status,
 * so the counts and the jobs behind them sit in one place. Uses the shared Table,
 * which also gives the phone card layout.
 */
export const JobsTableWidget: React.FC<JobsTableWidgetProps> = ({ counts, onJobClick, onViewAll, onViewArchived }) => {
  const [tab, setTab] = useState<StatusTab>('NEW');
  const { formatCurrency } = useCurrency();
  const jobsQuery = useQuery(queries.jobsByStatus(tab, ROWS));
  const active = TABS.find((t) => t.value === tab)!;

  const rows = useMemo<JobRow[]>(
    () => (jobsQuery.data ?? []).filter((job) => job.id != null).map((job) => ({ id: job.id!, job })),
    [jobsQuery.data]
  );

  const columns = useMemo<ITableColumn<JobRow>[]>(
    () => [
      {
        id: 'job',
        label: 'Job',
        render: ({ job }) => (
          <>
            <S.JobTitle>{job.templateName || 'Job'}</S.JobTitle>
            <S.JobMeta>
              #{job.jobRef ?? job.id}
              {job.address?.city ? `, ${job.address.city}` : ''}
            </S.JobMeta>
          </>
        ),
      },
      { id: 'customer', label: 'Customer', render: ({ job }) => job.customerName || job.clientName || '—' },
      {
        id: 'worker',
        label: 'Worker',
        render: ({ job }) => {
          const workers = job.assignedWorkerIds?.length ?? 0;
          return workers > 0 ? (
            `${workers} worker${workers === 1 ? '' : 's'}`
          ) : (
            <S.Unassigned>
              <PersonAddAltRoundedIcon />
              Not assigned
            </S.Unassigned>
          );
        },
      },
      { id: 'created', label: 'Created', render: ({ job }) => formatDate(job.createdAt) },
      {
        id: 'status',
        label: 'Status',
        render: () => (
          <S.Status>
            <S.StatusDot $color={active.color} />
            {active.label}
          </S.Status>
        ),
      },
      {
        id: 'value',
        label: 'Value',
        align: 'right',
        render: ({ job }) => (
          <S.Money>{job.estimateTotalNet != null ? formatCurrency(job.estimateTotalNet) : '—'}</S.Money>
        ),
      },
    ],
    [active, formatCurrency]
  );

  return (
    <DashCard aria-labelledby="jobs-table-title">
      <DashCardHeader id="jobs-table-title" title="Jobs" linkLabel="Open all jobs" onLinkClick={onViewAll} />
      <S.TabBar>
        <S.StatusTabs value={tab} onChange={(_, v: StatusTab) => setTab(v)} variant="scrollable" scrollButtons={false}>
          {TABS.map((t) => (
            <Tab
              key={t.value}
              value={t.value}
              label={
                <S.TabLabel>
                  {t.label}
                  <S.TabCount>{counts[t.value] ?? '–'}</S.TabCount>
                </S.TabLabel>
              }
            />
          ))}
        </S.StatusTabs>
        <Button size="small" variant="text" color="tertiary" onClick={onViewArchived}>
          Archived {counts.ARCHIVED ?? '–'}
        </Button>
      </S.TabBar>

      <S.TableArea>
        <Table<JobRow>
          columns={columns}
          data={rows}
          loading={jobsQuery.isLoading}
          emptyMessage={
            jobsQuery.isError ? "Jobs couldn't load. Refresh the page to try again." : `No ${active.label.toLowerCase()} jobs right now.`
          }
          onRowClick={(row) => onJobClick(row.id)}
          rowsPerPage={ROWS}
          showPagination={false}
          view={false}
          cardsBelow={640}
        />
      </S.TableArea>
    </DashCard>
  );
};
