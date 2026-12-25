import React from 'react';
import { Button } from '../../../../../components/UI/Button';
import { Skeleton } from '@mui/material';
import { rem } from '../../../../../components/UI/Typography/utility';
import * as S from './DashboardHeader.styles';
import { WatchFace } from './WatchFace';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import { getInitials } from '../../../../../utils/getInitials';
import { useCurrentMinute } from '../../../../../hooks/useCurrentMinute';
import { useTimeFormatPreference } from '../../../../../hooks/useTimeFormatPreference';

interface DashboardHeaderProps {
  companyName?: string;
  logoUrl?: string;
  loading?: boolean;
  onCustomizeClick: () => void;
  onNewJobClick: () => void;
  onProfileClick: () => void;
}

const greeting = (date: Date) => {
  const h = date.getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
};

/**
 * Compact page header that replaces the large HeaderBanner. It still shows the
 * company's own logo and name from their company page, so owners see their brand
 * every day, but takes far less space. Clicking the logo opens the company page.
 */
export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  companyName,
  logoUrl,
  loading,
  onCustomizeClick,
  onNewJobClick,
  onProfileClick,
}) => {
  const now = useCurrentMinute();
  const [is24Hour, setIs24Hour] = useTimeFormatPreference();
  const time = now.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: !is24Hour });
  const [digits, period] = time.split(/\s/);

  return (
  <S.Header>
    <S.Identity onClick={onProfileClick} aria-label="Open your company page">
      {loading ? (
        <Skeleton variant="rounded" width={S.LOGO_SIZE} height={S.LOGO_SIZE} sx={{ borderRadius: rem(14) }} />
      ) : (
        <S.Logo
          src={logoUrl || undefined}
          alt={companyName ? `${companyName} logo` : 'Company logo'}
          variant="rounded"
          $hasImage={Boolean(logoUrl)}
        >
          {getInitials(companyName, 'W')}
        </S.Logo>
      )}
      <S.Text>
        <S.Greeting>
          {greeting(now)}
          <S.PhoneTime>, it&apos;s {time}</S.PhoneTime>
        </S.Greeting>
        <S.CompanyName>{loading ? <Skeleton width={220} /> : companyName || 'Dashboard'}</S.CompanyName>
      </S.Text>
    </S.Identity>
    <S.Clock
      onClick={() => setIs24Hour(!is24Hour)}
      title={is24Hour ? 'Switch to 12-hour time' : 'Switch to 24-hour time'}
    >
      <WatchFace now={now} />
      <S.ClockText>
        <S.ClockTime>
          {digits}
          {period && <S.ClockPeriod>{period}</S.ClockPeriod>}
        </S.ClockTime>
        <S.ClockDate>{now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</S.ClockDate>
      </S.ClockText>
    </S.Clock>
    <S.Buttons>
      <Button variant="outlined" size="medium" startIcon={<TuneRoundedIcon />} onClick={onCustomizeClick}>
        Customize
      </Button>
      <Button variant="contained" size="medium" startIcon={<AddRoundedIcon />} onClick={onNewJobClick}>
        New job
      </Button>
    </S.Buttons>
  </S.Header>
  );
};
