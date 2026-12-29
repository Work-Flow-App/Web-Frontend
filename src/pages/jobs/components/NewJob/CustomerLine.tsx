import React, { useState } from 'react';
import { Label } from '../JobOverview/JobOverview.styles';
import { Field, QuietButton } from '../../../../components/UI/PageParts/PageParts.styles';
import { PartyPicker } from './PartyPicker';
import type { JobInProgress } from './newJob';
import * as S from './NewJob.styles';

/** Who the job is for, and who pays when that's someone else. */
export const CustomerLine: React.FC<{ job: JobInProgress; phone: boolean }> = ({ job, phone }) => {
  const { customer, payer } = job;
  const [changing, setChanging] = useState(false);
  const [paying, setPaying] = useState(false);
  const isNew = customer != null && customer.id == null;

  return (
    <>
      {customer && !changing ? (
        <>
          <S.Picked>
            <div>
              <b>{customer.name}</b>
              <span>{isNew ? `New customer, added when you ${job.saved ? 'save' : 'create the job'}` : customer.telephone || customer.email || 'No phone number yet'}</span>
            </div>
            <QuietButton onClick={() => setChanging(true)}>Change</QuietButton>
          </S.Picked>
          {isNew && (
            <S.TwoFields style={{ marginTop: 12 }}>
              <Label>
                Phone
                <Field type="tel" autoFocus={!phone} maxLength={20} value={customer.telephone ?? ''} onChange={(event) => job.setCustomer({ ...customer, telephone: event.target.value })} />
              </Label>
              <Label>
                Email
                <Field type="email" value={customer.email ?? ''} onChange={(event) => job.setCustomer({ ...customer, email: event.target.value })} />
              </Label>
            </S.TwoFields>
          )}
        </>
      ) : (
        <PartyPicker
          what="customer"
          all={job.customers}
          picked={customer}
          autoFocus={!phone}
          onPick={(party) => {
            setChanging(false);
            job.pickCustomer(party);
          }}
        />
      )}

      <S.Payer>
        {payer && !paying ? (
          <S.Picked>
            <div>
              <b>{payer.name}</b>
              <span>{payer.id == null ? 'New client, pays for this job' : 'Pays for this job'}</span>
            </div>
            {/* The API can swap the client of a saved job, but not take it off */}
            {job.saved ? <QuietButton onClick={() => setPaying(true)}>Change</QuietButton> : <QuietButton onClick={() => job.setPayer(null)}>Remove</QuietButton>}
          </S.Picked>
        ) : paying ? (
          <>
            <S.Quiet style={{ marginTop: 8 }}>Who pays? For example an insurer, a landlord or a head office.</S.Quiet>
            <PartyPicker
              what="client"
              all={job.clients}
              picked={null}
              autoFocus
              onPick={(party) => {
                setPaying(false);
                job.setPayer(party);
              }}
            />
          </>
        ) : (
          <S.Option onClick={() => setPaying(true)} style={{ borderTop: 0 }}>
            <span className="words">
              <b>Someone else pays? Add a client</b>
            </span>
          </S.Option>
        )}
      </S.Payer>

      {(isNew || payer) && !changing && !job.saved && (
        <S.After>
          <S.NextButton onClick={() => job.next('customer')}>Next</S.NextButton>
        </S.After>
      )}
    </>
  );
};
