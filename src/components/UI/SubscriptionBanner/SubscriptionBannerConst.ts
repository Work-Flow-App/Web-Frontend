import { SubscriptionStatusResponseStatusEnum } from '../../../../workflow-api';
import type { BannerConfig } from './SubscriptionBanner.types';

export const BANNER_CONFIG: Partial<Record<string, BannerConfig>> = {
  [SubscriptionStatusResponseStatusEnum.PastDue]: {
    severity: 'warning',
    title: "We couldn't take your payment",
    message: 'Update your payment method soon to keep full access.',
    cta: 'Update payment',
  },
  [SubscriptionStatusResponseStatusEnum.Paused]: {
    severity: 'error',
    title: 'Your subscription is paused',
    message: 'Reactivate it to get full access back.',
    cta: 'Reactivate',
  },
  [SubscriptionStatusResponseStatusEnum.Cancelled]: {
    severity: 'error',
    title: 'Your subscription was cancelled',
    message: 'Subscribe again to get your access back.',
    cta: 'Subscribe',
  },
  [SubscriptionStatusResponseStatusEnum.Expired]: {
    severity: 'error',
    title: 'Your subscription has ended',
    message: 'Subscribe to get your access back.',
    cta: 'Subscribe',
  },
};