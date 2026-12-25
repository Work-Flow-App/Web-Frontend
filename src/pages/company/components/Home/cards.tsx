import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { queries } from '../../../../services/queries';
import type { CardId } from '../../dashboardPreferences';
import { CompanyAnnouncementsWidget } from '../Dashboard';
import { Bars, ShareBars } from './charts';
import { addedByDay, averageByMonth, bestAreas, bestCustomers, bestWork, count, invoicedByMonth, nextDays } from './homeRules';
import { FlowBoard } from './Flow';
import { Invoiced, MoneyYear, Quotes } from './MoneyParts';
import { BusyDays, FromNewest } from './boxes';
import { LoadFailed, Loading } from './homeParts';
import type { HomeData } from './useHome';
import { useMoney } from './useMoney';
import * as S from './Home.styles';

const NEWS = 2;
const RED = '#D13A2C';
const AMBER = '#F0A52B';
const GREEN = '#5C9110';

const News: React.FC = () => {
  const navigate = useNavigate();
  const posts = useQuery(queries.companyPosts(NEWS));
  return <S.Frameless><CompanyAnnouncementsWidget posts={(posts.data ?? []).slice(0, NEWS)} loading={posts.isLoading} onViewAllAnnouncements={() => navigate('/company/profile?tab=posts')} /></S.Frameless>;
};

const Month: React.FC<{ home: HomeData; now: Date }> = ({ home, now }) => {
  const say = useMoney();
  const invoices = useQuery(queries.invoices());
  if (invoices.isLoading || !home.jobs) return <Loading rows={3} />;
  const months = invoicedByMonth(invoices.data ?? [], now);
  const at = now.getMonth();
  const last = dayjs(now).date(1).subtract(1, 'month');
  const added = (month: dayjs.Dayjs) => home.jobs!.filter((job) => job.createdAt && dayjs(job.createdAt).isSame(month, 'month')).length;
  const average = averageByMonth(home.jobs, now, 2);
  const rows = [
    { name: 'Invoiced', now: months[at].now, before: at ? months[at - 1].now : invoicedByMonth(invoices.data ?? [], last.toDate())[11].now, say },
    { name: 'Jobs added', now: added(dayjs(now)), before: added(last), say: String },
    { name: 'Average job', now: average[1].value, before: average[0].value, say },
  ];
  return (
    <S.Months>
      {rows.map((row) => (
        <div key={row.name}>
          <h3>{row.name}</h3>
          <p>{row.say(row.now)}</p>
          <span className={row.now > row.before ? 'good' : undefined}>{row.now === row.before ? 'Same as' : `${row.say(Math.abs(row.now - row.before))} ${row.now > row.before ? 'more than' : 'less than'}`} {last.format('MMMM')}</span>
        </div>
      ))}
    </S.Months>
  );
};

const MoneyRoad: React.FC<{ home: HomeData; onInvoice: () => void; onWorker: () => void }> = ({ home, onInvoice, onWorker }) => {
  const navigate = useNavigate();
  const say = useMoney();
  const { stats, money } = home;
  if (!stats || !money) return home.failed.length ? <LoadFailed /> : <Loading rows={3} />;
  const nobody = home.missing.filter((one) => one.what === 'Nobody is going').length;
  const late = home.stages.reduce((sum, stage) => sum + stage.late, 0);
  const stops = [
    { name: 'New', big: String(stats.newJobs ?? 0), small: nobody ? `${nobody} with nobody` : 'Not started', light: nobody ? RED : GREEN, button: nobody ? 'Choose a worker' : 'See new jobs', go: nobody ? onWorker : () => navigate('/company/jobs?status=NEW') },
    { name: 'Waiting for a yes', big: say(money.waitingApprovalValue ?? 0), small: 'Sent to customers', light: money.waitingApprovalValue ? AMBER : GREEN, button: 'See jobs', go: () => navigate('/company/jobs') },
    { name: 'Doing now', big: String(stats.inProgress ?? 0), small: late ? `${late} late` : 'On time', light: late ? RED : GREEN, button: 'See them', go: () => navigate('/company/jobs?status=IN_PROGRESS') },
    { name: 'Ready to invoice', big: say(money.approvedValue ?? 0), small: money.approvedValue ? 'Waiting for you' : 'Nothing waiting', light: money.approvedValue ? AMBER : GREEN, button: 'Make an invoice', go: onInvoice },
    { name: 'Invoiced', big: say(money.invoicedValue ?? 0), small: 'All sent', light: GREEN, button: 'See finished jobs', go: () => navigate('/company/jobs?tab=completed') },
  ];
  return (
    <S.Road>
      {stops.map((stop) => (
        <li key={stop.name}>
          <h3><i style={{ background: stop.light }} />{stop.name}</h3>
          <p>{stop.big}</p>
          <small>{stop.small}</small>
          <S.Btn type="button" $look={stop.light === GREEN ? 'plain' : 'strong'} onClick={stop.go} sx={{ px: 1 }}>{stop.button}</S.Btn>
        </li>
      ))}
    </S.Road>
  );
};

const Heading: React.FC<{ title: string; say?: string; note?: string }> = ({ title, say, note }) => (
  <>
    <S.Title><h2>{title}</h2></S.Title>
    {say && <S.Say>{say}</S.Say>}
    {note && <S.Note sx={{ mt: 1, mb: 0 }}>{note}</S.Note>}
  </>
);

interface CardProps {
  id: CardId;
  home: HomeData;
  now: Date;
  short: boolean;
  onInvoice: () => void;
  onWorker: () => void;
}

/** What goes in each card someone can add. A card that isn't on the page asks for nothing. */
export const CardInside: React.FC<CardProps> = ({ id, home, now, short, onInvoice, onWorker }) => {
  const say = useMoney();
  const { jobs } = home;
  const waiting = home.failed.length ? <LoadFailed /> : <Loading />;
  if (id === 'money_invoiced') return <Invoiced now={now} short={short} />;
  if (id === 'money_quotes') return <Quotes money={home.money} failed={home.failed.length > 0} />;
  if (id === 'money_year') return <MoneyYear now={now} short={short} />;
  if (id === 'money_month') return <><Heading title="How this month is going" /><Month home={home} now={now} /></>;
  if (id === 'money_road') return <><Heading title="From new job to money" /><MoneyRoad home={home} onInvoice={onInvoice} onWorker={onWorker} /></>;
  if (id === 'chart_flow') return <FlowBoard />;
  if (id === 'chart_news') return <News />;
  if (id === 'chart_days') return <BusyDays weeks={home.weeks} jobs={jobs} failed={home.failed.length > 0} />;
  if (!jobs) return waiting;

  if (id === 'money_week') {
    const days = nextDays(home.places ?? [], jobs, now);
    const total = days.reduce((sum, day) => sum + day.value, 0);
    const booked = days.reduce((sum, day) => sum + day.jobs, 0);
    return (
      <>
        <Heading title="The next 7 days" say={booked ? (total ? `${say(total)} booked` : `${count(booked, 'job')} booked`) : 'Nothing booked yet'} note={booked ? `${count(booked, 'job')} with a date` : 'Jobs show here once they have a date.'} />
        <Bars points={days.map((day) => ({ label: day.label, value: total ? day.value : day.jobs, note: day.jobs ? count(day.jobs, 'job') : 'Free' }))} say={total ? say : String} at={0} />
      </>
    );
  }
  if (id === 'chart_jobs') {
    const weeks = addedByDay(jobs, now, 8);
    const [before, last] = weeks.slice(-2);
    return (
      <>
        <Heading title="Jobs coming in" say={last.total === before.total ? 'The same as last week' : `${Math.abs(last.total - before.total)} ${last.total > before.total ? 'more' : 'fewer'} than last week`} note="Jobs added each week" />
        <Bars points={weeks.map((week) => {
          const [day, month] = week.label.split(' ');
          return { label: day, note: month, value: week.total };
        })} say={String} />
        <FromNewest jobs={jobs} />
      </>
    );
  }
  if (id === 'work_average') {
    const months = averageByMonth(jobs, now);
    const [before, last] = months.slice(-2);
    const change = last.value - before.value;
    return (
      <>
        <Heading title="Average job value" say={last.value ? `${say(last.value)} a job` : 'No priced jobs this month'} note={last.value && before.value ? (Math.round(change) ? `${say(Math.abs(change))} ${change > 0 ? 'more' : 'less'} than ${dayjs(now).date(1).subtract(1, 'month').format('MMMM')}` : 'The same as last month') : undefined} />
        <Bars points={months} say={say} />
        <FromNewest jobs={jobs} />
      </>
    );
  }

  const shares = id === 'work_customers' ? bestCustomers(jobs) : id === 'work_kinds' ? bestWork(jobs) : bestAreas(jobs);
  const [title, brings, empty] = {
    work_customers: ['Best customers', 'brings the most', 'Add prices to your jobs to see who brings the most work.'],
    work_kinds: ['Best kind of work', 'brings the most', 'Add prices to your jobs to see which work pays best.'],
    work_areas: ['Where your work is', 'is your busiest area', 'Add addresses to your jobs to see where your work is.'],
  }[id];
  return (
    <>
      <Heading title={title} say={shares.length ? `${shares[0].name} ${brings}` : undefined} />
      {shares.length ? <ShareBars shares={shares} by={id === 'work_areas' ? 'jobs' : 'value'} say={say} /> : <S.Empty>{empty}</S.Empty>}
      <FromNewest jobs={jobs} />
    </>
  );
};
