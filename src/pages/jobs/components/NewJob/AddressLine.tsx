import React from 'react';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { formatAddress } from '../../../../utils/googleGeocoding';
import { AddressPicker } from './AddressPicker';
import type { JobInProgress } from './newJob';
import * as S from './NewJob.styles';

/** Where the work is. */
export const AddressLine: React.FC<{ job: JobInProgress; phone: boolean }> = ({ job, phone }) => {
  const { address, customer } = job;
  const now = formatAddress(address);
  const theirs = customer?.address ?? null;
  return (
    <>
      {theirs && (
        <S.Options style={{ marginBottom: 12 }}>
          <S.Option aria-pressed={formatAddress(theirs) === now} onClick={() => job.setAddress(theirs, true)}>
            <span className="words">
              <b>Customer’s address</b>
              <span className="more">{formatAddress(theirs)}</span>
            </span>
            {formatAddress(theirs) === now && <CheckRoundedIcon />}
          </S.Option>
        </S.Options>
      )}
      {theirs && <S.FieldName>Or somewhere else</S.FieldName>}
      <AddressPicker key={now} value={now === formatAddress(theirs) ? undefined : now} autoFocus={!phone && !address} onPick={job.setAddress} />
      {customer && !theirs && customer.id == null && (
        <S.Option style={{ marginTop: 10, borderTop: 0 }} aria-pressed={job.saveAddress} onClick={() => job.setSaveAddress(!job.saveAddress)}>
          <S.Tick $on={job.saveAddress}>
            <CheckRoundedIcon />
          </S.Tick>
          <span className="words">
            <span className="more">This is also where {customer.name} lives or works</span>
          </span>
        </S.Option>
      )}
    </>
  );
};
