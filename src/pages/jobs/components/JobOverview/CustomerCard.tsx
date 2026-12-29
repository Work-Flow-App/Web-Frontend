import React from 'react';
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import MailOutlineRoundedIcon from '@mui/icons-material/MailOutlineRounded';
import NearMeOutlinedIcon from '@mui/icons-material/NearMeOutlined';
import type { ClientResponse, CustomerResponse, JobResponse } from '../../../../services/api';
import type { DetailsStart, PartyKind } from '../JobDetailsSection/party';
import { JobSiteMap } from './JobSiteMap';
import * as S from './JobOverview.styles';

interface CustomerCardProps {
  job: JobResponse;
  customer: CustomerResponse | null;
  client: ClientResponse | null;
  /** Where the work is, in one line */
  address: string;
  compact: boolean;
  phone: boolean;
  onOpenDetails: (start?: DetailsStart) => void;
  onAdd: (kind: PartyKind) => void;
}

/** Who the job is for and where, with call, email and directions one tap away. */
export const CustomerCard: React.FC<CustomerCardProps> = ({ job, customer, client, address, compact, phone, onOpenDetails, onAdd }) => {
  // Without a customer, the client is who you'd call
  const person = customer ?? client;
  const linked = Boolean(job.customerId || job.clientId || person);
  const number = person?.telephone || person?.mobile;
  const { latitude, longitude } = job.address ?? {};
  const position = latitude != null && longitude != null ? { lat: latitude, lng: longitude } : null;
  const name = person?.name || job.customerName || job.clientName || (linked ? 'No name' : 'No customer yet');

  const actions = [
    { label: 'Call', icon: <PhoneOutlinedIcon />, href: number && `tel:${number.replace(/\s/g, '')}` },
    { label: 'Email', icon: <MailOutlineRoundedIcon />, href: person?.email && `mailto:${person.email}` },
    {
      label: 'Directions',
      icon: <NearMeOutlinedIcon />,
      href: address && `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`,
    },
  ];

  const map = position && !phone && (
    <S.MapBox onClick={() => onOpenDetails()} aria-label={`Open the job details. Map of ${address || 'the job'}`}>
      <span className="pin">
        <PlaceRoundedIcon fontSize="large" />
      </span>
      <span className="map">
        <JobSiteMap position={position} address={address} />
      </span>
    </S.MapBox>
  );

  const words = (
    <div>
      <S.PersonName>{name}</S.PersonName>
      {!customer && client && <S.Muted>Client</S.Muted>}
      <S.Muted>{address || (linked ? 'No address yet' : 'Nobody to call yet')}</S.Muted>
    </div>
  );

  /** A round or square button for each way to reach them; one that's missing opens the details to add it. */
  const buttons = (Button: typeof S.ReachButton, icons: boolean) =>
    actions.map(({ label, icon, href }, i) => {
      if (href) {
        const web = href.startsWith('http');
        return (
          <Button key={label} $main={i === 0} href={href} aria-label={label} title={label} {...(web && { target: '_blank', rel: 'noopener noreferrer' })}>
            {icon}
            {!icons && label}
          </Button>
        );
      }
      // On a phone only show what works; the missing part is asked for in "do next"
      if (icons) return null;
      return (
        <Button key={label} as="button" type="button" onClick={() => onOpenDetails(label === 'Directions' ? 'address' : 'contact')} aria-label={`Add ${label === 'Directions' ? 'an address' : label === 'Call' ? 'a phone number' : 'an email'}`}>
          {icon}
          {label === 'Directions' ? '+ Address' : label === 'Call' ? '+ Phone' : '+ Email'}
        </Button>
      );
    });

  if (compact) {
    return (
      <S.Card aria-label="Customer">
        {map}
        <S.CardBody>
          <S.PersonRow>
            {words}
            {linked ? buttons(S.RoundButton, true) : <S.MainButton onClick={() => onAdd('customer')}>Add</S.MainButton>}
          </S.PersonRow>
        </S.CardBody>
      </S.Card>
    );
  }

  return (
    <>
      {map}
      <S.CardBody sx={{ '&&': { pb: 0 } }}>
        {words}
        {linked ? (
          <S.Reach>{buttons(S.ReachButton, false)}</S.Reach>
        ) : (
          <S.Reach>
            <S.MainButton style={{ flex: 1 }} onClick={() => onAdd('customer')}>
              Add customer
            </S.MainButton>
          </S.Reach>
        )}
      </S.CardBody>
    </>
  );
};
