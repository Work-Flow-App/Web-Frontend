import React, { useEffect, useState } from 'react';
import {
  Typography,
  Chip,
  Button,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  CircularProgress,
  IconButton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { queries } from '../../services/queries';
import { SubscriptionStatusResponseStatusEnum } from '../../../workflow-api';
import { subscriptionService } from '../../services/api/subscription';
import { useSubscription } from '../../contexts/SubscriptionContext';
import { useSnackbar } from '../../contexts/SnackbarContext';
import { extractErrorMessage } from '../../utils/errorHandler';
import { isPaymentRequiredError } from '../../utils/subscriptionErrors';
import {
  inferPlanTierFromJobsLimit,
  PLAN_TIERS,
  computeCurrentStorageBlocks,
  computeCurrentExtraSeats,
} from '../../utils/subscriptionPricing';
import { formatStorageSize } from '../../utils/formatStorageSize';
import { PLAN_LABELS, formatPrice } from '../../utils/planAdvisor';
import { buildPlanMeters, seatsInUse, type PlanUsageSummary } from '../../utils/planUsage';
import { PlanUsage } from './components/PlanUsage';
import * as S from './BillingSettings.styled';
import { LoadFailed } from '../../components/UI/LoadFailed';

type ChipColor = 'success' | 'warning' | 'error' | 'default' | 'info';

interface StatusConfig {
  label: string;
  color: ChipColor;
}

const STATUS_CONFIG: Partial<Record<string, StatusConfig>> = {
  [SubscriptionStatusResponseStatusEnum.Active]: { label: 'Active', color: 'success' },
  [SubscriptionStatusResponseStatusEnum.Trial]: { label: 'Trial', color: 'info' },
  [SubscriptionStatusResponseStatusEnum.PastDue]: { label: 'Past Due', color: 'warning' },
  [SubscriptionStatusResponseStatusEnum.Paused]: { label: 'Paused', color: 'error' },
  [SubscriptionStatusResponseStatusEnum.Cancelled]: { label: 'Cancelled', color: 'error' },
  [SubscriptionStatusResponseStatusEnum.Expired]: { label: 'Expired', color: 'error' },
};

const MANAGEABLE_STATUSES: SubscriptionStatusResponseStatusEnum[] = [
  SubscriptionStatusResponseStatusEnum.Active,
  SubscriptionStatusResponseStatusEnum.PastDue,
  SubscriptionStatusResponseStatusEnum.Paused,
  SubscriptionStatusResponseStatusEnum.Cancelled,
];

const SUBSCRIBE_STATUSES: SubscriptionStatusResponseStatusEnum[] = [
  SubscriptionStatusResponseStatusEnum.Expired,
  SubscriptionStatusResponseStatusEnum.Paused,
  SubscriptionStatusResponseStatusEnum.Cancelled,
];

// Statuses where the company already has access and can move to a higher tier
// (as opposed to SUBSCRIBE_STATUSES, which need a brand new subscription).
const UPGRADE_STATUSES: SubscriptionStatusResponseStatusEnum[] = [
  SubscriptionStatusResponseStatusEnum.Trial,
  SubscriptionStatusResponseStatusEnum.Active,
  SubscriptionStatusResponseStatusEnum.PastDue,
];

const formatDate = (value: string): string => new Date(value).toLocaleDateString(undefined, { dateStyle: 'long' });

export const BillingSettings: React.FC = () => {
  const { status, isLoading, failed, refresh } = useSubscription();
  const { showSuccess, showError } = useSnackbar();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [loadingPortal, setLoadingPortal] = useState(false);
  // Shared with the usage banner, so the page and the banner make one request between them
  const usageQuery = useQuery(queries.usage());
  const usage: PlanUsageSummary | null = usageQuery.data ?? null;
  const [addonsDialogOpen, setAddonsDialogOpen] = useState(false);
  const [extraSeatsInput, setExtraSeatsInput] = useState(0);
  const [extraStorageBlocksInput, setExtraStorageBlocksInput] = useState(0);
  const [savingAddons, setSavingAddons] = useState(false);

  // After add-ons change, fetch usage again (the banner updates too)
  const loadUsage = () => {
    queryClient.invalidateQueries({ queryKey: queries.usage().queryKey });
  };

  useEffect(() => {
    if (usageQuery.isError) showError(extractErrorMessage(usageQuery.error, 'Failed to load usage data'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usageQuery.isError]);

  if (isLoading) {
    return (
      <S.SectionWrapper elevation={0}>
        <CircularProgress size={24} />
      </S.SectionWrapper>
    );
  }

  if (!status && failed) {
    return (
      <S.SectionWrapper elevation={0}>
        <LoadFailed what="your plan" onRetry={refresh} />
      </S.SectionWrapper>
    );
  }

  if (!status) {
    return (
      <S.SectionWrapper elevation={0}>
        <S.SectionHeader>
          <Typography variant="h6" fontWeight={600}>
            Billing & Subscription
          </Typography>
          <Typography variant="body2" color="text.secondary">
            You don't have an active subscription yet.
          </Typography>
        </S.SectionHeader>
        <S.ActionsRow>
          <Button variant="contained" size="small" onClick={() => navigate('/subscribe')}>
            Subscribe Now
          </Button>
        </S.ActionsRow>
      </S.SectionWrapper>
    );
  }

  const currentStatus = status.status as SubscriptionStatusResponseStatusEnum | undefined;
  const statusConfig = currentStatus ? STATUS_CONFIG[currentStatus] : undefined;

  // The free plan has no card, billing period or subscription behind it, though its status is Active
  const onFreePlan = status.planType === 'FREE';

  const canManageBilling = !onFreePlan && currentStatus ? MANAGEABLE_STATUSES.includes(currentStatus) : false;

  const canCancel = !onFreePlan && currentStatus === SubscriptionStatusResponseStatusEnum.Active;

  const needsSubscription = currentStatus ? SUBSCRIBE_STATUSES.includes(currentStatus) : false;

  const canUpgrade = currentStatus ? UPGRADE_STATUSES.includes(currentStatus) : false;

  // Backends before #363 don't send planType; each tier has a distinct jobs limit, so
  // fall back to identifying it from the usage summary.
  const currentTier =
    status.planType && status.planType !== 'FREE'
      ? PLAN_TIERS[status.planType]
      : inferPlanTierFromJobsLimit(usage?.jobsLimit);
  // PAST_DUE still has a grace window while accessAllowed stays true; once the grace
  // period lapses the backend flips accessAllowed to false ahead of a full status change.
  const withinPastDueGrace =
    currentStatus === SubscriptionStatusResponseStatusEnum.PastDue && status.accessAllowed !== false;
  const canManageAddons =
    currentTier !== null &&
    (currentStatus === SubscriptionStatusResponseStatusEnum.Active || withinPastDueGrace);

  const currentExtraSeats = currentTier ? computeCurrentExtraSeats(currentTier, usage?.seatsLimit) : 0;
  const currentStorageBlocks = currentTier ? computeCurrentStorageBlocks(currentTier, usage?.storageLimitBytes) : 0;

  const openAddonsDialog = () => {
    setExtraSeatsInput(currentExtraSeats);
    setExtraStorageBlocksInput(currentStorageBlocks);
    setAddonsDialogOpen(true);
  };

  const seatsUsed = seatsInUse(usage);
  const seatsBelowInUse = Boolean(
    currentTier && currentTier.baseSeats + extraSeatsInput < seatsUsed
  );
  const storageBelowUsed = Boolean(
    currentTier &&
      usage?.storageUsedBytes &&
      (currentTier.baseStorageGB + extraStorageBlocksInput * currentTier.extraStorageBlockGB) * 1_000_000_000 <
        usage.storageUsedBytes
  );

  const handleUpdateAddons = async () => {
    if (!currentTier || savingAddons) return;
    setSavingAddons(true);
    try {
      await subscriptionService.updateAddons({
        extraSeats: extraSeatsInput,
        extraStorageBlocks: extraStorageBlocksInput,
      });
      showSuccess('Add-ons updated.');
      setAddonsDialogOpen(false);
      refresh();
      loadUsage();
    } catch (error) {
      // Match the existing 402 pattern (subscriptionErrors.ts): no ad-hoc copy here,
      // just refresh status so the persistent SubscriptionBanner reflects it.
      if (isPaymentRequiredError(error)) refresh();
      showError(extractErrorMessage(error, 'Failed to update add-ons. Please try again.'));
    } finally {
      setSavingAddons(false);
    }
  };

  const handleManageBilling = async () => {
    setLoadingPortal(true);
    try {
      const { data } = await subscriptionService.getPortalUrl();
      window.open((data as Record<string, string>).portalUrl, '_blank', 'noopener,noreferrer');
    } catch (error) {
      showError(extractErrorMessage(error, 'Failed to open billing portal. Please try again.'));
    } finally {
      setLoadingPortal(false);
    }
  };

  const handleCancelSubscription = async () => {
    setCancelling(true);
    try {
      await subscriptionService.cancelSubscription();
      showSuccess('Subscription cancelled. You keep full access until the end of the billing period.');
      setCancelDialogOpen(false);
      refresh();
    } catch (error) {
      showError(extractErrorMessage(error, 'Failed to cancel subscription. Please try again.'));
    } finally {
      setCancelling(false);
    }
  };

  const onTrial = currentStatus === SubscriptionStatusResponseStatusEnum.Trial;
  const onProfessional = currentTier?.key === 'PROFESSIONAL';
  const planName = currentTier
    ? PLAN_LABELS[currentTier.key]
    : onTrial
      ? 'Free trial'
      : onFreePlan
        ? 'Free plan'
        : 'Your plan';

  return (
    <>
      <S.SectionWrapper elevation={0}>
        <S.SectionHeader>
          <Typography component="h2" variant="h6" fontWeight={700}>
            Plan and billing
          </Typography>
        </S.SectionHeader>

        <S.PlanPanel>
          <S.PlanText>
            <S.PlanNameRow>
              <S.PlanName>{planName}</S.PlanName>
              {statusConfig && <Chip label={statusConfig.label} color={statusConfig.color} size="small" />}
            </S.PlanNameRow>
            {onTrial
              ? status.trialEndsAt && <S.PlanDate>Your trial ends on {formatDate(status.trialEndsAt)}</S.PlanDate>
              : !onFreePlan &&
                status.currentPeriodEnd && (
                  <S.PlanDate>This billing period ends on {formatDate(status.currentPeriodEnd)}</S.PlanDate>
                )}
            {canUpgrade && !onProfessional && (
              <S.PlanDetail>
                Professional gives you {PLAN_TIERS.PROFESSIONAL.baseSeats} team seats, {PLAN_TIERS.PROFESSIONAL.jobsLimit}{' '}
                jobs a month, estimates and invoices, and a public company page.
              </S.PlanDetail>
            )}
          </S.PlanText>
          {(needsSubscription || canUpgrade) && (
            <S.PlanButton variant="contained" onClick={() => navigate('/subscribe')}>
              {needsSubscription ? 'Choose a plan' : onProfessional ? 'Change plan' : 'Upgrade plan'}
            </S.PlanButton>
          )}
        </S.PlanPanel>

        <S.Block>
          <S.BlockTitle>What you've used</S.BlockTitle>
          {usage ? (
            <PlanUsage meters={buildPlanMeters(usage)} onAddMore={canManageAddons ? openAddonsDialog : undefined} />
          ) : usageQuery.isError ? (
            <S.Message role="alert">
              Your usage couldn't be loaded.
              <Button size="small" variant="outlined" onClick={() => void usageQuery.refetch()}>
                Try again
              </Button>
            </S.Message>
          ) : (
            <CircularProgress size={24} aria-label="Loading your usage" />
          )}
        </S.Block>

        {(canManageBilling || canCancel) && (
          <S.ManageList>
            {canManageBilling && (
              <S.ManageRow>
                <S.ManageText>
                  <strong>Payment card and invoices</strong>
                  Opens Paddle, our payment provider, in a new tab.
                </S.ManageText>
                <Button
                  variant="outlined"
                  onClick={handleManageBilling}
                  disabled={loadingPortal}
                  startIcon={loadingPortal ? <CircularProgress size={16} /> : undefined}
                  endIcon={loadingPortal ? undefined : <OpenInNewIcon />}
                >
                  Manage billing
                </Button>
              </S.ManageRow>
            )}
            {canCancel && (
              <S.ManageRow>
                <S.ManageText>
                  <strong>Cancel subscription</strong>
                  You keep full access until the end of the billing period.
                </S.ManageText>
                <Button variant="text" color="error" onClick={() => setCancelDialogOpen(true)}>
                  Cancel subscription
                </Button>
              </S.ManageRow>
            )}
          </S.ManageList>
        )}
      </S.SectionWrapper>

      <Dialog open={cancelDialogOpen} onClose={() => !cancelling && setCancelDialogOpen(false)}>
        <DialogTitle>Cancel Subscription</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Your subscription will be cancelled at the end of the current billing period. You'll keep full access until
            then.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialogOpen(false)} disabled={cancelling}>
            Keep Subscription
          </Button>
          <Button
            onClick={handleCancelSubscription}
            color="error"
            disabled={cancelling}
            startIcon={cancelling ? <CircularProgress size={16} /> : undefined}
          >
            Cancel Subscription
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={addonsDialogOpen} onClose={() => !savingAddons && setAddonsDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Manage Add-ons</DialogTitle>
        <DialogContent>
          <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 0.5 }}>
            Extra Seats
          </Typography>
          {currentTier && (
            <DialogContentText sx={{ mb: 1 }}>{formatPrice(currentTier.extraSeatPrice)}/mo per seat.</DialogContentText>
          )}
          <S.StepperControl>
            <IconButton
              size="small"
              onClick={() => setExtraSeatsInput((n) => Math.max(0, n - 1))}
              disabled={extraSeatsInput <= 0 || savingAddons}
              aria-label="Decrease extra seats"
            >
              <RemoveIcon />
            </IconButton>
            <S.StepperCount>{extraSeatsInput}</S.StepperCount>
            <IconButton
              size="small"
              onClick={() => setExtraSeatsInput((n) => n + 1)}
              disabled={savingAddons}
              aria-label="Increase extra seats"
            >
              <AddIcon />
            </IconButton>
          </S.StepperControl>
          {seatsBelowInUse && (
            <Typography variant="caption" color="error" display="block" sx={{ textAlign: 'center', mb: 1 }}>
              Your team is using {seatsUsed} {seatsUsed === 1 ? 'seat' : 'seats'}, so this may be rejected.
            </Typography>
          )}

          <Divider sx={{ my: 2 }} />

          <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 0.5 }}>
            Extra Storage Blocks
          </Typography>
          {currentTier && (
            <DialogContentText sx={{ mb: 1 }}>
              Each block adds {currentTier.extraStorageBlockGB}GB for {formatPrice(currentTier.extraStorageBlockPrice)}/mo.
            </DialogContentText>
          )}
          <S.StepperControl>
            <IconButton
              size="small"
              onClick={() => setExtraStorageBlocksInput((n) => Math.max(0, n - 1))}
              disabled={extraStorageBlocksInput <= 0 || savingAddons}
              aria-label="Decrease storage blocks"
            >
              <RemoveIcon />
            </IconButton>
            <S.StepperCount>{extraStorageBlocksInput}</S.StepperCount>
            <IconButton
              size="small"
              onClick={() => setExtraStorageBlocksInput((n) => n + 1)}
              disabled={savingAddons}
              aria-label="Increase storage blocks"
            >
              <AddIcon />
            </IconButton>
          </S.StepperControl>
          {storageBelowUsed && (
            <Typography variant="caption" color="error" display="block" sx={{ textAlign: 'center', mb: 1 }}>
              This is below your current storage usage ({formatStorageSize(usage?.storageUsedBytes)}) — this may be rejected.
            </Typography>
          )}

          <Divider sx={{ my: 2 }} />

          <DialogContentText variant="caption">
            Increases are billed immediately, prorated, to your saved card. Decreases apply immediately and are
            credited toward your next invoice.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddonsDialogOpen(false)} disabled={savingAddons}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleUpdateAddons}
            disabled={savingAddons}
            startIcon={savingAddons ? <CircularProgress size={16} /> : undefined}
          >
            Confirm & Charge
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
