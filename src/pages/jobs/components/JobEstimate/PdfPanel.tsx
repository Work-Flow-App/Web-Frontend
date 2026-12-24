import React, { useEffect, useState } from 'react';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import type { EstimateResponse, JobResponse } from '../../../../services/api';
import { estimateService } from '../../../../services/api';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { SidePanel } from '../JobOverview/SidePanel';
import { useMoney } from '../JobOverview/useMoney';
import { Card, Field, Label, MainButton, TextField } from '../JobOverview/JobOverview.styles';
import { hasBillTo, localDateString } from '../JobDetailsTabs/tabs/invoiceRules';
import { dateText, dayFromNow, stateOf, totalsOf } from './estimate';
import * as S from './JobEstimate.styles';

interface PdfPanelProps {
  kind: 'invoice' | 'estimate';
  estimate: EstimateResponse;
  job: JobResponse;
  onClose: () => void;
  /** Made; the page should load the estimate again */
  onMade: () => void;
}

/** Making an invoice from approved items, or an estimate PDF to send for approval. */
export const PdfPanel: React.FC<PdfPanelProps> = ({ kind, estimate, job, onClose, onMade }) => {
  const invoice = kind === 'invoice';
  const money = useMoney();
  const { showSuccess, showError } = useSnackbar();
  const [shown, setShown] = useState(false);
  useEffect(() => setShown(true), []);

  // Kept as it was when the panel opened, so nothing moves under the pointer
  const [items] = useState(() => {
    const all = estimate.lineItems ?? [];
    if (invoice) return all.filter((item) => stateOf(item) === 'APPROVED');
    return all.filter((item) => stateOf(item) !== 'INVOICED').sort((a, b) => Number(stateOf(b) === 'AVAILABLE') - Number(stateOf(a) === 'AVAILABLE'));
  });
  const [chosen, setChosen] = useState(() => {
    const unsent = items.filter((item) => stateOf(item) === 'AVAILABLE');
    return new Set((invoice || !unsent.length ? items : unsent).map((item) => item.id));
  });
  const [date, setDate] = useState(() => dayFromNow(30));
  const [reference, setReference] = useState('');
  const [note, setNote] = useState('');
  const [tried, setTried] = useState(false);
  const [making, setMaking] = useState(false);

  const picked = items.filter((item) => chosen.has(item.id));
  const sum = totalsOf(picked);
  const today = localDateString();
  const problem = !picked.length
    ? 'Choose at least one item.'
    : invoice && !hasBillTo(job)
      ? 'Add a customer or client to this job first. The invoice needs someone to bill.'
      : invoice && !date
        ? 'Choose when it is due.'
        : date && date < today
          ? "The date can't be in the past."
          : '';

  const make = async () => {
    if (making) return;
    setTried(true);
    if (problem) return;
    setMaking(true);
    const lineItemIds = picked.map((item) => item.id!);
    const shared = { lineItemIds, reference: reference.trim() || undefined };
    try {
      const { data } = invoice
        ? await estimateService.generateInvoice(estimate.id!, { ...shared, dueDate: date })
        : await estimateService.generateEstimateDocument(estimate.id!, { ...shared, validUntil: date || undefined, notes: note.trim() || undefined });
      if (data?.presignedUrl) window.open(data.presignedUrl, '_blank', 'noopener,noreferrer');
      showSuccess(invoice ? 'Invoice made' : 'Estimate PDF made');
      onMade();
    } catch (error) {
      showError(extractErrorMessage(error, `The ${invoice ? 'invoice' : 'PDF'} wasn't made. Try again.`));
      setMaking(false);
    }
  };

  const days: [string, string][] = invoice
    ? [['7 days', dayFromNow(7)], ['14 days', dayFromNow(14)], ['30 days', dayFromNow(30)]]
    : [['30 days', dayFromNow(30)], ['60 days', dayFromNow(60)], ['No end date', '']];

  return (
    <SidePanel open={shown} title={invoice ? 'Create invoice' : 'Make estimate PDF'} onClose={() => !making && onClose()}>
      <S.Form as="div">
        <Card role="group" aria-label="Items to include">
          {items.map((item) => (
            <S.Pick
              key={item.id}
              role="checkbox"
              aria-checked={chosen.has(item.id)}
              onClick={() => {
                const next = new Set(chosen);
                if (!next.delete(item.id)) next.add(item.id);
                setChosen(next);
              }}
            >
              <span className="box">{chosen.has(item.id) && <CheckRoundedIcon sx={{ fontSize: 19 }} />}</span>
              <span className="name">{item.productDescription || item.productCode}</span>
              <span className="sum">{money(item.netAmount)}</span>
            </S.Pick>
          ))}
        </Card>
        <Label as="div" role="group" aria-label={invoice ? 'Due date' : 'Valid until'}>
          {invoice ? `Due ${dateText(date)}` : date ? `Valid until ${dateText(date)}` : 'No end date'}
          <S.Choices>
            {days.map(([label, value]) => (
              <S.Choice key={label} $on={date === value} aria-pressed={date === value} onClick={() => setDate(value)}>
                {label}
              </S.Choice>
            ))}
          </S.Choices>
          <Field type="date" aria-label="Or choose a date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
        </Label>
        <Label>
          Reference, if you need one
          <Field maxLength={100} value={reference} placeholder="For example, claim number" onChange={(e) => setReference(e.target.value)} />
        </Label>
        {!invoice && (
          <Label>
            Note on the estimate
            <TextField maxLength={500} value={note} placeholder="Anything the customer should know" onChange={(e) => setNote(e.target.value)} />
          </Label>
        )}
        <S.Sum>
          <div>
            <span>Before VAT</span>
            {money(sum.net)}
          </div>
          <div>
            <span>VAT</span>
            {money(sum.vat)}
          </div>
          <div className="total">
            <span>Total</span>
            <strong>{money(sum.gross)}</strong>
          </div>
          <MainButton aria-disabled={making} onClick={make}>
            {making ? 'Making the PDF' : invoice ? 'Create invoice' : 'Make PDF'}
          </MainButton>
        </S.Sum>
        {tried && problem && <S.Problem role="alert">{problem}</S.Problem>}
        <S.Note>
          This makes a PDF. You then send it to the customer yourself.
          {invoice ? " Items on an invoice can't be changed afterwards." : ' Items not sent yet move to "Waiting for approval".'}
        </S.Note>
      </S.Form>
    </SidePanel>
  );
};
