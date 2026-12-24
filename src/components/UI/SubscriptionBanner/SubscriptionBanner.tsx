import React from 'react';
import HourglassBottomRoundedIcon from '@mui/icons-material/HourglassBottomRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import CreditCardOffRoundedIcon from '@mui/icons-material/CreditCardOffRounded';
import { useNavigate } from 'react-router-dom';
import { SubscriptionStatusResponseStatusEnum } from '../../../../workflow-api';
import { useSubscription } from '../../../contexts/SubscriptionContext';
import type { SubscriptionBannerProps } from './SubscriptionBanner.types';
import { BANNER_CONFIG } from './SubscriptionBannerConst';
import * as S from './SubscriptionBanner.styled';
import { TRIAL_LENGTH_DAYS } from '../../../utils/subscriptionPricing';


export const SubscriptionBanner: React.FC<SubscriptionBannerProps> = ({ className }) => {
  const { status } = useSubscription();
  const navigate = useNavigate();

  if (!status?.status || status.status === SubscriptionStatusResponseStatusEnum.Active) {
    return null;
  }

  if (status.status === SubscriptionStatusResponseStatusEnum.Trial) {
    if (!status.trialEndsAt) return null;

    const daysRemaining = Math.max(
      0,
      Math.ceil((new Date(status.trialEndsAt).getTime() - Date.now()) / 86_400_000)
    );
    const usedPct = Math.min(100, Math.max(4, ((TRIAL_LENGTH_DAYS - daysRemaining) / TRIAL_LENGTH_DAYS) * 100));
    const urgent = daysRemaining <= 3;

    return (
      <S.BannerWrapper className={className}>
        <S.Banner $severity={urgent ? 'warning' : 'info'} role="status">
          <S.BannerIcon $severity={urgent ? 'warning' : 'info'} aria-hidden="true">
            <HourglassBottomRoundedIcon />
          </S.BannerIcon>
          <S.BannerBody>
            <S.BannerTitle>
              {daysRemaining > 1
                ? `${daysRemaining} days left in your free trial`
                : daysRemaining === 1
                  ? '1 day left in your free trial'
                  : 'Your free trial ends today'}
            </S.BannerTitle>
            <S.TrialTrack aria-hidden="true">
              <S.TrialFill $pct={usedPct} $severity={urgent ? 'warning' : 'info'} />
            </S.TrialTrack>
          </S.BannerBody>
          <S.BannerAction $severity={urgent ? 'warning' : 'info'} onClick={() => navigate('/subscribe')}>
            Choose a plan
          </S.BannerAction>
        </S.Banner>
      </S.BannerWrapper>
    );
  }

  const config = BANNER_CONFIG[status.status];
  if (!config) return null;

  return (
    <S.BannerWrapper className={className}>
      <S.Banner $severity={config.severity} role={config.severity === 'error' ? 'alert' : 'status'}>
        <S.BannerIcon $severity={config.severity} aria-hidden="true">
          {config.severity === 'error' ? <LockRoundedIcon /> : <CreditCardOffRoundedIcon />}
        </S.BannerIcon>
        <S.BannerBody>
          <S.BannerTitle>{config.title}</S.BannerTitle>
          <S.BannerText>{config.message}</S.BannerText>
        </S.BannerBody>
        <S.BannerAction $severity={config.severity} onClick={() => navigate('/subscribe')}>
          {config.cta}
        </S.BannerAction>
      </S.Banner>
    </S.BannerWrapper>
  );
};
