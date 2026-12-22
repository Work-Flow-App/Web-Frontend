import React, { useEffect, useState } from 'react';
import { Drawer, Box, ButtonBase, IconButton, Typography, alpha, keyframes } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { useNavigate } from 'react-router-dom';
import type { AddressResponse, WorkflowEventJobResponse } from '../../../services/api';
import { rem } from '../../../components/UI/Typography/utility';
import { floowColors } from '../../../theme/colors';
import type { StepEventGroup } from '../dashboardMappers';
import { getInitials } from '../../../utils/getInitials';

interface JobStepDetailDrawerProps {
  open: boolean;
  onClose: () => void;
  stepGroup: StepEventGroup;
  /** Every step of the workfloow, so the panel can draw the track. */
  allSteps?: StepEventGroup[];
}

const STATUS_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  STARTED:     { bg: floowColors.info.light,    text: floowColors.info.dark,    border: floowColors.info.main },
  ONGOING:     { bg: floowColors.info.light,    text: floowColors.info.dark,    border: floowColors.info.main },
  INITIATED:   { bg: floowColors.warning.light, text: floowColors.warning.dark, border: floowColors.warning.main },
  PENDING:     { bg: floowColors.warning.light, text: floowColors.warning.dark, border: floowColors.warning.main },
  NOT_STARTED: { bg: floowColors.grey[100],     text: floowColors.grey[500],    border: floowColors.grey[300] },
  COMPLETED:   { bg: floowColors.success.light, text: floowColors.green.main,   border: floowColors.success.main },
  SKIPPED:     { bg: floowColors.error.bgLight, text: floowColors.error.main,   border: floowColors.error.main },
};

const STATUS_LABELS: Record<string, string> = {
  STARTED:     'In Progress',
  ONGOING:     'Ongoing',
  INITIATED:   'Ready',
  PENDING:     'Pending',
  NOT_STARTED: 'Waiting',
  COMPLETED:   'Done',
  SKIPPED:     'Skipped',
};

function getJobTitle(job: WorkflowEventJobResponse): string {
  return job.jobTitle || `Job #${job.jobRef ?? job.jobId}`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function daysSince(dateStr: string): number {
  const ms = Date.now() - new Date(dateStr).getTime();
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

/** When the job reached this stage; falls back to when it was created if the server doesn't say. */
function waitingSince(job: { currentStepStartedAt?: string; createdAt?: string }): string | undefined {
  return job.currentStepStartedAt || job.createdAt;
}

function formatAddress(a?: AddressResponse): string | null {
  if (!a) return null;
  const parts = [a.street, a.city, a.state, a.postalCode, a.country].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : null;
}

const slideFromRight = keyframes`from { opacity: 0; transform: translateX(18px); } to { opacity: 1; transform: none; }`;
const slideFromLeft = keyframes`from { opacity: 0; transform: translateX(-18px); } to { opacity: 1; transform: none; }`;
const popIn = keyframes`0% { transform: scale(.8); } 60% { transform: scale(1.14); } 100% { transform: scale(1); }`;

const INK = floowColors.brand.ink;
const LIME = floowColors.brand.lime;
const OVERDUE_DAYS = 30;


export const JobStepDetailDrawer: React.FC<JobStepDetailDrawerProps> = ({
  open,
  onClose,
  stepGroup: openedGroup,
  allSteps,
}) => {
  const navigate = useNavigate();
  const [selectedIndex, setSelectedIndex] = useState(0);
  // The stage being looked at. Starts on the one that was opened; the person can click another in the track.
  const [viewOrder, setViewOrder] = useState<number | null>(null);

  const steps = (allSteps && allSteps.length > 0 ? allSteps : [openedGroup])
    .slice()
    .sort((a, b) => a.orderIndex - b.orderIndex);
  const stepGroup = steps.find((s) => s.orderIndex === viewOrder) ?? openedGroup;

  // Which way we moved, so the jobs below slide in from the right (forward) or the left (back).
  const currentPosNow = steps.findIndex((x) => x.orderIndex === stepGroup.orderIndex);
  const [motion, setMotion] = useState({ pos: currentPosNow, direction: 'forward' as 'forward' | 'back' });
  if (motion.pos !== currentPosNow) {
    setMotion({ pos: currentPosNow, direction: currentPosNow > motion.pos ? 'forward' : 'back' });
  }
  const direction = motion.direction;

  // Go back to the opened stage whenever a different one is opened from the board.
  useEffect(() => {
    setViewOrder(null);
  }, [openedGroup.stepName, openedGroup.orderIndex]);

  // Start on the first job each time a different step is shown.
  useEffect(() => {
    setSelectedIndex(0);
  }, [stepGroup.stepName, stepGroup.orderIndex]);

  const activeCount = stepGroup.jobs.filter(
    (job) => job.currentStepStatus === 'STARTED' || job.currentStepStatus === 'ONGOING'
  ).length;
  const waitingCount = stepGroup.count - activeCount;
  const longestWait = stepGroup.jobs.reduce((m, j) => Math.max(m, waitingSince(j) ? daysSince(waitingSince(j)!) : 0), 0);

  const handleGoToJob = (jobId: number) => {
    navigate(`/company/jobs/${jobId}/details`);
    onClose();
  };

  const selected = stepGroup.jobs[Math.min(selectedIndex, Math.max(0, stepGroup.jobs.length - 1))];

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            width: { xs: '100vw', sm: 560 },
            display: 'flex',
            flexDirection: 'column',
            bgcolor: 'background.paper',
            backgroundImage: 'none',
          },
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: rem(12),
          px: rem(22),
          py: rem(18),
          borderBottom: '1px solid',
          borderColor: 'divider',
          flexShrink: 0,
        }}
      >
        <Box
          sx={{
            width: rem(44),
            height: rem(44),
            borderRadius: rem(14),
            bgcolor: INK,
            color: LIME,
            display: 'grid',
            placeItems: 'center',
            flexShrink: 0,
          }}
        >
          <WorkOutlineIcon sx={{ fontSize: rem(22) }} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 700, fontSize: rem(18), lineHeight: 1.25 }} noWrap>
            {stepGroup.stepName}
          </Typography>
          <Typography sx={{ fontSize: rem(13), color: 'text.secondary', mt: rem(2) }}>
            Stage {stepGroup.orderIndex + 1} of {steps.length} · {stepGroup.count} job
            {stepGroup.count !== 1 ? 's' : ''} here right now
          </Typography>
        </Box>
        <IconButton
          onClick={onClose}
          aria-label="Close"
          sx={{
            ml: 'auto',
            width: rem(40),
            height: rem(40),
            borderRadius: rem(12),
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <CloseIcon sx={{ fontSize: rem(18) }} />
        </IconButton>
      </Box>

      {/* Scrollable body */}
      <Box sx={{ flex: 1, overflowY: 'auto' }}>
        {/* Plain summary of this stage */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: { xs: rem(8), sm: rem(10) },
            px: { xs: rem(14), sm: rem(22) },
            pt: rem(18),
          }}
        >
          {[
            { value: waitingCount, label: 'Waiting to start', hint: 'Nobody has started yet' },
            { value: activeCount, label: 'Being worked on', hint: 'Someone is on it now' },
            {
              value: longestWait,
              label: 'Days, longest wait',
              hint: longestWait > OVERDUE_DAYS ? 'Over a month: worth a look' : 'Nothing is overdue',
              warn: longestWait > OVERDUE_DAYS,
            },
          ].map((tile) => (
            <Box
              key={tile.label}
              sx={(t) => ({
                p: { xs: rem(10), sm: rem(12) },
                borderRadius: rem(14),
                bgcolor: t.palette.mode === 'dark' ? alpha('#fff', 0.04) : '#F6F6F3',
              })}
            >
              <Typography
                sx={(t) => ({
                  fontSize: rem(26),
                  fontWeight: 800,
                  letterSpacing: '-0.5px',
                  lineHeight: 1.1,
                  color: tile.warn ? (t.palette.mode === 'dark' ? '#F6C77D' : '#B45309') : 'text.primary',
                })}
              >
                {tile.value}
              </Typography>
              <Typography sx={{ fontSize: { xs: rem(12), sm: rem(13) }, fontWeight: 600, mt: rem(4), lineHeight: 1.3 }}>
                {tile.label}
              </Typography>
              <Typography
                sx={{ display: { xs: 'none', sm: 'block' }, fontSize: rem(12), color: 'text.secondary', mt: rem(2) }}
              >
                {tile.hint}
              </Typography>
            </Box>
          ))}
        </Box>

        <Box sx={{ px: { xs: rem(14), sm: rem(22) }, py: rem(20), display: 'flex', flexDirection: 'column', gap: rem(16) }}>
          {/* Stage track */}
          <Typography sx={{ fontSize: rem(13), fontWeight: 700, mb: rem(-6) }}>
            Every job moves through these stages, left to right
          </Typography>
          <Box sx={{ overflowX: 'auto', mx: rem(-4), px: rem(4), pb: rem(2) }}>
          <Box
            aria-label="Workfloow stages. Select one to see its jobs."
            sx={{
              position: 'relative',
              display: 'flex',
              alignItems: 'stretch',
              pt: rem(2),
              // Each stage keeps enough room for its name, so long workflows scroll instead of
              // breaking words in half
              minWidth: rem(steps.length * 88),
            }}
          >
            {/* Highlight that glides to the selected stage */}
            <Box
              aria-hidden
              sx={{
                position: 'absolute',
                top: rem(2),
                bottom: 0,
                left: 0,
                width: `${100 / steps.length}%`,
                transform: `translateX(${currentPosNow * 100}%)`,
                transition: 'transform .38s cubic-bezier(.3,.9,.3,1)',
                borderRadius: rem(14),
                border: `1px solid ${alpha(LIME, 0.9)}`,
                bgcolor: alpha(LIME, 0.14),
                '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
              }}
            />
            {steps.map((step, i) => {
              const current = step.orderIndex === stepGroup.orderIndex;
              const currentPos = steps.findIndex((x) => x.orderIndex === stepGroup.orderIndex);
              const reached = i <= currentPos;
              const name = step.stepName ? step.stepName.charAt(0).toUpperCase() + step.stepName.slice(1) : '';
              return (
                <Box
                  key={`${step.orderIndex}-${step.stepName}`}
                  component="button"
                  type="button"
                  onClick={() => setViewOrder(step.orderIndex)}
                  aria-current={current ? 'step' : undefined}
                  sx={(t) => ({
                    appearance: 'none',
                    border: '1px solid',
                    borderColor: 'transparent',
                    bgcolor: 'transparent',
                    font: 'inherit',
                    color: 'inherit',
                    cursor: 'pointer',
                    borderRadius: rem(14),
                    flex: 1,
                    minWidth: 0,
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: rem(8),
                    textAlign: 'center',
                    px: { xs: rem(2), sm: rem(4) },
                    pt: rem(10),
                    pb: rem(10),
                    transition: 'background-color .15s ease',
                    '&:hover': { bgcolor: current ? 'transparent' : t.palette.action.hover },
                    '&:focus-visible': { outline: `2px solid ${INK}`, outlineOffset: 2 },
                  })}
                >
                  {/* Line to the previous stage: fills in dark as we reach it */}
                  {i > 0 && (
                    <Box
                      aria-hidden
                      sx={(t) => ({
                        position: 'absolute',
                        top: rem(26),
                        right: '50%',
                        width: 'calc(100% - 20px)',
                        height: 3,
                        borderRadius: 2,
                        mr: rem(18),
                        bgcolor: t.palette.divider,
                        overflow: 'hidden',
                        zIndex: 0,
                      })}
                    >
                      <Box
                        sx={(t) => ({
                          height: '100%',
                          bgcolor: t.palette.mode === 'dark' ? LIME : INK,
                          transformOrigin: 'left center',
                          transform: reached ? 'scaleX(1)' : 'scaleX(0)',
                          transition: 'transform .35s ease',
                          '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
                        })}
                      />
                    </Box>
                  )}
                  <Box
                    sx={(t) => ({
                      position: 'relative',
                      zIndex: 1,
                      width: rem(32),
                      height: rem(32),
                      borderRadius: '50%',
                      display: 'grid',
                      placeItems: 'center',
                      fontWeight: 700,
                      fontSize: rem(14),
                      border: '2px solid',
                      borderColor: reached ? (t.palette.mode === 'dark' ? LIME : INK) : t.palette.divider,
                      bgcolor: current ? INK : reached ? t.palette.background.paper : t.palette.action.hover,
                      color: current ? LIME : reached ? t.palette.text.primary : t.palette.text.disabled,
                      boxShadow: current ? `0 0 0 5px ${alpha(LIME, 0.35)}` : 'none',
                      transition: 'background-color .25s ease, color .25s ease, border-color .25s ease, box-shadow .25s ease',
                      animation: current ? `${popIn} .4s ease` : 'none',
                      '@media (prefers-reduced-motion: reduce)': { transition: 'none', animation: 'none' },
                    })}
                  >
                    {i + 1}
                  </Box>
                  <Typography
                    sx={{
                      fontSize: { xs: rem(12), sm: rem(13) },
                      lineHeight: 1.3,
                      minHeight: rem(34),
                      fontWeight: current ? 700 : 600,
                      color: current || step.count > 0 ? 'text.primary' : 'text.secondary',
                      wordBreak: 'normal',
                      overflowWrap: 'normal',
                      hyphens: 'auto',
                    }}
                  >
                    {name}
                  </Typography>
                  <Typography
                    sx={(t) => ({
                      fontSize: rem(12),
                      fontWeight: 700,
                      px: rem(10),
                      py: rem(3),
                      borderRadius: 999,
                      whiteSpace: 'nowrap',
                      bgcolor: step.count > 0 ? alpha(LIME, current ? 0.55 : 0.3) : t.palette.action.hover,
                      color: step.count > 0 ? 'text.primary' : 'text.disabled',
                    })}
                  >
                    {step.count === 0 ? 'No jobs' : `${step.count} job${step.count !== 1 ? 's' : ''}`}
                  </Typography>
                </Box>
              );
            })}
          </Box>
          </Box>

          <Box sx={{ overflow: 'hidden', p: rem(4), m: rem(-4) }}>
          <Box
            key={`${stepGroup.orderIndex}-${stepGroup.stepName}`}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: rem(16),
              animation: `${direction === 'forward' ? slideFromRight : slideFromLeft} .32s ease both`,
              '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
            }}
          >
          {stepGroup.jobs.length === 0 ? (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                color: 'text.secondary',
                gap: rem(8),
                py: rem(48),
              }}
            >
              <WorkOutlineIcon sx={{ fontSize: rem(36), opacity: 0.4 }} />
              <Typography sx={{ fontSize: rem(14) }}>No jobs in this stage right now</Typography>
            </Box>
          ) : (
            <>
              {/* Job picker */}
              <Typography sx={{ fontSize: rem(13), fontWeight: 700, mb: rem(-8) }}>
                Jobs in {stepGroup.stepName}
                <Box component="span" sx={{ fontWeight: 500, color: 'text.secondary' }}> · tap one to see its details</Box>
              </Typography>
              <Box role="group" aria-label="Jobs at this step" sx={{ display: 'flex', flexDirection: 'column', gap: rem(8) }}>
                {stepGroup.jobs.map((job, index) => {
                  const days = waitingSince(job) ? daysSince(waitingSince(job)!) : null;
                  const overdue = days !== null && days > OVERDUE_DAYS;
                  const isSel = job === selected;
                  return (
                    <ButtonBase
                      key={`${job.jobId}-${index}`}
                      aria-pressed={isSel}
                      onClick={() => setSelectedIndex(index)}
                      sx={(t) => ({
                        display: 'flex',
                        alignItems: 'center',
                        gap: rem(12),
                        width: '100%',
                        textAlign: 'left',
                        px: rem(14),
                        py: rem(12),
                        borderRadius: rem(14),
                        border: '1px solid',
                        borderColor: isSel ? (t.palette.mode === 'dark' ? LIME : INK) : t.palette.divider,
                        bgcolor: 'background.paper',
                        boxShadow: isSel ? `0 0 0 3px ${alpha(LIME, 0.35)}` : 'none',
                        transition: 'box-shadow 0.15s ease, border-color 0.15s ease',
                        '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 2 },
                      })}
                    >
                      <Box
                        aria-hidden="true"
                        sx={{
                          width: rem(32),
                          height: rem(32),
                          borderRadius: '50%',
                          bgcolor: 'action.hover',
                          color: 'text.secondary',
                          display: 'grid',
                          placeItems: 'center',
                          fontSize: rem(12),
                          fontWeight: 700,
                          flexShrink: 0,
                        }}
                      >
                        {getInitials(job.customerName ?? getJobTitle(job), '·')}
                      </Box>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography sx={{ fontWeight: 700, fontSize: rem(14) }} noWrap>
                          {getJobTitle(job)}
                        </Typography>
                        {job.customerName && (
                          <Typography sx={{ fontSize: rem(12), color: 'text.secondary' }} noWrap>
                            {job.customerName}
                          </Typography>
                        )}
                      </Box>
                      {days !== null && (
                        <Box
                          sx={(t) => ({
                            px: rem(9),
                            height: rem(24),
                            display: 'inline-flex',
                            alignItems: 'center',
                            borderRadius: rem(8),
                            fontSize: rem(12),
                            fontWeight: 700,
                            bgcolor: overdue
                              ? t.palette.mode === 'dark' ? '#3A3320' : '#FEF3C7'
                              : t.palette.action.hover,
                            color: overdue
                              ? t.palette.mode === 'dark' ? '#F6C77D' : '#B45309'
                              : t.palette.text.secondary,
                          })}
                        >
                          {days} day{days !== 1 ? 's' : ''}
                        </Box>
                      )}
                    </ButtonBase>
                  );
                })}
              </Box>

              {/* Selected job detail */}
              {selected && (() => {
                const job = selected;
                const addressStr = formatAddress(job.address);
                const days = waitingSince(job) ? daysSince(waitingSince(job)!) : null;
                const statusStyle = STATUS_COLORS[job.currentStepStatus ?? ''] ?? STATUS_COLORS.NOT_STARTED;
                const statusLabel = STATUS_LABELS[job.currentStepStatus ?? ''] ?? job.currentStepStatus ?? '';
                return (
                  <Box
                    sx={(t) => ({
                      p: rem(16),
                      borderRadius: rem(16),
                      bgcolor: t.palette.mode === 'dark' ? alpha('#fff', 0.04) : '#F6F6F3',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: rem(10),
                    })}
                  >
                    <Typography
                      title={getJobTitle(job)}
                      sx={{
                        fontWeight: 700,
                        fontSize: rem(16),
                        lineHeight: 1.35,
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {getJobTitle(job)}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: rem(8), flexWrap: 'wrap', alignItems: 'center' }}>
                      {statusLabel && (
                        <Box
                          sx={{
                            px: rem(9),
                            height: rem(24),
                            display: 'inline-flex',
                            alignItems: 'center',
                            borderRadius: rem(8),
                            bgcolor: 'action.hover',
                            color: 'text.secondary',
                            fontSize: rem(12),
                            fontWeight: 600,
                            borderLeft: `3px solid ${statusStyle.border}`,
                          }}
                        >
                          {statusLabel}
                        </Box>
                      )}
                      {job.status && (
                        <Box
                          sx={{
                            px: rem(9),
                            height: rem(24),
                            display: 'inline-flex',
                            alignItems: 'center',
                            borderRadius: rem(8),
                            border: '1px solid',
                            borderColor: 'divider',
                            color: 'text.secondary',
                            fontSize: rem(12),
                            fontWeight: 600,
                          }}
                        >
                          {job.status.replace(/_/g, ' ')}
                        </Box>
                      )}
                    </Box>
                    {job.customerName && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: rem(6) }}>
                        <PersonOutlineIcon sx={{ fontSize: rem(16), color: 'text.secondary' }} />
                        <Typography sx={{ fontSize: rem(13), fontWeight: 600 }}>{job.customerName}</Typography>
                      </Box>
                    )}
                    {addressStr && (
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: rem(6) }}>
                        <LocationOnOutlinedIcon sx={{ fontSize: rem(16), color: 'text.secondary', mt: '1px' }} />
                        <Typography sx={{ fontSize: rem(13), color: 'text.secondary' }}>{addressStr}</Typography>
                      </Box>
                    )}
                    {waitingSince(job) && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: rem(6) }}>
                        <AccessTimeIcon sx={{ fontSize: rem(16), color: 'text.secondary' }} />
                        <Typography sx={{ fontSize: rem(13), color: 'text.secondary' }}>
                          {job.currentStepStartedAt ? 'Here since' : 'Received'} {formatDate(waitingSince(job)!)} · waiting {days} day{days !== 1 ? 's' : ''}
                        </Typography>
                      </Box>
                    )}
                    <ButtonBase
                      onClick={() => handleGoToJob(job.jobId!)}
                      sx={(t) => ({
                        mt: rem(4),
                        height: rem(44),
                        px: rem(20),
                        gap: rem(8),
                        borderRadius: rem(12),
                        fontWeight: 600,
                        fontSize: rem(14),
                        bgcolor: t.palette.mode === 'dark' ? LIME : INK,
                        color: t.palette.mode === 'dark' ? INK : '#fff',
                        transition: 'background-color 0.18s ease, color 0.18s ease, transform 0.12s ease',
                        '&:hover': { bgcolor: '#77E20D', color: INK },
                        '&:active': { transform: 'scale(0.98)' },
                        '&:focus-visible': { outline: `2px solid ${LIME}`, outlineOffset: 2 },
                      })}
                    >
                      Open job
                      <ArrowForwardRoundedIcon sx={{ fontSize: rem(18) }} />
                    </ButtonBase>
                  </Box>
                );
              })()}
            </>
          )}
          </Box>
          </Box>
        </Box>
      </Box>
    </Drawer>
  );
};
