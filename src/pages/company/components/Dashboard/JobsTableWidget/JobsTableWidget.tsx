import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Button,
  Skeleton,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  Typography,
} from '@mui/material';
import PersonAddAltRoundedIcon from '@mui/icons-material/PersonAddAltRounded';
import { queries } from '../../../../../services/queries';
import { useCurrency } from '../../../../../contexts/CurrencyContext';
import type { JobResponse } from '../../../../../services/api';
import { DashCard, DashCardHeader } from './DashCard';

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
 * so the counts and the jobs behind them sit in one place.
 */
export const JobsTableWidget: React.FC<JobsTableWidgetProps> = ({ counts, onJobClick, onViewAll, onViewArchived }) => {
  const [tab, setTab] = useState<StatusTab>('NEW');
  const { formatCurrency } = useCurrency();
  const jobsQuery = useQuery(queries.jobsByStatus(tab, ROWS));
  const jobs: JobResponse[] = jobsQuery.data ?? [];
  const active = TABS.find((t) => t.value === tab)!;

  return (
    <DashCard aria-labelledby="jobs-table-title">
      <DashCardHeader id="jobs-table-title" title="Jobs" linkLabel="Open all jobs" onLinkClick={onViewAll} />
      <Box sx={{ display: 'flex', alignItems: 'center', px: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Tabs
          value={tab}
          onChange={(_, v: StatusTab) => setTab(v)}
          variant="scrollable"
          scrollButtons={false}
          sx={{ flex: 1, minWidth: 0, minHeight: 44, '& .MuiTab-root': { minHeight: 44, textTransform: 'none', fontWeight: 600, fontSize: 14 } }}
        >
          {TABS.map((t) => (
            <Tab
              key={t.value}
              value={t.value}
              label={
                <Box component="span" sx={{ display: 'flex', gap: 0.75 }}>
                  {t.label}
                  <Box component="span" sx={{ color: 'text.disabled' }}>{counts[t.value] ?? 0}</Box>
                </Box>
              }
            />
          ))}
        </Tabs>
        <Button size="small" variant="text" onClick={onViewArchived} sx={{ ml: 1, flexShrink: 0, whiteSpace: 'nowrap', color: 'text.secondary', fontWeight: 600 }}>
          Archived {counts.ARCHIVED ?? 0}
        </Button>
      </Box>

      <Box sx={{ overflowX: 'auto', display: { xs: 'none', sm: 'block' } }}>
        <Table size="small" sx={{ '& td, & th': { borderColor: 'divider', px: 2.5, py: 1.5, fontSize: 14 } }}>
          <TableHead>
            <TableRow>
              <TableCell sx={{ color: 'text.secondary', fontWeight: 600, bgcolor: 'transparent' }}>Job</TableCell>
              <TableCell sx={{ color: 'text.secondary', fontWeight: 600, bgcolor: 'transparent', display: { xs: 'none', md: 'table-cell' } }}>Customer</TableCell>
              <TableCell sx={{ color: 'text.secondary', fontWeight: 600, bgcolor: 'transparent' }}>Worker</TableCell>
              <TableCell sx={{ color: 'text.secondary', fontWeight: 600, bgcolor: 'transparent', display: { xs: 'none', md: 'table-cell' } }}>Created</TableCell>
              <TableCell sx={{ color: 'text.secondary', fontWeight: 600, bgcolor: 'transparent' }}>Status</TableCell>
              <TableCell align="right" sx={{ color: 'text.secondary', fontWeight: 600, bgcolor: 'transparent' }}>Value</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {jobsQuery.isLoading &&
              Array.from({ length: 3 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={6}><Skeleton /></TableCell>
                </TableRow>
              ))}

            {!jobsQuery.isLoading && jobs.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>
                  {jobsQuery.isError ? "Jobs couldn't load. Refresh the page to try again." : `No ${active.label.toLowerCase()} jobs right now.`}
                </TableCell>
              </TableRow>
            )}

            {jobs.map((job) => {
              const workers = job.assignedWorkerIds?.length ?? 0;
              const value = job.estimateTotalNet;
              return (
                <TableRow
                  key={job.id}
                  hover
                  onClick={() => job.id && onJobClick(job.id)}
                  sx={{ cursor: 'pointer', '&:last-child td': { borderBottom: 0 } }}
                >
                  <TableCell>
                    <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{job.templateName || 'Job'}</Typography>
                    <Typography sx={{ color: 'text.secondary', fontSize: 13 }}>
                      #{job.jobRef ?? job.id}
                      {job.address?.city ? `, ${job.address.city}` : ''}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>{job.customerName || job.clientName || '—'}</TableCell>
                  <TableCell>
                    {workers > 0 ? (
                      `${workers} worker${workers === 1 ? '' : 's'}`
                    ) : (
                      <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, color: 'warning.dark', fontWeight: 600 }}>
                        <PersonAddAltRoundedIcon sx={{ fontSize: 16 }} />
                        Not assigned
                      </Box>
                    )}
                  </TableCell>
                  <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>{formatDate(job.createdAt)}</TableCell>
                  <TableCell>
                    <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
                      <Box component="span" sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: active.color }} />
                      {active.label}
                    </Box>
                  </TableCell>
                  <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums', fontWeight: 600 }}>
                    {value != null ? formatCurrency(value) : '—'}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Box>

      {/* Phone: one card per job instead of a wide table */}
      <Box sx={{ display: { xs: 'block', sm: 'none' } }}>
        {jobsQuery.isLoading && (
          <Box sx={{ p: 2 }}><Skeleton /><Skeleton /><Skeleton /></Box>
        )}
        {!jobsQuery.isLoading && jobs.length === 0 && (
          <Box sx={{ py: 4, px: 2, textAlign: 'center', color: 'text.secondary', fontSize: 14 }}>
            {jobsQuery.isError ? "Jobs couldn't load. Refresh the page to try again." : `No ${active.label.toLowerCase()} jobs right now.`}
          </Box>
        )}
        {jobs.map((job) => {
          const workers = job.assignedWorkerIds?.length ?? 0;
          const value = job.estimateTotalNet;
          const who = job.customerName || job.clientName;
          return (
            <Box
              key={job.id}
              role="button"
              tabIndex={0}
              onClick={() => job.id && onJobClick(job.id)}
              onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && job.id) { e.preventDefault(); onJobClick(job.id); } }}
              sx={{
                px: 2,
                py: 1.5,
                cursor: 'pointer',
                borderBottom: '1px solid',
                borderColor: 'divider',
                '&:last-of-type': { borderBottom: 0 },
                '&:active': { bgcolor: 'action.hover' },
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1.5, alignItems: 'baseline' }}>
                <Typography sx={{ fontWeight: 700, fontSize: 14, minWidth: 0 }} noWrap>{job.templateName || 'Job'}</Typography>
                <Typography sx={{ fontWeight: 700, fontSize: 14, fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
                  {value != null ? formatCurrency(value) : '—'}
                </Typography>
              </Box>
              <Typography sx={{ color: 'text.secondary', fontSize: 13 }} noWrap>
                #{job.jobRef ?? job.id}
                {who ? ` · ${who}` : ''}
                {job.createdAt ? ` · ${formatDate(job.createdAt)}` : ''}
              </Typography>
              <Box sx={{ mt: 0.5, display: 'flex', alignItems: 'center', gap: 2, fontSize: 13 }}>
                {workers > 0 ? (
                  <Box component="span" sx={{ color: 'text.secondary' }}>{`${workers} worker${workers === 1 ? '' : 's'}`}</Box>
                ) : (
                  <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, color: 'warning.dark', fontWeight: 600 }}>
                    <PersonAddAltRoundedIcon sx={{ fontSize: 15 }} />
                    Not assigned
                  </Box>
                )}
                <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, color: 'text.secondary' }}>
                  <Box component="span" sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: active.color }} />
                  {active.label}
                </Box>
              </Box>
            </Box>
          );
        })}
      </Box>
    </DashCard>
  );
};
