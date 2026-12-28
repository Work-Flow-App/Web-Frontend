import React, { useEffect, useState } from 'react';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import type { EstimateResponse } from '../../../../services/api';
import { estimateService } from '../../../../services/api';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { SidePanel } from '../JobOverview/SidePanel';
import { useMoney } from '../../../../hooks/useMoney';
import { Card, Label } from '../JobOverview/JobOverview.styles';
import { Field, MainButton, TextField } from '../../../../components/UI/PageParts/PageParts.styles';
import { localDateString } from '../JobDetailsTabs/tabs/invoiceRules';
import { dateText, dayFromNow, stateOf, totalsOf } from './estimate';
import { DueChoice } from './DueChoice';
import * as S from './JobEstimate.styles';

interface PdfPanelProps {
  estimate: EstimateResponse;
  onClose: () => void;
  /** Made; the page should load the estimate again */
  onMade: () => void;
}

/** Makes an estimate PDF to send for approval. */
export const PdfPanel: React.FC<PdfPanelProps> = ({ estimate, onClose, onMade }) => {
  const money = useMoney();
  const { showSuccess, showError } = useSnackbar();
  const [shown, setShown] = useState(false);
  useEffect(() => setShown(true), []);

  // Kept as it was when the panel opened, so nothing moves under the pointer
  const [items] = useState(() => {
    return (estimate.lineItems ?? []).filter((item) => stateOf(item) !== 'INVOICED').sort((a, b) => Number(stateOf(b) === 'AVAILABLE') - Number(stateOf(a) === 'AVAILABLE'));
  });
  const [chosen, setChosen] = useState(() => {
    const unsent = items.filter((item) => stateOf(item) === 'AVAILABLE');
    return new Set((unsent.length ? unsent : items).map((item) => item.id));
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
    : date && date < today
      ? "The date can't be in the past."
      : '';

  const make = async () => {
    if (making) return;
    setTried(true);
    if (problem) return;
    setMaking(true);
    try {
      const { data } = await estimateService.generateEstimateDocument(estimate.id!, {
        lineItemIds: picked.map((item) => item.id!),
        reference: reference.trim() || undefined,
        validUntil: date || undefined,
        // Sent when empty too: without it the server prints the note meant for the invoice
        notes: note.trim(),
      });
      if (data?.presignedUrl) window.open(data.presignedUrl, '_blank', 'noopener,noreferrer');
      showSuccess('Estimate PDF made');
      onMade();
    } catch (error) {
      showError(extractErrorMessage(error, "The PDF wasn't made. Try again."));
      setMaking(false);
    }
  };

  return (
    <SidePanel open={shown} title="Make estimate PDF" onClose={() => !making && onClose()}>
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
        <Label as="div" role="group" aria-label="Valid until">
          {date ? `Valid until ${dateText(date)}` : 'No end date'}
          <DueChoice days={[['30 days', dayFromNow(30)], ['60 days', dayFromNow(60)], ['No end date', '']]} value={date} onChange={setDate} />
        </Label>
        <Label>
          Reference, if you need one
          <Field maxLength={100} value={reference} placeholder="For example, claim number" onChange={(e) => setReference(e.target.value)} />
        </Label>
        <Label>
          Note on the estimate
          <TextField maxLength={500} value={note} placeholder="Anything the customer should know" onChange={(e) => setNote(e.target.value)} />
        </Label>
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
            {making ? 'Making the PDF' : 'Make PDF'}
          </MainButton>
        </S.Sum>
        {tried && problem && <S.Problem role="alert">{problem}</S.Problem>}
        <S.Note>This makes a PDF. You then send it to the customer yourself. Items not sent yet move to &quot;Waiting for approval&quot;.</S.Note>
      </S.Form>
    </SidePanel>
  );
};
