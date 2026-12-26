import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { queries } from '../../../../services/queries';
import type { HomeData } from './useHome';
import { PairBars, PairLines, MoneyRiver } from './charts';
import { invoicedByMonth, invoicedThisMonth, runningTotal } from './homeRules';
import { Compared, LoadFailed, Loading } from './homeParts';
import { useMoney } from './useMoney';
import * as S from './Home.styles';

/** Asked for once, when something that needs it is first opened */
const useInvoices = () => useQuery(queries.invoices());

/** "£1,100 more than last year" */
const difference = (now: number, before: number, than: string, say: (value: number) => string) =>
  now === before ? `The same as ${than}` : `${say(Math.abs(now - before))} ${now > before ? 'more' : 'less'} than ${than}`;

export const Invoiced: React.FC<{ now: Date; short?: boolean; more?: boolean }> = ({ now, short, more }) => {
  const say = useMoney();
  const invoices = useInvoices();
  const [month, setMonth] = useState(false);
  const year = useMemo(() => invoicedByMonth(invoices.data ?? [], now), [invoices.data, now]);
  const weeks = useMemo(() => invoicedThisMonth(invoices.data ?? [], now), [invoices.data, now]);
  // Against the same months of last year, not against a whole year
  const soFar = year.filter((pair) => !pair.ahead);
  const pairs = month ? weeks : year;
  const counted = month ? weeks.filter((pair) => !pair.ahead) : soFar;
  const sum = (key: 'now' | 'before') => counted.reduce((total, pair) => total + pair[key], 0);
  return (
    <>
      <S.Title sx={{ alignItems: 'center' }}>
        <h2>Money invoiced</h2>
        <S.Switch role="group" aria-label="Compare by">
          <S.SwitchButton type="button" $on={!month} aria-pressed={!month} onClick={() => setMonth(false)}>Year</S.SwitchButton>
          <S.SwitchButton type="button" $on={month} aria-pressed={month} onClick={() => setMonth(true)}>Month</S.SwitchButton>
        </S.Switch>
      </S.Title>
      {invoices.isLoading ? <Loading /> : invoices.isError && !invoices.data ? <LoadFailed onRetry={() => void invoices.refetch()} /> : !invoices.data?.length ? (
        <S.Empty>No invoices yet. When you make one, you will see each month here next to last year.</S.Empty>
      ) : (
        <>
          <S.Say>{difference(sum('now'), sum('before'), month ? 'last month' : 'last year', say)}</S.Say>
          <PairBars key={String(month)} pairs={pairs} names={month ? ['This month', 'Last month'] : ['This year', 'Last year']} say={say} short={short && !month} />
          {more && <Compared title={month ? 'The month so far' : 'The year so far'} now={sum('now')} before={sum('before')} nowText={`${say(sum('now'))} ${month ? 'this month' : 'this year'}`} beforeText={`${say(sum('before'))} by now ${month ? 'last month' : 'last year'}`} />}
        </>
      )}
    </>
  );
};

export const MoneyYear: React.FC<{ now: Date; short?: boolean }> = ({ now, short }) => {
  const say = useMoney();
  const invoices = useInvoices();
  const pairs = useMemo(() => runningTotal(invoicedByMonth(invoices.data ?? [], now)), [invoices.data, now]);
  const today = [...pairs].reverse().find((pair) => !pair.ahead) ?? pairs[0];
  return (
    <>
      <S.Title><h2>Money through the year</h2></S.Title>
      {invoices.isLoading ? <Loading /> : invoices.isError && !invoices.data ? <LoadFailed onRetry={() => void invoices.refetch()} /> : !invoices.data?.length ? (
        <S.Empty>No invoices yet. This adds up your invoices as the year goes on.</S.Empty>
      ) : (
        <>
          <S.Say>{difference(today.now, today.before, 'last year', say)}</S.Say>
          <PairLines pairs={pairs} names={['This year', 'Last year']} say={say} short={short} />
        </>
      )}
    </>
  );
};

export const Quotes: React.FC<{ money: HomeData['money']; failed: boolean }> = ({ money, failed }) => {
  const say = useMoney();
  if (!money) return failed ? <LoadFailed /> : <Loading />;
  const parts = [
    { label: 'Waiting for a yes', value: money.waitingApprovalValue ?? 0 },
    { label: 'Ready to invoice', value: money.approvedValue ?? 0 },
    { label: 'Invoiced', value: money.invoicedValue ?? 0 },
  ];
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  return (
    <>
      <S.Title sx={{ mb: 0.5, '&& h2': { color: '#C5CBC7', fontSize: '1.0625rem', fontWeight: 600 } }}><h2>All your quotes</h2></S.Title>
      <S.Say sx={{ '&&': { mt: 0, fontSize: 'clamp(2.75rem, 9cqi, 3.75rem)', lineHeight: 1 } }}>{say(total)}</S.Say>
      {total > 0 ? <MoneyRiver parts={parts} say={say} /> : <S.Empty sx={{ '&&': { mt: 2, backgroundColor: 'rgba(255,255,255,.07)', color: '#fff' } }}>No quotes with a price yet. Add one on a job’s Estimate page.</S.Empty>}
    </>
  );
};
