import React, { useState } from 'react';
import { Dialog, useMediaQuery, useTheme } from '@mui/material';
import { Link } from 'react-router-dom';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import { useQuery } from '@tanstack/react-query';
import type { ClientResponse, CustomerResponse, EstimateResponse, InvoiceResponse, JobResponse } from '../../../../services/api';
import { estimateService } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { isApproved, localDateString } from '../JobDetailsTabs/tabs/invoiceRules';
import { Field } from '../../../../components/UI/PageParts/PageParts.styles';
import { useMoney } from '../../../../hooks/useMoney';
import { DueChoice } from './DueChoice';
import { InvoicePdf } from './InvoicePdf';
import { dayFromNow, totalsOf } from './estimate';
import { SENTENCES, bankLines, billToOf, choiceFrom, invoiceProblem, lastTicked, noteOf, rememberTicked } from './invoiceNote';
import { Problem } from './JobEstimate.styles';
import * as S from './InvoiceMaker.styles';

interface InvoiceMakerProps {
  estimate: EstimateResponse;
  job: JobResponse;
  customer: CustomerResponse | null;
  client: ClientResponse | null;
  onClose: () => void;
  /** Made; the page should load the estimate again. The window stays open to show the PDF. */
  onMade: () => void;
}

/** Makes an invoice from the approved items: tick what it says and watch the PDF change. */
export const InvoiceMaker: React.FC<InvoiceMakerProps> = ({ estimate, job, customer, client, onClose, onMade }) => {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'), { noSsr: true });
  const money = useMoney();
  const { showError } = useSnackbar();
  const { data: company } = useQuery(queries.companyProfile());

  // Kept as it was when the window opened, so nothing moves under the pointer
  const [items] = useState(() => (estimate.lineItems ?? []).filter(isApproved));
  const [chosen, setChosen] = useState(() => new Set(items.map((item) => item.id)));
  // A note this job already has comes first, because the server prints it
  const [choice, setChoice] = useState(() => (estimate.notes ? choiceFrom(estimate.notes) : { ticked: lastTicked(job.companyId), own: '' }));
  const [savedNote, setSavedNote] = useState(estimate.notes ?? '');
  const [due, setDue] = useState(() => dayFromNow(30));
  const [reference, setReference] = useState('');
  const [tried, setTried] = useState(false);
  const [making, setMaking] = useState(false);
  const [made, setMade] = useState<InvoiceResponse | null>(null);
  const [looking, setLooking] = useState(false);

  const note = noteOf(choice);
  const picked = items.filter((item) => chosen.has(item.id));
  const billTo = billToOf(job, customer, client);
  const who = billTo.name || 'this job';
  const problem = invoiceProblem({ job, items: picked.length, due, today: localDateString(), note });

  const make = async () => {
    if (making) return;
    setTried(true);
    if (problem) return;
    setMaking(true);
    try {
      // The PDF prints the note that is saved with the estimate, so that goes first
      if (note !== savedNote) {
        await estimateService.updateNote(estimate.id!, note);
        setSavedNote(note);
      }
      const { data } = await estimateService.generateInvoice(estimate.id!, { lineItemIds: picked.map((item) => item.id!), dueDate: due, reference: reference.trim() || undefined });
      rememberTicked(choice.ticked, job.companyId);
      setMade(data);
      onMade();
    } catch (error) {
      showError(extractErrorMessage(error, "The invoice wasn't made. Try again."));
    } finally {
      setMaking(false);
    }
  };

  const close = () => !making && onClose();
  const pdf = (
    <InvoicePdf
      company={company}
      billTo={billTo}
      items={items}
      chosen={chosen}
      due={due}
      reference={reference.trim()}
      note={note}
      noteKey={choice.ticked.join()}
      number={made?.invoiceNumber}
      onToggle={
        made || making
          ? undefined
          : (id) => {
              const next = new Set(chosen);
              if (!next.delete(id)) next.add(id);
              setChosen(next);
            }
      }
    />
  );

  const create = (
    <S.Create aria-disabled={making || !picked.length} onClick={make}>
      {making ? 'Making the invoice' : picked.length ? `Create invoice, ${money(totalsOf(picked).gross)}` : 'Tick at least one item'}
    </S.Create>
  );
  const wrong = tried && problem && <Problem role="alert">{problem}</Problem>;

  const form = (
    <S.Left>
      <S.Title id="invoice-maker">Invoice for {who}</S.Title>
      <S.Parts>
        <S.Part role="group" aria-labelledby="invoice-note">
          <h2 id="invoice-note">What should it say at the bottom?</h2>
          {SENTENCES.map(({ id, text }) => {
            const on = choice.ticked.includes(id);
            return (
              <S.Sentence key={id} $on={on} role="checkbox" aria-checked={on} onClick={() => setChoice({ ...choice, ticked: on ? choice.ticked.filter((one) => one !== id) : [...choice.ticked, id] })}>
                <span className="dot">{on && <CheckRoundedIcon />}</span>
                {text}
              </S.Sentence>
            );
          })}
          <S.Own aria-label="Your own words" placeholder="Or add your own words" maxLength={500} value={choice.own} onChange={(event) => setChoice({ ...choice, own: event.target.value })} />
        </S.Part>
        <S.Part role="group" aria-labelledby="invoice-due">
          <h2 id="invoice-due">Due in</h2>
          <DueChoice days={[7, 14, 30].map((days) => [`${days} days`, dayFromNow(days)])} value={due} onChange={setDue} />
          <Field aria-label="Reference, if you need one" placeholder="Reference, if you need one" maxLength={100} value={reference} onChange={(event) => setReference(event.target.value)} />
          {!phone && (
            <>
              {wrong}
              {create}
            </>
          )}
          <S.Small>You get a PDF to send yourself. It can&apos;t be changed afterwards.</S.Small>
          {company && !bankLines(company).length && (
            <S.Small>
              Your bank details aren&apos;t on it yet. <Link to="/company/profile">Add them on your Company page</Link>
            </S.Small>
          )}
        </S.Part>
      </S.Parts>
    </S.Left>
  );

  const ready = (
    <S.Left>
      <S.Ready role="status">
        <span className="tick">
          <CheckRoundedIcon />
        </span>
        <S.Title id="invoice-maker">Ready to send to {who}</S.Title>
        <p>Open the PDF, then send it by email or message.</p>
        <S.Create
          onClick={() => {
            if (made?.presignedUrl) window.open(made.presignedUrl, '_blank', 'noopener,noreferrer');
            else showError("Couldn't open the PDF. You find it under Invoices.");
          }}
        >
          <OpenInNewRoundedIcon />
          Open PDF
        </S.Create>
        {phone && <S.Done onClick={() => setLooking(true)}>See the invoice</S.Done>}
        <S.Done onClick={onClose}>Close</S.Done>
      </S.Ready>
    </S.Left>
  );

  return (
    <Dialog open fullScreen onClose={close} aria-labelledby="invoice-maker" slotProps={{ paper: { sx: S.windowPaper } }}>
      <S.Close aria-label="Close" disabled={making} onClick={close}>
        <CloseRoundedIcon />
      </S.Close>
      {phone ? (
        <S.Phone>
          <div>{made ? ready : form}</div>
          {!made && (
            <S.Bar>
              {wrong}
              <div>
                <S.See onClick={() => setLooking(true)} aria-label="See the invoice">
                  <DescriptionOutlinedIcon />
                  See it
                </S.See>
                {create}
              </div>
            </S.Bar>
          )}
          <Dialog open={looking} onClose={() => setLooking(false)} aria-label="The invoice" slotProps={{ paper: { sx: S.sheetPaper } }}>
            <S.SheetBody>{pdf}</S.SheetBody>
            <S.Done onClick={() => setLooking(false)}>Back</S.Done>
          </Dialog>
        </S.Phone>
      ) : (
        <S.Sides>
          {made ? ready : form}
          <S.Right>{pdf}</S.Right>
        </S.Sides>
      )}
    </Dialog>
  );
};
