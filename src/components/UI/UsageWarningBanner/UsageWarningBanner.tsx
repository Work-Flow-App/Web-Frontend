import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SpeedRoundedIcon from '@mui/icons-material/SpeedRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { SubscriptionStatusResponseStatusEnum, type UsageSummaryResponse } from '../../../../workflow-api';
import { useSubscription } from '../../../contexts/SubscriptionContext';
import { useCompanyRole } from '../../../contexts/CompanyRoleContext';
import { companyService } from '../../../services/api/company';
import * as S from '../SubscriptionBanner/SubscriptionBanner.styled';

type WarningKind = 'jobs' | 'seats' | 'storage';

interface Warning {
  kind: WarningKind;
  title: string;
  message: string;
  pct: number;
}

const DISMISS_KEY = (kind: WarningKind) => `workfloow:usage-warning-dismissed:${kind}`;

const wasDismissed = (kind: WarningKind): boolean => {
  try {
    return sessionStorage.getItem(DISMISS_KEY(kind)) === '1';
  } catch {
    return false;
  }
};

const formatBytes = (bytes: number): string => {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
  return `${Math.round(bytes / 1024 ** 2)} MB`;
};

const clampPct = (used: number, limit: number): number =>
  limit > 0 ? Math.min(100, Math.max(0, Math.round((used / limit) * 100))) : 0;

const buildWarnings = (usage: UsageSummaryResponse | null): Warning[] => {
  if (!usage) return [];
  const warnings: Warning[] = [];

  if (usage.jobsWarningThresholdReached && usage.jobsLimit) {
    const used = usage.jobsUsedThisMonth ?? 0;
    warnings.push({
      kind: 'jobs',
      title: "You're close to this month's job limit",
      message: `${used} of ${usage.jobsLimit} jobs used this month.`,
      pct: clampPct(used, usage.jobsLimit),
    });
  }
  if (usage.seatsWarningThresholdReached && usage.seatsLimit) {
    const used = usage.activeWorkers ?? 0;
    warnings.push({
      kind: 'seats',
      title: "You're close to your team limit",
      message: `${used} of ${usage.seatsLimit} team seats used.`,
      pct: clampPct(used, usage.seatsLimit),
    });
  }
  if (usage.storageWarningThresholdReached && usage.storageLimitBytes) {
    const used = usage.storageUsedBytes ?? 0;
    warnings.push({
      kind: 'storage',
      title: "You're running low on storage",
      message: `${formatBytes(used)} of ${formatBytes(usage.storageLimitBytes)} used.`,
      pct: clampPct(used, usage.storageLimitBytes),
    });
  }
  return warnings;
};

/**
 * Warns account admins before a plan limit is reached, so a blocked action is never the first they hear of it.
 * The backend decides when a limit is "close" (the *WarningThresholdReached flags).
 */
export const UsageWarningBanner: React.FC = () => {
  const { status } = useSubscription();
  const { canManageSubscription } = useCompanyRole();
  const navigate = useNavigate();
  const [usage, setUsage] = useState<UsageSummaryResponse | null>(null);
  const [dismissed, setDismissed] = useState<Record<string, boolean>>({});

  const subscriptionState = status?.status;
  const eligible =
    canManageSubscription &&
    (subscriptionState === SubscriptionStatusResponseStatusEnum.Active ||
      subscriptionState === SubscriptionStatusResponseStatusEnum.Trial);

  useEffect(() => {
    if (!eligible) return;
    let cancelled = false;
    companyService
      .getUsage()
      .then((res) => {
        if (!cancelled) setUsage(res.data);
      })
      .catch(() => {
        // A warning is a courtesy: if usage can't be loaded, show nothing.
      });
    return () => {
      cancelled = true;
    };
  }, [eligible]);

  const warnings = useMemo(
    () => buildWarnings(usage).filter((w) => !dismissed[w.kind] && !wasDismissed(w.kind)),
    [usage, dismissed]
  );

  if (!eligible || warnings.length === 0) return null;

  const onProfessional = status?.planType === 'PROFESSIONAL';
  const cta = onProfessional ? 'Go to billing' : 'Upgrade plan';
  const to = onProfessional ? '/company/profile?tab=billing' : '/subscribe';

  const dismiss = (kind: WarningKind) => {
    try {
      sessionStorage.setItem(DISMISS_KEY(kind), '1');
    } catch {
      // Dismissing for this visit still works through state.
    }
    setDismissed((current) => ({ ...current, [kind]: true }));
  };

  return (
    <>
      {warnings.map((w) => (
        <S.BannerWrapper key={w.kind}>
          <S.Banner $severity="warning" role="status">
            <S.BannerIcon $severity="warning" aria-hidden="true">
              <SpeedRoundedIcon />
            </S.BannerIcon>
            <S.BannerBody>
              <S.BannerTitle>{w.title}</S.BannerTitle>
              <S.BannerText>{w.message}</S.BannerText>
              <S.TrialTrack aria-hidden="true">
                <S.TrialFill $pct={Math.max(w.pct, 4)} $urgent />
              </S.TrialTrack>
            </S.BannerBody>
            <S.BannerAction $severity="warning" onClick={() => navigate(to)}>
              {cta}
            </S.BannerAction>
            <S.BannerDismiss aria-label="Dismiss for now" onClick={() => dismiss(w.kind)}>
              <CloseRoundedIcon />
            </S.BannerDismiss>
          </S.Banner>
        </S.BannerWrapper>
      ))}
    </>
  );
};
