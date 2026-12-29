import React, { useState } from 'react';
import { useMediaQuery, useTheme } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import NearMeOutlinedIcon from '@mui/icons-material/NearMeOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import type { ClientResponse, CustomerResponse, WorkerResponse } from '../../../../services/api';
import { MainButton, QuietButton } from '../../../../components/UI/PageParts/PageParts.styles';
import { JobSiteMap } from '../JobOverview/JobSiteMap';
import { shortNames } from '../NewJob/newJob';
import type { Row } from './jobRows';
import { Who } from './Who';
import * as S from './AllJobs.styles';

export interface QuickAction {
  label: string;
  onClick: () => void;
}
interface QuickJobProps {
  row: Row | null;
  customers: CustomerResponse[];
  clients: ClientResponse[];
  workers: WorkerResponse[];
  money: (value?: number) => string;
  more: QuickAction[];
  onOpenJob: () => void;
  onClose: () => void;
}

/** One job at a glance, without leaving the list. */
export const QuickJob: React.FC<QuickJobProps> = ({ row, onClose, ...rest }) => {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  // Keeps showing the job while the card slides away
  const [last, setLast] = useState(row);
  if (row && row !== last) setLast(row);
  const shown = row ?? last;
  return (
    <S.Quick anchor={phone ? 'bottom' : 'right'} open={row !== null} onClose={onClose} slotProps={{ paper: { role: 'dialog', 'aria-label': 'The job you picked' } }}>
      {shown && <QuickBody key={shown.id} row={shown} onClose={onClose} {...rest} />}
    </S.Quick>
  );
};

const QuickBody: React.FC<QuickJobProps & { row: Row }> = ({ row, customers, clients, workers, money, more, onOpenJob, onClose }) => {
  const [showMore, setShowMore] = useState(false);
  const { job, step } = row;
  const person = customers.find((one) => one.id === job.customerId) ?? clients.find((one) => one.id === job.clientId);
  const phone = person?.mobile || person?.telephone;
  const { latitude, longitude } = job.address ?? {};
  const reach = [
    { label: 'Call', icon: <PhoneOutlinedIcon />, href: phone && `tel:${phone.replace(/\s/g, '')}` },
    { label: 'Email', icon: <MailOutlineRoundedIcon />, href: person?.email && `mailto:${person.email}` },
    { label: 'Directions', icon: <NearMeOutlinedIcon />, href: row.address && `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(row.address)}` },
  ];
  const map = latitude != null && longitude != null;

  return (
    <>
      <S.QuickClose onClick={onClose} aria-label="Close">
        <CloseRoundedIcon />
      </S.QuickClose>
      {map && (
        <S.QuickMap>
          <JobSiteMap position={{ lat: latitude, lng: longitude }} address={row.address} />
        </S.QuickMap>
      )}
      <S.QuickBody $noMap={!map}>
        <S.QuickTop $noMap={!map}>
          <div>
            <h2>{row.customer || row.client || 'No customer'}</h2>
            <p>
              {row.place ? (
                <>
                  <b>{row.place}</b>
                  {[row.street, row.town].filter(Boolean).map((part) => `, ${part}`)}
                </>
              ) : (
                'No address yet'
              )}
            </p>
            <p>{[`Job ${row.no}`, row.template, row.status].filter(Boolean).join(', ')}</p>
          </div>
          <strong>{money(row.value)}</strong>
        </S.QuickTop>
        <S.Reach>
          {reach.map(({ label, icon, href }) => (
            // Without a number or address there's nothing to open, so it's a button that's switched off
            <S.ReachLink key={label} {...(href ? { href, ...(label === 'Directions' && { target: '_blank', rel: 'noopener noreferrer' }) } : { disabled: true })}>
              {icon}
              {label}
            </S.ReachLink>
          ))}
        </S.Reach>
        <hr />
        {step.total > 0 && (
          <S.Bar aria-hidden="true">
            {Array.from({ length: step.total }, (_, i) => (
              <S.BarPart key={i} $state={i < step.done ? 'done' : i === step.done ? 'now' : 'left'} />
            ))}
          </S.Bar>
        )}
        <S.Cell $tone={step.tone}>
          <b>{step.loading ? 'Loading the steps' : step.done < step.total ? `Step ${step.done + 1} of ${step.total}: ${step.name}` : step.name}</b>
          <small>{step.says}</small>
        </S.Cell>
        <S.QuickWho>
          <Who ids={row.workerIds} workers={workers} most={4} />
          {shortNames(workers, row.workerIds) || 'Nobody yet'}
        </S.QuickWho>
        <S.QuickActions>
          <MainButton className="main" onClick={onOpenJob}>
            Open job
          </MainButton>
          <QuietButton aria-expanded={showMore} onClick={() => setShowMore(!showMore)}>
            More
          </QuietButton>
        </S.QuickActions>
        {showMore && (
          <S.QuickActions>
            {more.map(({ label, onClick }) => (
              <QuietButton key={label} onClick={onClick}>
                {label}
              </QuietButton>
            ))}
          </S.QuickActions>
        )}
      </S.QuickBody>
    </>
  );
};
