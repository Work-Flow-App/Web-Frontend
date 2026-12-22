import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import SpeedRoundedIcon from '@mui/icons-material/SpeedRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { SubscriptionStatusResponseStatusEnum } from '../../../../workflow-api';
import { useSubscription } from '../../../contexts/SubscriptionContext';
import { useCompanyRole } from '../../../contexts/CompanyRoleContext';
import { queries } from '../../../services/queries';
import * as S from '../SubscriptionBanner/SubscriptionBanner.styled';
import { buildUsageWarnings, describeUsageWarnings, dismissKeyFor } from './usageWarnings';

const wasDismissed = (key: string): boolean => {
  try {
    return sessionStorage.getItem(key) === '1';
  } catch {
    return false;
  }
};

/**
 * Warns account admins before a plan limit is reached, so a blocked action is never the first
 * they hear of it. The backend decides when a limit is "close" (the *WarningThresholdReached
 * flags). All limits share one banner so it takes as little room as possible.
 */
export const UsageWarningBanner: React.FC = () => {
  const { status } = useSubscription();
  const { canManageSubscription } = useCompanyRole();
  const navigate = useNavigate();
  const [dismissedKey, setDismissedKey] = useState<string | null>(null);

  const subscriptionState = status?.status;
  const eligible =
    canManageSubscription &&
    (subscriptionState === SubscriptionStatusResponseStatusEnum.Active ||
      subscriptionState === SubscriptionStatusResponseStatusEnum.Trial);

  // A warning is a courtesy: if usage can't be loaded, show nothing.
  const { data: usage } = useQuery({ ...queries.usage(), enabled: eligible, staleTime: 60_000 });

  const warnings = useMemo(() => buildUsageWarnings(usage), [usage]);
  const key = dismissKeyFor(warnings);

  if (!eligible || warnings.length === 0 || dismissedKey === key || wasDismissed(key)) return null;

  const { title, message, level } = describeUsageWarnings(warnings);
  const severity = level === 'near' ? 'warning' : 'error';
  const onProfessional = status?.planType === 'PROFESSIONAL';
  const cta = onProfessional ? 'Go to billing' : 'Upgrade plan';
  const to = onProfessional ? '/company/profile?tab=billing' : '/subscribe';

  const dismiss = () => {
    try {
      sessionStorage.setItem(key, '1');
    } catch {
      // Dismissing for this visit still works through state.
    }
    setDismissedKey(key);
  };

  return (
    <S.BannerWrapper>
      <S.Banner $severity={severity} role="status">
        <S.BannerIcon $severity={severity} aria-hidden="true">
          <SpeedRoundedIcon />
        </S.BannerIcon>
        <S.BannerBody>
          <S.BannerTitle>{title}</S.BannerTitle>
          <S.BannerText>{message}</S.BannerText>
          {warnings.length === 1 && (
            <S.TrialTrack aria-hidden="true">
              <S.TrialFill $pct={Math.max(warnings[0].pct, 4)} $severity={severity} />
            </S.TrialTrack>
          )}
        </S.BannerBody>
        <S.BannerAction $severity={severity} onClick={() => navigate(to)}>
          {cta}
        </S.BannerAction>
        <S.BannerDismiss aria-label="Dismiss for now" onClick={dismiss}>
          <CloseRoundedIcon />
        </S.BannerDismiss>
      </S.Banner>
    </S.BannerWrapper>
  );
};
