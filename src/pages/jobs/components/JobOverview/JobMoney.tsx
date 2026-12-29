import React from 'react';
import { useQuery } from '@tanstack/react-query';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import type { ClientResponse, CustomerResponse, JobResponse } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import type { PartyKind } from '../JobDetailsSection/party';
import { isApproved } from '../JobDetailsTabs/tabs/invoiceRules';
import { useCreateInvoice } from './useCreateInvoice';
import { useMoney } from '../../../../hooks/useMoney';
import * as S from './JobOverview.styles';

interface JobMoneyProps {
  job: JobResponse;
  customer: CustomerResponse | null;
  client: ClientResponse | null;
  /** Shown in a card of its own, with nothing above it */
  alone: boolean;
  onOpenEstimate: () => void;
  onOpenNotes: () => void;
  onOpenDetails: () => void;
  onAdd: (kind: PartyKind) => void;
}

/** What the job is worth, and the way into everything else about it. */
export const JobMoney: React.FC<JobMoneyProps> = ({ job, customer, client, alone, onOpenEstimate, onOpenNotes, onOpenDetails, onAdd }) => {
  const money = useMoney();
  const { createInvoice, opening, panel } = useCreateInvoice(job, customer, client);
  const estimate = useQuery({ ...queries.estimateByJob(job.id ?? 0), enabled: Boolean(job.id) }).data;
  const value = estimate?.totalNet ?? job.estimateTotalNet;
  // Added up here because the API's approvedValue includes VAT, and the job value doesn't
  const approved = (estimate?.lineItems ?? []).filter(isApproved).reduce((sum, item) => sum + (item.netAmount ?? 0), 0);

  const link = (label: string, onClick: () => void, end?: React.ReactNode) => (
    <S.LinkRow onClick={onClick}>
      <span>{label}</span>
      {end}
      <S.Chevron>
        <ChevronRightRoundedIcon />
      </S.Chevron>
    </S.LinkRow>
  );

  // The main person is shown above; this row is about the other one
  const clientRow = customer || job.customerId;
  const other = clientRow ? client : null;

  return (
    <div>
      <S.Money $first={alone}>
        <div>
          <S.Muted style={{ margin: 0 }}>Value before VAT</S.Muted>
          <S.Amount $empty={!value}>{value ? money(value) : 'Not priced yet'}</S.Amount>
        </div>
        {approved > 0 ? (
          <S.MainButton disabled={opening} onClick={createInvoice}>
            Invoice {money(approved)}
          </S.MainButton>
        ) : (
          !value && <S.QuietButton onClick={onOpenEstimate}>Add price</S.QuietButton>
        )}
      </S.Money>
      {clientRow
        ? link(
            'Client',
            () => (other || job.clientId ? onOpenDetails() : onAdd('client')),
            other || job.clientId ? <S.LinkValue>{other?.name || job.clientName}</S.LinkValue> : <S.MissingTag>Not added</S.MissingTag>
          )
        : (client || job.clientId) && link('Customer', () => onAdd('customer'), <S.MissingTag>Not added</S.MissingTag>)}
      {link('Estimate', onOpenEstimate)}
      {link('Notes and files', onOpenNotes)}
      {link('Job details', onOpenDetails)}
      {panel}
    </div>
  );
};
