export interface SubscriptionBannerProps {
  className?: string;
}

export type AlertSeverity = 'info' | 'warning' | 'error';

export interface BannerConfig {
  severity: AlertSeverity;
  title: string;
  message: string;
  cta: string;
}