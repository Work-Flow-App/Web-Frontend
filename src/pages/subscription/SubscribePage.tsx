import React, { useState } from 'react';
import { Button, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { isAxiosError } from 'axios';
import AppleIcon from '@mui/icons-material/Apple';
import AndroidIcon from '@mui/icons-material/Android';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { getPaddleInstance, CheckoutEventNames, type PaddleEventData } from '@paddle/paddle-js';
import { subscriptionService } from '../../services/api/subscription';
import { CreateCheckoutSessionRequestPlanTypeEnum, SubscriptionStatusResponseStatusEnum } from '../../../workflow-api';
import type { CreateCheckoutSessionRequestPlanTypeEnum as PlanType } from '../../../workflow-api';
import { companyService } from '../../services/api/company';
import { getAffiliateTid } from '../../utils/tracking';
import { useSubscription } from '../../contexts/SubscriptionContext';
import { useSnackbar } from '../../contexts/SnackbarContext';
import { extractErrorMessage } from '../../utils/errorHandler';
import { PLAN_TIERS } from '../../utils/subscriptionPricing';
import {
  CUSTOM_PLAN_FROM_HEADCOUNT,
  JOBS_ABOVE_ALL_PLANS,
  MAX_SEATS,
  PLAN_LABELS,
  PROFESSIONAL_DOCUMENTS_PER_MONTH,
  computeValue,
  describeJobsPace,
  describePayback,
  findCrossoverHeadcount,
  formatMoney,
  quotePlan,
  recommendPlan,
  shouldNudgeCustomPlan,
  type PlanKey,
} from '../../utils/planAdvisor';
import * as S from './SubscribePage.styles';
import { trackEvent } from '../../utils/analytics';
import { SUPPORT_EMAIL } from '../auth/Login/constants';

const APP_STORE_URL = 'https://apps.apple.com/app/workfloow/id6803099814';
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.workfloow.app';

const TRIAL_LENGTH_DAYS = 14;
const MAX_HEADCOUNT = MAX_SEATS.PROFESSIONAL;
const SLIDER_MAX_HEADCOUNT = 40;

const PLAN_TYPE_BY_KEY: Record<PlanKey, PlanType> = {
  STARTER: CreateCheckoutSessionRequestPlanTypeEnum.Starter,
  PROFESSIONAL: CreateCheckoutSessionRequestPlanTypeEnum.Professional,
};

const JOB_CHOICES: { label: string; jobs: number }[] = [
  { label: 'Up to 10', jobs: 10 },
  { label: 'About 30', jobs: 30 },
  { label: 'About 70', jobs: 70 },
  { label: 'About 120', jobs: 120 },
  { label: 'About 200', jobs: 200 },
  { label: 'More than 200', jobs: JOBS_ABOVE_ALL_PLANS },
];
const JOB_VALUE_CHOICES = [200, 500, 1000, 2500, 5000];
const HOURLY_RATE_CHOICES = [20, 40, 60, 80];

type Mode = 'guide' | 'detail';

const BAND_CARDS = [
  { title: 'Save time', text: 'Keep jobs, customers, estimates and invoices in one place, so less of your week goes on paperwork.' },
  { title: 'Win more jobs', text: 'Send estimates from the job itself and share finished work as case studies (Professional).' },
  { title: 'Earn more', text: 'Bill from the job you just finished, so completed work does not wait to be invoiced.' },
  { title: 'Clear order', text: 'Every job has its own steps, site visits and status, so you always know where it stands.' },
];

const CUSTOM_PLAN_OFFERS = [
  { title: 'Your own branding', text: 'White label: WorkFloow with your name, logo and look, for your customers and your team.' },
  { title: 'Connected to your tools', text: 'Custom integrations built around the systems your business already uses.' },
  { title: 'Sized to your business', text: 'Team size, job volumes and features agreed with you, with one price that fits.' },
];

const customPlanMailto = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent('Custom plan enquiry')}&body=${encodeURIComponent(
  'Hello,\n\nI would like to talk about a custom WorkFloow plan.\n\nBusiness name:\nNumber of people:\nJobs a month:\nWhat I need (white label, integrations, other):\n'
)}`;

const BENEFITS: { text: string; plan: 'All' | 'Professional' }[] = [
  { text: 'See where every job stands, with live job tracking and site visits.', plan: 'All' },
  { text: 'Your team uses the mobile app or web app in the field.', plan: 'All' },
  { text: 'Keep a profile for each member of your team.', plan: 'All' },
  { text: 'No contract. Change or cancel any time.', plan: 'All' },
  { text: 'Create an estimate from the job itself.', plan: 'Professional' },
  { text: 'Bill from the job you just finished.', plan: 'Professional' },
  { text: 'Show your business on a company page.', plan: 'Professional' },
  { text: 'Share case studies to win more work.', plan: 'Professional' },
];

// navigator.clipboard needs a secure page with permission; fall back to the older copy command
const copyText = async (text: string): Promise<void> => {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(field);
    if (!copied) throw new Error('copy failed');
  }
};

const daysLeftFrom = (trialEndsAt?: string | null): number | null => {
  if (!trialEndsAt) return null;
  return Math.max(0, Math.ceil((new Date(trialEndsAt).getTime() - Date.now()) / 86_400_000));
};

export const SubscribePage: React.FC = () => {
  const [loadingPlan, setLoadingPlan] = useState<PlanType | null>(null);
  const [confirmPlanChange, setConfirmPlanChange] = useState(false);
  const [changingPlan, setChangingPlan] = useState(false);
  const [mode, setMode] = useState<Mode>('guide');
  const [headcount, setHeadcount] = useState(2);
  const [jobs, setJobs] = useState(30);
  const [needsEstimates, setNeedsEstimates] = useState(false);
  const [needsCompanyPage, setNeedsCompanyPage] = useState(false);
  const [jobValue, setJobValue] = useState<number | null>(null);
  const [override, setOverride] = useState<PlanKey | null>(null);
  const [extraJobs, setExtraJobs] = useState(1);
  const [hoursSaved, setHoursSaved] = useState(2);
  const [hourlyRate, setHourlyRate] = useState(40);
  const navigate = useNavigate();
  const { status, refresh } = useSubscription();
  const { showError, showSuccess } = useSnackbar();

  // A company with a live Paddle subscription switches plan on it; a second checkout
  // would bill them twice (the backend refuses it with 409).
  const hasSubscription = status?.hasPaddleSubscription === true;
  const currentPlan = hasSubscription ? status?.planType : undefined;
  const onTrial = !hasSubscription && status?.status === SubscriptionStatusResponseStatusEnum.Trial;
  const daysLeft = onTrial ? daysLeftFrom(status?.trialEndsAt) : null;

  const answers = {
    headcount,
    jobsPerMonth: jobs,
    needsProfessionalFeatures: needsEstimates || needsCompanyPage,
  };
  const recommendation = recommendPlan(answers);
  const selectedPlan: PlanKey = override ?? recommendation.recommended ?? 'PROFESSIONAL';
  const selectedQuote = recommendation.quotes[selectedPlan];
  const selectedFit = recommendation.fits[selectedPlan];
  const planLabel = PLAN_LABELS[selectedPlan];
  const crossover = findCrossoverHeadcount();

  // Changing an answer hands the choice back to the advisor
  const answer = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setOverride(null);
  };

  const handleOrder = () => {
    if (hasSubscription) {
      setConfirmPlanChange(true);
    } else {
      void startCheckout();
    }
  };

  const handleChangePlan = async () => {
    setChangingPlan(true);
    try {
      await subscriptionService.changePlan(selectedPlan);
      showSuccess(`You're now on the ${PLAN_LABELS[selectedPlan]} plan.`);
      setConfirmPlanChange(false);
      await refresh();
      navigate('/company/profile?tab=billing');
    } catch (error) {
      // 409: the downgrade doesn't fit the seats or storage in use. 400: too many seats for
      // the plan. 402: the subscription isn't active. The backend message says which.
      showError(extractErrorMessage(error, 'Could not change your plan. Please try again.'));
    } finally {
      setChangingPlan(false);
    }
  };

  const startCheckout = async () => {
    const planType = PLAN_TYPE_BY_KEY[selectedPlan];
    const info = quotePlan(selectedPlan, headcount);
    setLoadingPlan(planType);
    try {
      const { data } = await subscriptionService.createCheckout({
        planType,
        extraSeats: info.extraSeats,
      });
      const { transactionId } = data as Record<string, string>;

      const profile = await companyService.getProfile().then((r) => r.data).catch(() => null);

      const paddle = getPaddleInstance();
      if (!paddle) {
        showError('Payment system not available. Please refresh the page and try again.');
        return;
      }

      trackEvent('begin_checkout', { plan_type: planType });
      paddle.Checkout.open({
        transactionId,
        customData: {
          companyId: profile?.id ?? null,
          email: profile?.email ?? null,
          fp_tid: getAffiliateTid(),
        },
        settings: {
          successUrl: `${window.location.origin}/subscription/success`,
        },
        // @ts-expect-error eventCallback is not in Paddle's CheckoutOpenOptions types but is supported at runtime
        eventCallback: (event: PaddleEventData) => {
          if (event.name === CheckoutEventNames.CHECKOUT_COMPLETED) {
            trackEvent('subscription_started', { plan_type: planType, transaction_id: transactionId });
            refresh();
            navigate('/subscription/success');
          }
          if (event.name === CheckoutEventNames.CHECKOUT_CLOSED) {
            navigate('/subscription/cancel');
          }
        },
      });
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 409) {
        // Already subscribed (the status we had was stale): switch plan instead
        void refresh();
        setConfirmPlanChange(true);
        return;
      }
      showError(extractErrorMessage(error, 'Failed to start checkout. Please try again.'));
    } finally {
      setLoadingPlan(null);
    }
  };

  const handleCopyEmail = async (afterFailedOpen = false) => {
    try {
      await copyText(SUPPORT_EMAIL);
      showSuccess(
        afterFailedOpen
          ? `No email app opened, so we copied ${SUPPORT_EMAIL}. Paste it into your email.`
          : `Copied ${SUPPORT_EMAIL}`
      );
    } catch {
      showError(`Could not copy. Please write to ${SUPPORT_EMAIL}.`);
    }
  };

  // mailto: does nothing when the device has no email app (common with webmail). If the page
  // is still in front shortly after the click, copy the address so the person can paste it.
  const handleEmailClick = () => {
    window.setTimeout(() => {
      if (document.visibilityState === 'visible' && document.hasFocus()) {
        void handleCopyEmail(true);
      }
    }, 1500);
  };

  const isLoadingSelected = loadingPlan === PLAN_TYPE_BY_KEY[selectedPlan];
  const isCurrentPlan = selectedPlan === currentPlan;
  // A plan switch keeps the subscription's seats, so the answers only matter for a new checkout
  const selectedExceedsLimit = !hasSubscription && headcount > MAX_SEATS[selectedPlan];
  const orderDisabled = isLoadingSelected || selectedExceedsLimit || isCurrentPlan;
  const orderButtonText = isCurrentPlan
    ? 'Current plan'
    : selectedExceedsLimit
      ? 'Too many people for this plan'
      : isLoadingSelected
        ? 'Loading...'
        : hasSubscription
          ? `Switch to ${planLabel}`
          : `Upgrade to ${planLabel}`;

  const value = computeValue({
    jobValue,
    extraJobsPerMonth: extraJobs,
    adminHoursSavedPerWeek: hoursSaved,
    hourlyRate,
    monthlyCost: selectedQuote.monthlyTotal,
  });
  const barMax = Math.max(value.total, selectedQuote.monthlyTotal, 1);
  const payback = describePayback(jobValue, selectedQuote.monthlyTotal, planLabel);
  const trialPct = daysLeft === null ? 0 : Math.min(100, Math.max(4, ((TRIAL_LENGTH_DAYS - daysLeft) / TRIAL_LENGTH_DAYS) * 100));

  const isCustomSuggested = recommendation.recommended === null;

  const reasons: string[] = [];
  if (selectedFit.fits) {
    if (selectedPlan === 'PROFESSIONAL') {
      if (needsEstimates || needsCompanyPage) reasons.push('Includes estimates and invoices and your company page.');
      if (jobs > PLAN_TIERS.STARTER.jobsLimit) reasons.push(`Room for ${PLAN_TIERS.PROFESSIONAL.jobsLimit} jobs a month.`);
      if (headcount > 3) {
        reasons.push(
          `${PLAN_TIERS.PROFESSIONAL.baseSeats} people included, and you can add more people at any time for ${formatMoney(PLAN_TIERS.PROFESSIONAL.extraSeatPrice)} each a month.`
        );
      }
    } else {
      reasons.push('The right size for up to 3 people.');
      reasons.push('You can add more people at any time.');
    }
    reasons.push('No contract. Change or cancel any time.');
  }

  return (
    <S.PageWrapper>
      {hasSubscription ? (
        <S.TrialBar role="status">
          <S.TrialText>
            <S.TrialTitle>You are on the {currentPlan ? PLAN_LABELS[currentPlan as PlanKey] ?? currentPlan : 'paid'} plan</S.TrialTitle>
            <S.TrialSub>Switching plans takes effect straight away. You only pay the difference for this billing period.</S.TrialSub>
          </S.TrialText>
        </S.TrialBar>
      ) : (
        onTrial &&
        daysLeft !== null && (
          <S.TrialBar role="status">
            <S.TrialText>
              <S.TrialTitle>
                You are on your free trial
                {daysLeft > 1 ? `: ${daysLeft} days left` : daysLeft === 1 ? ': 1 day left' : ': it ends today'}
              </S.TrialTitle>
              <S.TrialSub>
                Your trial includes {1} person and {10} jobs a month. Pick a plan to keep going without limits.
              </S.TrialSub>
            </S.TrialText>
            <S.Track aria-hidden="true">
              <S.TrackFill $pct={trialPct} />
            </S.Track>
          </S.TrialBar>
        )
      )}

      <S.Heading>
        <S.H1>Find the plan that fits your business.</S.H1>
        <S.Lead>
          Answer a few quick questions, or open the details. You can add people at any time, so you never have to
          guess your final team size.
        </S.Lead>
        <S.ModeToggle role="group" aria-label="How do you want to choose?">
          <S.ModeButton $active={mode === 'guide'} aria-pressed={mode === 'guide'} onClick={() => setMode('guide')}>
            Guide me
          </S.ModeButton>
          <S.ModeButton $active={mode === 'detail'} aria-pressed={mode === 'detail'} onClick={() => setMode('detail')}>
            Show me the details
          </S.ModeButton>
        </S.ModeToggle>
      </S.Heading>

      <S.Layout>
        <S.Questions>
          {mode === 'guide' ? (
            <>
              <S.Question>
                <S.QTitle>How many people will use WorkFloow?</S.QTitle>
                <S.QHint>Count yourself, your office staff and your field team.</S.QHint>
                <S.Stepper>
                  <S.StepButton aria-label="One fewer person" disabled={headcount <= 1} onClick={() => answer(setHeadcount)(headcount - 1)}>
                    −
                  </S.StepButton>
                  <S.StepValue aria-live="polite">
                    {headcount}
                    <S.StepUnit>{headcount === 1 ? 'person' : 'people'}</S.StepUnit>
                  </S.StepValue>
                  <S.StepButton aria-label="One more person" disabled={headcount >= MAX_HEADCOUNT} onClick={() => answer(setHeadcount)(headcount + 1)}>
                    +
                  </S.StepButton>
                </S.Stepper>
              </S.Question>

              <S.Question>
                <S.QTitle>How many jobs do you do in a month?</S.QTitle>
                <S.QHint>A rough number is fine.</S.QHint>
                <S.Chips role="radiogroup" aria-label="Jobs per month">
                  {JOB_CHOICES.map((choice) => (
                    <S.Chip
                      key={choice.label}
                      role="radio"
                      aria-checked={jobs === choice.jobs}
                      $active={jobs === choice.jobs}
                      onClick={() => answer(setJobs)(choice.jobs)}
                    >
                      {choice.label}
                    </S.Chip>
                  ))}
                </S.Chips>
                <S.Pace>{describeJobsPace(jobs)}</S.Pace>
              </S.Question>

              <S.Question>
                <S.QTitle>What do you need WorkFloow to do?</S.QTitle>
                <S.QHint>Tick anything that matters to you.</S.QHint>
                <S.NeedList>
                  <S.NeedRow $active={needsEstimates} role="checkbox" aria-checked={needsEstimates} onClick={() => answer(setNeedsEstimates)(!needsEstimates)}>
                    <S.NeedBox $active={needsEstimates}>{needsEstimates && <CheckRoundedIcon />}</S.NeedBox>
                    <span>
                      <S.NeedText>Send estimates and invoices</S.NeedText>
                      <S.NeedSub>Up to {PROFESSIONAL_DOCUMENTS_PER_MONTH} a month. Professional only.</S.NeedSub>
                    </span>
                  </S.NeedRow>
                  <S.NeedRow $active={needsCompanyPage} role="checkbox" aria-checked={needsCompanyPage} onClick={() => answer(setNeedsCompanyPage)(!needsCompanyPage)}>
                    <S.NeedBox $active={needsCompanyPage}>{needsCompanyPage && <CheckRoundedIcon />}</S.NeedBox>
                    <span>
                      <S.NeedText>Show my business online</S.NeedText>
                      <S.NeedSub>A company page and public case studies. Professional only.</S.NeedSub>
                    </span>
                  </S.NeedRow>
                </S.NeedList>
              </S.Question>

              <S.Question>
                <S.QTitle>What is a typical job worth to you?</S.QTitle>
                <S.QHint>Optional. We use it to show how quickly one job covers the plan. Tap again to clear.</S.QHint>
                <S.Chips role="radiogroup" aria-label="Typical job value">
                  {JOB_VALUE_CHOICES.map((amount) => (
                    <S.Chip
                      key={amount}
                      role="radio"
                      aria-checked={jobValue === amount}
                      $active={jobValue === amount}
                      onClick={() => setJobValue(jobValue === amount ? null : amount)}
                    >
                      {formatMoney(amount)}
                    </S.Chip>
                  ))}
                </S.Chips>
              </S.Question>
            </>
          ) : (
            <>
              <S.Question>
                <S.RangeRow>
                  <S.RangeLabel>
                    <span>People on your team</span>
                    <span>{headcount}</span>
                  </S.RangeLabel>
                  <S.RangeSlider
                    value={Math.min(headcount, SLIDER_MAX_HEADCOUNT)}
                    min={1}
                    max={SLIDER_MAX_HEADCOUNT}
                    step={1}
                    onChange={(_, next) => answer(setHeadcount)(next as number)}
                    aria-label="People on your team"
                  />
                </S.RangeRow>
                <S.RangeRow>
                  <S.RangeLabel>
                    <span>Jobs a month</span>
                    <span>{jobs > PLAN_TIERS.PROFESSIONAL.jobsLimit ? 'More than 200' : jobs}</span>
                  </S.RangeLabel>
                  <S.RangeSlider
                    value={jobs}
                    min={10}
                    max={JOBS_ABOVE_ALL_PLANS}
                    step={10}
                    onChange={(_, next) => answer(setJobs)(next as number)}
                    aria-label="Jobs a month"
                  />
                </S.RangeRow>
              </S.Question>

              <S.Question>
                <S.QTitle>Compare the plans for {headcount} {headcount === 1 ? 'person' : 'people'}</S.QTitle>
                <S.TableWrap>
                  <S.Table>
                    <thead>
                      <tr>
                        <th />
                        <th>Free trial</th>
                        <th>Starter</th>
                        <th>Professional</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Price a month</td>
                        <td>Free</td>
                        <td>{formatMoney(recommendation.quotes.STARTER.monthlyTotal)}</td>
                        <td>{formatMoney(recommendation.quotes.PROFESSIONAL.monthlyTotal)}</td>
                      </tr>
                      <tr>
                        <td>People included</td>
                        <td>1</td>
                        <td>{PLAN_TIERS.STARTER.baseSeats}</td>
                        <td>{PLAN_TIERS.PROFESSIONAL.baseSeats}</td>
                      </tr>
                      <tr>
                        <td>Extra person</td>
                        <td>-</td>
                        <td>{formatMoney(PLAN_TIERS.STARTER.extraSeatPrice)} a month</td>
                        <td>{formatMoney(PLAN_TIERS.PROFESSIONAL.extraSeatPrice)} a month</td>
                      </tr>
                      <tr>
                        <td>Jobs a month</td>
                        <td>10</td>
                        <td>{PLAN_TIERS.STARTER.jobsLimit}</td>
                        <td>{PLAN_TIERS.PROFESSIONAL.jobsLimit}</td>
                      </tr>
                      <tr>
                        <td>Estimates and invoices</td>
                        <td><S.No>No</S.No></td>
                        <td><S.No>No</S.No></td>
                        <td><S.Yes>Up to {PROFESSIONAL_DOCUMENTS_PER_MONTH}</S.Yes></td>
                      </tr>
                      <tr>
                        <td>Company page and case studies</td>
                        <td><S.No>No</S.No></td>
                        <td><S.No>No</S.No></td>
                        <td><S.Yes>Yes</S.Yes></td>
                      </tr>
                      <tr>
                        <td>Live job tracking and site visits</td>
                        <td><S.No>No</S.No></td>
                        <td><S.Yes>Yes</S.Yes></td>
                        <td><S.Yes>Yes</S.Yes></td>
                      </tr>
                      {jobValue ? (
                        <tr>
                          <td>Jobs of {formatMoney(jobValue)} to cover a month</td>
                          <td>-</td>
                          <td>{Math.max(1, Math.ceil(recommendation.quotes.STARTER.monthlyTotal / jobValue))}</td>
                          <td>{Math.max(1, Math.ceil(recommendation.quotes.PROFESSIONAL.monthlyTotal / jobValue))}</td>
                        </tr>
                      ) : null}
                    </tbody>
                  </S.Table>
                </S.TableWrap>
                {crossover && (
                  <S.Pace>
                    From {crossover} people, Professional costs the same as Starter or less. We suggest Professional for
                    any team of more than 3.
                  </S.Pace>
                )}
              </S.Question>
            </>
          )}
        </S.Questions>

        {isCustomSuggested ? (
          <S.Panel aria-live="polite">
            <S.PanelKicker>We suggest</S.PanelKicker>
            <S.PanelPlan>Custom plan</S.PanelPlan>
            <S.Payback>
              {jobs > PLAN_TIERS.PROFESSIONAL.jobsLimit
                ? 'More than 200 jobs a month is more than Starter or Professional cover.'
                : `A team of ${CUSTOM_PLAN_FROM_HEADCOUNT} or more is best served by a plan made for your business.`}
            </S.Payback>
            <S.Reasons>
              {CUSTOM_PLAN_OFFERS.map((offer) => (
                <li key={offer.title}>{offer.title}: {offer.text}</li>
              ))}
              <li>We reply with a plan and a price made for your business.</li>
            </S.Reasons>
            <S.UpgradeLink href={customPlanMailto} onClick={handleEmailClick}>
              Email us about a custom plan
            </S.UpgradeLink>
            <S.Fine>
              Or write to {SUPPORT_EMAIL}. Tell us your business name, number of people, jobs a month and what you need.
            </S.Fine>
          </S.Panel>
        ) : (
        <S.Panel aria-live="polite">
          <S.PanelKicker>{recommendation.recommended && !override ? 'We suggest' : 'Your choice'}</S.PanelKicker>
          <S.PanelPlan>{planLabel}</S.PanelPlan>
          <S.PanelPrice>
            <S.PanelAmount>{formatMoney(selectedQuote.monthlyTotal)}</S.PanelAmount>
            <S.PanelPer>a month</S.PanelPer>
          </S.PanelPrice>
          {payback && <S.Payback>{payback}</S.Payback>}
          {!selectedFit.fits && <S.Warn>This plan does not fit your answers: {selectedFit.reason}.</S.Warn>}
          {recommendation.recommended === null && (
            <S.Warn>More than 200 jobs a month is more than Starter or Professional cover. Our custom plan is built for this: email us below.</S.Warn>
          )}
          <S.Receipt>
            <S.ReceiptLine>
              <span>{planLabel} plan</span>
              <span>{formatMoney(selectedQuote.basePrice)}</span>
            </S.ReceiptLine>
            <S.ReceiptLine>
              <span>{selectedQuote.baseSeatCount} people included</span>
              <span>Included</span>
            </S.ReceiptLine>
            {selectedQuote.extraSeats > 0 && (
              <S.ReceiptLine>
                <span>
                  {selectedQuote.extraSeats} extra {selectedQuote.extraSeats === 1 ? 'person' : 'people'} at{' '}
                  {formatMoney(selectedQuote.extraSeatPrice)}
                </span>
                <span>{formatMoney(selectedQuote.extraSeatsCost)}</span>
              </S.ReceiptLine>
            )}
          </S.Receipt>
          <S.AddPeople>
            <S.ReceiptLine>
              <span>Adding another person later</span>
              <strong>+{formatMoney(selectedQuote.extraSeatPrice)} a month</strong>
            </S.ReceiptLine>
            <span>
              {selectedQuote.extraSeats > 0
                ? `Each person you invite after the ${headcount} above is charged separately, on top of ${formatMoney(selectedQuote.monthlyTotal)}.`
                : `You have room for ${selectedQuote.baseSeatCount - headcount} more ${selectedQuote.baseSeatCount - headcount === 1 ? 'person' : 'people'} before this cost starts. After that, each person you invite is charged separately.`}
            </span>
          </S.AddPeople>
          {shouldNudgeCustomPlan(headcount) && (
            <S.AddPeople>
              <strong>Growing a bigger team?</strong>
              <span>
                You can keep adding people to {planLabel} at {formatMoney(selectedQuote.extraSeatPrice)} each a month.
                For bigger opportunities, a custom plan can add your own branding and integrations with your tools.
              </span>
              <S.PanelTextLink href={customPlanMailto} onClick={handleEmailClick}>
                Talk to us about a custom plan
              </S.PanelTextLink>
            </S.AddPeople>
          )}
          {reasons.length > 0 && (
            <S.Reasons>
              {reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </S.Reasons>
          )}
          <S.UpgradeButton onClick={handleOrder} disabled={orderDisabled}>
            {orderButtonText}
          </S.UpgradeButton>
          <S.Fine>
            {hasSubscription
              ? 'Your extra people and storage carry over when you switch.'
              : 'Your trial ends when you upgrade. The final price, including any tax, is confirmed at checkout.'}
          </S.Fine>
        </S.Panel>
        )}
      </S.Layout>

      <S.CardsRow role="radiogroup" aria-label="Choose a plan">
        {(['STARTER', 'PROFESSIONAL'] as PlanKey[]).map((planKey) => {
          const tier = PLAN_TIERS[planKey];
          const quote = recommendation.quotes[planKey];
          const fit = recommendation.fits[planKey];
          return (
            <S.PlanCard
              key={planKey}
              role="radio"
              aria-checked={selectedPlan === planKey}
              $selected={selectedPlan === planKey}
              onClick={() => setOverride(planKey)}
            >
              <S.CardName>
                {PLAN_LABELS[planKey]}
                {recommendation.recommended === planKey && <S.Tag>Suggested</S.Tag>}
              </S.CardName>
              <S.CardPrice>
                {formatMoney(quote.monthlyTotal)} <S.CardPer>a month for {headcount} {headcount === 1 ? 'person' : 'people'}</S.CardPer>
              </S.CardPrice>
              <S.CardList>
                <li>{tier.baseSeats} people included, {formatMoney(tier.extraSeatPrice)} for each extra</li>
                <li>{tier.jobsLimit} jobs a month</li>
                <li>Live job tracking and site visits</li>
                {planKey === 'PROFESSIONAL' && <li>Estimates and invoices, up to {PROFESSIONAL_DOCUMENTS_PER_MONTH} a month</li>}
                {planKey === 'PROFESSIONAL' && <li>Company page and public case studies</li>}
              </S.CardList>
              {!fit.fits && <S.CardNote>Does not fit your answers: {fit.reason}</S.CardNote>}
            </S.PlanCard>
          );
        })}
      </S.CardsRow>

      <S.Section>
        <S.SectionTitle>Work out what it is worth to you</S.SectionTitle>
        <S.SectionLead>These are your own estimates, not a promise. Change them to match your business.</S.SectionLead>
        <S.CalcGrid>
          <S.Bars>
            <S.RangeRow>
              <S.RangeLabel>
                <span>Extra jobs you win each month</span>
                <span>{extraJobs}</span>
              </S.RangeLabel>
              <S.RangeSlider value={extraJobs} min={0} max={10} step={1} onChange={(_, next) => setExtraJobs(next as number)} aria-label="Extra jobs you win each month" />
            </S.RangeRow>
            <S.RangeRow>
              <S.RangeLabel>
                <span>Hours of paperwork saved each week</span>
                <span>{hoursSaved}</span>
              </S.RangeLabel>
              <S.RangeSlider value={hoursSaved} min={0} max={20} step={1} onChange={(_, next) => setHoursSaved(next as number)} aria-label="Hours of paperwork saved each week" />
            </S.RangeRow>
            <S.QHint>What is an hour of your time worth?</S.QHint>
            <S.Chips role="radiogroup" aria-label="Hourly rate">
              {HOURLY_RATE_CHOICES.map((rate) => (
                <S.Chip key={rate} role="radio" aria-checked={hourlyRate === rate} $active={hourlyRate === rate} onClick={() => setHourlyRate(rate)}>
                  {formatMoney(rate)} an hour
                </S.Chip>
              ))}
            </S.Chips>
            {!jobValue && extraJobs > 0 && <S.Pace>Choose a typical job value above to count the extra jobs.</S.Pace>}
          </S.Bars>
          <S.Bars>
            <S.BarRow>
              <span>Value for you: {formatMoney(value.total)} a month</span>
              <S.BarTrack>
                <S.BarFill $pct={(value.total / barMax) * 100} />
              </S.BarTrack>
            </S.BarRow>
            <S.BarRow>
              <span>
                {planLabel} costs {formatMoney(selectedQuote.monthlyTotal)} a month
              </span>
              <S.BarTrack>
                <S.BarFill $muted $pct={(selectedQuote.monthlyTotal / barMax) * 100} />
              </S.BarTrack>
            </S.BarRow>
            <S.Result>
              {value.net > 0 ? (
                <>
                  <strong>You come out ahead by {formatMoney(value.net)} a month</strong>
                  On your numbers, {planLabel} returns about {value.multiple} times what it costs.
                </>
              ) : (
                <>
                  <strong>Not there yet on these numbers</strong>
                  Try a higher job value or more saved hours to see where {planLabel} pays for itself.
                </>
              )}
            </S.Result>
          </S.Bars>
        </S.CalcGrid>
      </S.Section>

      <S.Band>
        <S.BandTitle>Spend less time on paperwork. Spend more time on paid jobs.</S.BandTitle>
        <S.BandGrid>
          {BAND_CARDS.map((card) => (
            <S.BandCard key={card.title}>
              <S.BandCardTitle>{card.title}</S.BandCardTitle>
              <S.BandCardText>{card.text}</S.BandCardText>
            </S.BandCard>
          ))}
        </S.BandGrid>
      </S.Band>

      <S.Section>
        <S.SectionTitle>How WorkFloow helps you win work and save time</S.SectionTitle>
        <S.BenefitGrid>
          {BENEFITS.map((benefit) => (
            <S.Benefit key={benefit.text}>
              <S.BenefitText>{benefit.text}</S.BenefitText>
              <S.PlanTag>{benefit.plan}</S.PlanTag>
            </S.Benefit>
          ))}
        </S.BenefitGrid>
      </S.Section>

      <S.AppSection>
        <S.AppText>
          <S.SectionTitle>Your field team works from their phone</S.SectionTitle>
          <S.SectionLead>
            Every person you add can use the WorkFloow mobile app on site. Ask your team to download it and sign in with
            the invite you send them.
          </S.SectionLead>
        </S.AppText>
        <S.AppButtons>
          <S.StoreLink href={APP_STORE_URL} target="_blank" rel="noopener noreferrer">
            <AppleIcon aria-hidden="true" />
            <span>
              <small>Download on the</small>
              App Store (iPhone)
            </span>
          </S.StoreLink>
          <S.StoreLink href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">
            <AndroidIcon aria-hidden="true" />
            <span>
              <small>Get it on</small>
              Google Play (Android)
            </span>
          </S.StoreLink>
        </S.AppButtons>
      </S.AppSection>

      <S.Custom>
        <S.CustomText>
          <S.CustomTitle>Custom plan</S.CustomTitle>
          <S.CustomLead>
            For businesses with more than 200 jobs a month or a team of {CUSTOM_PLAN_FROM_HEADCOUNT} or more, or if you want WorkFloow to work exactly
            the way you do. Tell us what you need and we will reply with a plan and a price.
          </S.CustomLead>
          <S.CustomList>
            {CUSTOM_PLAN_OFFERS.map((offer) => (
              <li key={offer.title}>
                <strong>{offer.title}</strong>
                <span>{offer.text}</span>
              </li>
            ))}
          </S.CustomList>
        </S.CustomText>
        <S.CustomAction>
          <S.CustomButton href={customPlanMailto} onClick={handleEmailClick}>
            Email us about a custom plan
          </S.CustomButton>
          <S.CustomCopy type="button" onClick={() => void handleCopyEmail()}>
            Copy email address
          </S.CustomCopy>
          <S.CustomFine>
            Or write to <strong>{SUPPORT_EMAIL}</strong> from any email account. Tell us your business name, number of
            people, jobs a month and what you need.
          </S.CustomFine>
        </S.CustomAction>
      </S.Custom>

      <Dialog open={confirmPlanChange} onClose={() => !changingPlan && setConfirmPlanChange(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Switch to {planLabel}?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Your plan changes right away. Paddle charges or credits the difference for the rest of this billing period
            to your saved payment method. Your extra seats and storage carry over.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmPlanChange(false)} disabled={changingPlan}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleChangePlan} disabled={changingPlan}>
            {changingPlan ? 'Switching...' : `Switch to ${planLabel}`}
          </Button>
        </DialogActions>
      </Dialog>
    </S.PageWrapper>
  );
};
