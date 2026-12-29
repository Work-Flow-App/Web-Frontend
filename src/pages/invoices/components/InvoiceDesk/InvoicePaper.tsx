import React, { useState } from 'react';
import { Dialog } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import { useQuery } from '@tanstack/react-query';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { estimateService } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { getInitials } from '../../../../utils/getInitials';
import { shortDay, type Bill } from './invoiceRules';
import * as S from './InvoiceDesk.styles';

interface InvoicePaperProps {
  /** null: closed */
  bill: Bill | null;
  now: number;
  money: (value: number) => string;
  /** False when it is the only one, so there is nothing to turn to */
  canTurn: boolean;
  onTurn: (by: 1 | -1) => void;
  onClose: () => void;
}

/** An invoice as the customer sees it, with the next one an arrow away. */
export const InvoicePaper: React.FC<InvoicePaperProps> = ({ bill, now, money, canTurn, onTurn, onClose }) => {
  const navigate = useNavigate();
  const { showError } = useSnackbar();
  const { data: company } = useQuery(queries.companyProfile());
  const [opening, setOpening] = useState(false);
  // What was shown stays while the window closes
  const [shown, setShown] = useState(bill);
  if (bill && bill !== shown) setShown(bill);
  if (!shown) return null;
  const { id, number, customer, job, reference, made, due, lines, net, vat, total } = shown;

  const openPdf = async () => {
    setOpening(true);
    // Opened at the press itself: Safari blocks a tab that opens later
    const tab = window.open('', '_blank');
    if (tab) tab.opener = null;
    try {
      // Its link stops working after a while, so a fresh one is asked for
      const url = (await estimateService.getInvoice(id)).data?.presignedUrl;
      if (!url) throw new Error('no link');
      if (tab) tab.location.replace(url);
      else showError('Your browser blocked the PDF. Allow pop-ups for this site and try again.');
    } catch {
      tab?.close();
      showError("Couldn't open the PDF. Try again.");
    } finally {
      setOpening(false);
    }
  };

  const facts: [string, string][] = [
    ['Bill to', customer || 'No name'],
    ['Date', shortDay(made, now)],
    ['For', job ? [`Job ${job.no}`, job.work].filter(Boolean).join(', ') : 'Job not found'],
    ['Due', due ? shortDay(due, now) : 'No due date'],
    ...(reference ? [['Reference', reference] as [string, string]] : []),
  ];

  return (
    <Dialog
      open={bill !== null}
      onClose={onClose}
      scroll="body"
      aria-labelledby="invoice-paper"
      onKeyDown={(event) => {
        if (!canTurn) return;
        if (event.key === 'ArrowLeft') onTurn(-1);
        if (event.key === 'ArrowRight') onTurn(1);
      }}
      slotProps={{ paper: { sx: S.dialogPaper }, backdrop: { sx: S.backdrop } }}
    >
      <S.Close aria-label="Close" onClick={onClose}>
        <CloseRoundedIcon />
      </S.Close>
      <S.Paper key={id}>
        <header>
          <div className="company">
            <S.Logo $picture={Boolean(company?.logoUrl)}>{company?.logoUrl ? <img src={company.logoUrl} alt="" /> : getInitials(company?.name, 'W')}</S.Logo>
            {company?.name}
          </div>
          <div id="invoice-paper">
            <h2>Invoice</h2>
            <div className="number">{number}</div>
          </div>
        </header>
        <S.Facts>
          {facts.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </S.Facts>
        <S.Lines>
          {lines.map((item) => (
            <li key={item.key}>
              <span>
                {item.name}
                {item.quantity !== 1 && (
                  <small>
                    , {item.quantity} × {money(item.price)}
                  </small>
                )}
              </span>
              <b>{money(item.net)}</b>
            </li>
          ))}
        </S.Lines>
        <S.Sums>
          {(
            [
              ['Before VAT', net],
              ['VAT', vat],
              ['Total', total],
            ] as const
          ).map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{money(value)}</dd>
            </div>
          ))}
        </S.Sums>
      </S.Paper>
      <S.Actions>
        {canTurn && (
          <S.Turn $to="before" aria-label="Invoice before this one" onClick={() => onTurn(-1)}>
            <ChevronLeftRoundedIcon />
          </S.Turn>
        )}
        <S.Act $main disabled={opening} onClick={() => void openPdf()}>
          <OpenInNewRoundedIcon fontSize="small" />
          {opening ? 'Opening' : 'Open PDF'}
        </S.Act>
        {job && <S.Act onClick={() => navigate(`/company/jobs/${job.id}/details?tab=estimate`)}>Open job {job.no}</S.Act>}
        {canTurn && (
          <S.Turn $to="next" aria-label="Next invoice" onClick={() => onTurn(1)}>
            <ChevronRightRoundedIcon />
          </S.Turn>
        )}
      </S.Actions>
    </Dialog>
  );
};
