import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useMediaQuery, useTheme } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { LoadFailed } from '../../../../components/UI/LoadFailed';
import { Loader } from '../../../../components/UI/Loader';
import { useCurrency } from '../../../../contexts/CurrencyContext';
import { queries } from '../../../../services/queries';
import { getInitials } from '../../../../utils/getInitials';
import { Nothing, SearchBox, Top } from '../../../jobs/components/AllJobs/AllJobs.styles';
import { Field, MainButton, Page, QuietButton, Title } from '../../../jobs/components/JobOverview/JobOverview.styles';
import { faceColor } from '../../../jobs/components/JobOverview/people';
import { InvoicePaper } from './InvoicePaper';
import { MonthLine } from './MonthLine';
import { billsOf, dueOf, isDue, isFound, monthsOf, paramsFrom, sumOf, viewFrom, type Bill, type Due, type View } from './invoiceRules';
import * as S from './InvoiceDesk.styles';

const AT_FIRST = 48;
const NONE: never[] = [];
/** The same colour for the same name, every time */
const colorOf = (name: string) => faceColor(name ? [...name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) : -1);

/** Every invoice of the company, as papers on a desk. */
export const InvoiceDesk: React.FC = () => {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  const navigate = useNavigate();
  const { formatCurrency } = useCurrency();
  const [params, setParams] = useSearchParams();
  const view = useMemo(() => viewFrom(params), [params]);
  const [now] = useState(Date.now);
  const [limit, setLimit] = useState(AT_FIRST);
  const [openId, setOpenId] = useState<number | null>(null);

  const invoices = useQuery(queries.invoices());
  const wanted = Boolean(invoices.data?.length);
  // An invoice only knows its estimate; the job knows whose it is
  const jobs = useQuery({ ...queries.jobsNotArchived(), enabled: wanted });
  const known = useMemo(() => new Set((jobs.data ?? NONE).map((job) => job.estimateId)), [jobs.data]);
  const someMissing = Boolean(jobs.data && invoices.data?.some((invoice) => !known.has(invoice.estimateId)));
  const archived = useQuery({ ...queries.jobList('archived'), enabled: someMissing });
  const naming = jobs.isLoading || archived.isLoading;

  const bills = useMemo(() => billsOf(invoices.data ?? NONE, [...(jobs.data ?? NONE), ...(archived.data ?? NONE)]), [invoices.data, jobs.data, archived.data]);
  const found = useMemo(() => bills.filter((bill) => isFound(bill, view.search)), [bills, view.search]);
  const months = useMemo(() => monthsOf(found, now), [found, now]);
  const shown = useMemo(() => found.filter((bill) => (!view.month || bill.month === view.month) && (!view.due || isDue(bill, view.due, now))), [found, view.month, view.due, now]);

  const money = useCallback((value: number) => formatCurrency(value).replace(/([.,])00$/, ''), [formatCurrency]);
  const change = (some: Partial<View>) => {
    setParams(paramsFrom({ ...view, ...some }), { replace: true });
    setLimit(AT_FIRST);
  };

  const at = shown.findIndex(({ id }) => id === openId);
  const turn = (by: 1 | -1) => setOpenId(shown[(at + by + shown.length) % shown.length].id);
  // Papers come in one after the other only the first time
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (!bills.length) return;
    const timer = setTimeout(() => setSettled(true), 900);
    return () => clearTimeout(timer);
  }, [bills.length]);

  const monthName = months.find(({ key }) => key === view.month)?.name;
  const total = (
    <S.Total aria-live="polite">
      <b>{money(sumOf(shown))}</b> in {shown.length === 1 ? '1 invoice' : `${shown.length} invoices`}
      {!phone && [monthName && ` from ${monthName}`, view.due === 'soon' && ', due in the next 7 days', view.due === 'passed' && ', due date passed', ', with VAT'].filter(Boolean).join('')}
    </S.Total>
  );
  const dueButtons = (
    <S.DueRow role="group" aria-label="When it is due">
      {(
        [
          ['soon', 'Due in 7 days'],
          ['passed', phone ? 'Date passed' : 'Due date passed'],
        ] as [Due, string][]
      ).map(([due, name]) => (
        <S.DueButton key={due} $on={view.due === due} aria-pressed={view.due === due} onClick={() => change({ due: view.due === due ? undefined : due })}>
          {name}
          <small>{found.filter((bill) => (!view.month || bill.month === view.month) && isDue(bill, due, now)).length}</small>
        </S.DueButton>
      ))}
    </S.DueRow>
  );

  const nameOf = ({ customer, job }: Bill) => customer || (naming ? '' : job ? 'No customer' : jobs.isError ? 'Name not loaded' : 'Job not found');

  return (
    <Page>
      <Top>
        <Title>Invoices</Title>
        <SearchBox>
          <SearchRoundedIcon />
          <Field type="search" value={view.search} maxLength={100} placeholder={phone ? 'Find an invoice' : 'Customer, number, job or work'} aria-label="Find an invoice" onChange={(event) => change({ search: event.target.value })} />
        </SearchBox>
      </Top>

      {invoices.isLoading ? (
        <Loader size={36} centered minHeight="360px" />
      ) : invoices.isError && !invoices.data ? (
        <LoadFailed what="your invoices" onRetry={() => void invoices.refetch()} />
      ) : !bills.length ? (
        <Nothing style={{ marginTop: 24 }}>
          <h3>No invoices yet</h3>
          <p>Make one from a job’s estimate, and it shows up here.</p>
          <MainButton onClick={() => navigate('/company/jobs')}>See your jobs</MainButton>
        </Nothing>
      ) : (
        <>
          <MonthLine months={months} month={view.month} phone={phone} money={money} total={total} onPick={(month) => change({ month })} />
          {phone ? (
            dueButtons
          ) : (
            <S.TotalRow>
              {total}
              {dueButtons}
            </S.TotalRow>
          )}

          {shown.length ? (
            <S.Desk>
              {shown.slice(0, limit).map((bill, index) => {
                const { id, number, customer, total: sum, lines } = bill;
                const due = dueOf(bill, now);
                const name = nameOf(bill);
                return (
                  <li key={id}>
                    <S.Sheet aria-haspopup="dialog" aria-label={`Invoice ${number}, ${name}, ${money(sum)}, ${due.text}`} style={{ animationDelay: settled ? '0s' : `${Math.min(index, 12) * 35}ms` }} onClick={() => setOpenId(id)}>
                      <span className="head">
                        <S.Face $color={colorOf(customer)}>{customer ? getInitials(customer, '') : naming ? '' : '–'}</S.Face>
                        <span className="number">{number}</span>
                      </span>
                      <span className="sum">{money(sum)}</span>
                      <span className="who">{name || <S.Waiting />}</span>
                      <span className="lines">
                        {lines.slice(0, 2).map((item) => (
                          <span key={item.key}>{item.name}</span>
                        ))}
                      </span>
                      <span className={due.soon ? 'due soon' : 'due'}>{due.text}</span>
                    </S.Sheet>
                  </li>
                );
              })}
            </S.Desk>
          ) : (
            <Nothing style={{ marginTop: 18 }}>
              <h3>No invoice here</h3>
              <p>Try another word or another month, or show them all again.</p>
              <QuietButton onClick={() => setParams({}, { replace: true })}>Show all invoices</QuietButton>
            </Nothing>
          )}
          {shown.length > limit && (
            <S.More>
              <QuietButton onClick={() => setLimit(limit + AT_FIRST)}>Show more ({shown.length - limit} left)</QuietButton>
            </S.More>
          )}
        </>
      )}

      <InvoicePaper bill={shown[at] ?? null} now={now} money={money} canTurn={shown.length > 1} onTurn={turn} onClose={() => setOpenId(null)} />
    </Page>
  );
};
