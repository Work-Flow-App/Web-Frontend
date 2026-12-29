import React, { useEffect, useState } from 'react';
import { Dialog } from '@mui/material';
import WorkspacePremiumRoundedIcon from '@mui/icons-material/WorkspacePremiumRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';
import { useNavigate } from 'react-router-dom';
import { useSubscription } from '../../../contexts/SubscriptionContext';
import { useCompanyRole } from '../../../contexts/CompanyRoleContext';
import { UPGRADE_PROMPT_EVENT, type UpgradePromptDetail } from '../../../utils/subscriptionErrors';
import * as S from './UpgradePrompt.styled';

/**
 * Shown when a request fails with a Pro-only or plan-limit 402 (see handlePaymentRequired).
 * The subscription is still active, so this only offers the upgrade; nothing else is blocked.
 */
export const UpgradePrompt: React.FC = () => {
  const [prompt, setPrompt] = useState<UpgradePromptDetail | null>(null);
  const navigate = useNavigate();
  const { status } = useSubscription();
  const { canManageSubscription } = useCompanyRole();

  useEffect(() => {
    const onPrompt = (event: Event) => {
      const { detail } = event as CustomEvent<UpgradePromptDetail>;
      // When several requests fail together, keep the first prompt
      setPrompt((current) => current ?? detail);
    };
    window.addEventListener(UPGRADE_PROMPT_EVENT, onPrompt);
    return () => window.removeEventListener(UPGRADE_PROMPT_EVENT, onPrompt);
  }, []);

  if (!prompt) return null;

  const isProFeature = prompt.kind === 'upgrade';
  const title = isProFeature ? 'This is a Pro feature' : "You've reached your plan's limit";
  const body = isProFeature ? 'Upgrade to the Professional plan to use it.' : (prompt.message ?? 'Upgrade your plan to raise it.');

  // Professional is the top plan, so its limits are raised with add-ons in billing
  const action = !canManageSubscription
    ? null
    : status?.planType === 'PROFESSIONAL'
      ? { label: 'Go to billing', to: '/company/profile?tab=billing' }
      : { label: 'Upgrade plan', to: '/subscribe' };

  const close = () => setPrompt(null);

  return (
    <Dialog
      open
      onClose={close}
      maxWidth="xs"
      fullWidth
      aria-labelledby="upgrade-prompt-title"
      PaperProps={{ sx: { borderRadius: '20px', p: { xs: 2.5, sm: 3 } } }}
    >
      <S.IconChip aria-hidden="true">{isProFeature ? <WorkspacePremiumRoundedIcon /> : <TrendingUpRoundedIcon />}</S.IconChip>
      <S.Title id="upgrade-prompt-title">{title}</S.Title>
      <S.Body>{body}</S.Body>
      <S.Hint>
        {!canManageSubscription
          ? 'Ask your account admin to upgrade. Everything you already have keeps working.'
          : isProFeature
            ? 'Your account and data are safe. Upgrade whenever you are ready.'
            : 'Everything you already have keeps working. You can also free up space by archiving or deleting what you no longer need.'}
      </S.Hint>
      <S.Actions>
        <S.SecondaryButton onClick={close}>{action ? 'Not now' : 'OK'}</S.SecondaryButton>
        {action && (
          <S.PrimaryButton
            onClick={() => {
              close();
              navigate(action.to);
            }}
          >
            {action.label}
          </S.PrimaryButton>
        )}
      </S.Actions>
    </Dialog>
  );
};
