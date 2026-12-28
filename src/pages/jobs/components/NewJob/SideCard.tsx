import React from 'react';
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded';
import { formatAddress } from '../../../../utils/googleGeocoding';
import { JobSiteMap } from '../JobOverview/JobSiteMap';
import { Card, CardBody, Muted, PersonName } from '../JobOverview/JobOverview.styles';
import type { JobResponse, WorkflowResponse } from '../../../../services/api';
import { type JobAddress, type Party } from './newJob';
import { shortDate } from '../../../../utils/shortDate';
import * as S from './NewJob.styles';

interface SideCardProps {
  customer: Party | null;
  payer: Party | null;
  address: JobAddress | null;
  /** null: this customer has none yet. Left out: not known, or not worth saying. */
  lastJob?: JobResponse | null;
  template?: { name?: string };
  workflow?: WorkflowResponse;
}

/** The customer and the map, the same card the job page has. */
export const SideCard: React.FC<SideCardProps> = ({ customer, payer, address, lastJob, template, workflow }) => {
  const person = customer ?? payer;
  const where = formatAddress(address);
  return (
    <Card aria-label="Customer">
      <S.Where>
        <span className="pin">
          <PlaceRoundedIcon fontSize="large" />
        </span>
        {address?.latitude != null && address.longitude != null && (
          <span className="map">
            <JobSiteMap position={{ lat: address.latitude, lng: address.longitude }} address={where} />
          </span>
        )}
      </S.Where>
      <CardBody sx={{ '&&': { pb: person ? 0.5 : 2.5 } }}>
        <PersonName>{person?.name ?? 'No customer yet'}</PersonName>
        <Muted style={{ marginBottom: person ? 18 : 0 }}>{where || (person ? 'No address yet' : 'Their address will show here on the map.')}</Muted>
        {person && (
          <>
            <S.Fact>
              <b>Phone</b>
              <span>{person.telephone || 'Not added'}</span>
            </S.Fact>
            {customer && payer && (
              <S.Fact>
                <b>Pays</b>
                <span>{payer.name}</span>
              </S.Fact>
            )}
            {lastJob !== undefined && (
              <S.Fact>
                <b>Last job</b>
                <span>{lastJob ? shortDate(lastJob.createdAt) : 'This is the first'}</span>
              </S.Fact>
            )}
            {template && (
              <S.Fact>
                <b>Template</b>
                <span>{template.name || 'No name'}</span>
              </S.Fact>
            )}
            {workflow && (
              <S.Fact>
                <b>Steps</b>
                <span>{workflow.name}</span>
              </S.Fact>
            )}
          </>
        )}
      </CardBody>
    </Card>
  );
};
