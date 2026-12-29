import React from 'react';
import dayjs from 'dayjs';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import type { CompanyProfileResponse, EstimateLineItemResponse } from '../../../../services/api';
import { bankLines, companyLines } from './invoiceNote';
import { totalsOf } from './estimate';
import * as S from './InvoiceMaker.styles';

interface InvoicePdfProps {
  company?: CompanyProfileResponse;
  billTo: { name: string; lines: string[] };
  items: EstimateLineItemResponse[];
  chosen: Set<number | undefined>;
  due: string;
  reference: string;
  note: string;
  /** Changes when a sentence is ticked, so the note lights up */
  noteKey: string;
  /** Only once it is made */
  number?: string;
  /** Leave out to only look at it */
  onToggle?: (id: number | undefined) => void;
}

const plain = (value?: number) => (value ?? 0).toFixed(2);
const day = (value: dayjs.ConfigType) => dayjs(value).format('DD MMM YYYY');

/** The invoice, laid out like the PDF the server makes (templates/pdf/invoice/invoice.html). */
export const InvoicePdf: React.FC<InvoicePdfProps> = ({ company, billTo, items, chosen, due, reference, note, noteKey, number, onToggle }) => {
  const picked = items.filter((item) => chosen.has(item.id));
  const { net, vat, gross } = totalsOf(picked);
  const currency = company?.currency ?? 'GBP';
  const bank = bankLines(company);

  return (
    <S.Pdf aria-label="What your customer gets">
      <S.Sheet>
        <div className="head">
          <div>
            <h2>INVOICE</h2>
            {billTo.name || 'Nobody to bill yet'}
            {billTo.lines.map((text, index) => (
              <React.Fragment key={index}>
                <br />
                {text}
              </React.Fragment>
            ))}
          </div>
          <div>
            <div>
              <b>Invoice Date</b>
              {day(undefined)}
            </div>
            <div>
              <b>Invoice Number</b>
              {number ?? 'Not made yet'}
            </div>
            {reference && (
              <div>
                <b>Reference</b>
                {reference}
              </div>
            )}
            {company?.vatNumber && (
              <div>
                <b>VAT Number</b>
                {company.vatNumber}
              </div>
            )}
          </div>
          <div>
            <b>{company?.name}</b>
            {companyLines(company).map((text, index) => (
              <React.Fragment key={index}>
                {text}
                <br />
              </React.Fragment>
            ))}
          </div>
        </div>

        <S.PdfHead aria-hidden="true">
          <span>Description</span>
          <span className="many">Qty</span>
          <span>Price</span>
          <span>VAT</span>
          <span>Amount</span>
        </S.PdfHead>
        <div role="group" aria-label="Items on the invoice">
          {(onToggle ? items : picked).map((item) => {
            const on = chosen.has(item.id);
            return (
              <S.PdfLine key={item.id} $on={on} role={onToggle && 'checkbox'} aria-checked={onToggle && on} disabled={!onToggle} onClick={() => onToggle?.(item.id)}>
                <span className="what">
                  {onToggle && <span className="box">{on && <CheckRoundedIcon />}</span>}
                  <span className="text">
                    {item.productDescription || item.productCode}
                    {item.additionalDetails && <small>{item.additionalDetails}</small>}
                    {item.quantity !== 1 && <small className="few">Quantity {item.quantity}</small>}
                  </span>
                </span>
                <span className="many">{item.quantity}</span>
                <span>{plain(item.unitPrice)}</span>
                <span>{item.vatRate ? `${item.vatRate}%` : 'No VAT'}</span>
                <span>{plain(item.totalAmount)}</span>
              </S.PdfLine>
            );
          })}
        </div>
        <S.PdfSums>
          <div>
            <dt>Subtotal</dt>
            <dd>{plain(net)}</dd>
          </div>
          <div>
            <dt>{vat ? 'TOTAL VAT' : 'TOTAL NO VAT'}</dt>
            <dd>{plain(vat)}</dd>
          </div>
          <div>
            <dt>TOTAL {currency}</dt>
            <dd>{plain(gross)}</dd>
          </div>
        </S.PdfSums>

        <div className="bank">
          {due && <b>Due Date: {day(due)}</b>}
          {bank.map(([name, value]) => (
            <div key={name}>
              {name} : {value}
            </div>
          ))}
        </div>
        {note && (
          <S.PdfNote key={noteKey}>
            <b>Notes</b>
            <div>{note}</div>
          </S.PdfNote>
        )}
      </S.Sheet>
    </S.Pdf>
  );
};
