import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded';
import MailRoundedIcon from '@mui/icons-material/MailRounded';
import PhoneRoundedIcon from '@mui/icons-material/PhoneRounded';
import { useSnackbar } from '../../../../../contexts/SnackbarContext';
import { copyToClipboard } from '../../../../../utils/clipboard';
import { MainButton, QuietButton } from '../../../../jobs/components/JobOverview/JobOverview.styles';
import type { CompanyProfileResponse } from '../../../../../services/api';
import { addressOf, canBePaid, emailOf, inFours, phoneOf, sortCodeName, vCardOf, type CardKey, type Values } from './company';
import { CompanyMap } from './CompanyMap';
import { headlineOf, type Proof } from './proof';
import { ScanCode } from './ScanCode';
import * as S from './Wallet.styles';

export interface WebPage {
  on: boolean;
  /** Where it is, once it's on */
  link: string;
  /** The plan shows it to nobody, or doesn't have it at all */
  needsUpgrade: boolean;
  canSwitch: boolean;
  canUpgrade: boolean;
  busy: boolean;
  onSwitch: (on: boolean) => void;
}
interface CardFaceProps {
  card: CardKey;
  open: boolean;
  profile: CompanyProfileResponse;
  /** With what's being typed */
  values: Values;
  /** As saved: a map or a code for every letter typed would be wasteful, or wrong */
  saved: Values;
  web: WebPage;
  /** Left out while it loads */
  proof?: Proof;
}

/** What one open card shows. */
export const CardFace: React.FC<CardFaceProps> = ({ card, ...props }) => (
  <S.Face $card={card}>
    {card === 'reach' && <Reach {...props} />}
    {card === 'pay' && <Pay {...props} />}
    {card === 'visit' && <Visit {...props} />}
    {card === 'web' && <Web {...props} />}
  </S.Face>
);
type FaceProps = Omit<CardFaceProps, 'card'>;

/** A phone number or an email. Press it to copy it. */
const Way: React.FC<{ icon: React.ReactNode; text: string; what: string }> = ({ icon, text, what }) => {
  const { showSuccess, showError } = useSnackbar();
  const copy = async () => ((await copyToClipboard(text)) ? showSuccess(`Copied your ${what}.`) : showError('Couldn’t copy it. Please try again.'));
  return (
    <S.WayButton onClick={() => void copy()} aria-label={`Copy your ${what}, ${text}`}>
      {icon}
      <b>{text}</b>
      <ContentCopyRoundedIcon />
    </S.WayButton>
  );
};

const Reach: React.FC<FaceProps> = ({ profile, values }) => {
  const [scanning, setScanning] = useState(false);
  const [phone, email] = [phoneOf(values), emailOf(values)];
  const contact = vCardOf(values);
  return (
    <>
      <S.Person>
        <div>
          {profile.logoUrl && <S.Logo src={profile.logoUrl} alt="" />}
          <S.Big $size={values.name.length > 24 ? 'text' : 'name'}>{values.name || 'Your company'}</S.Big>
          {values.tagline && <S.Line className="soft">{values.tagline}</S.Line>}
        </div>
        {(phone || email) && (
          <S.CodeButton onClick={() => setScanning(true)} aria-label="Make the code bigger, so a customer can scan it">
            <ScanCode text={contact} label="Contact code" />
            <span>Scan to save</span>
          </S.CodeButton>
        )}
      </S.Person>
      <S.Foot>
        {phone || email ? (
          <S.Ways>
            {phone && <Way icon={<PhoneRoundedIcon />} text={phone} what="phone number" />}
            {email && <Way icon={<MailRoundedIcon />} text={email} what="email" />}
          </S.Ways>
        ) : (
          <S.Strong>No phone or email yet</S.Strong>
        )}
      </S.Foot>
      <S.ScanWindow open={scanning} onClose={() => setScanning(false)} aria-labelledby="scan-title">
        <ScanCode text={contact} label="Contact code" />
        <h2 id="scan-title">Let your customer scan this</h2>
        <p>They point their phone camera at it and save your name, number and email.</p>
        <MainButton onClick={() => setScanning(false)}>Done</MainButton>
      </S.ScanWindow>
    </>
  );
};

const Pay: React.FC<FaceProps> = ({ values }) => {
  if (!canBePaid(values)) {
    return (
      <>
        <S.Big $size="name">Customers can’t see where to pay you</S.Big>
        <S.Strong>Your invoices have no bank account on them.</S.Strong>
      </>
    );
  }
  return (
    <>
      <S.Strong style={{ marginTop: 0 }}>{values.accountName || values.name}</S.Strong>
      <S.Big $size={values.accountNo.length > 14 ? 'text' : 'number'}>{inFours(values.accountNo)}</S.Big>
      <S.Foot>
        <S.Facts>
          {[
            [sortCodeName(values.currency), values.sortCode],
            ['Bank', values.bankName],
            ['VAT number', values.vatNumber],
          ].map(
            ([name, text]) =>
              text && (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{text}</dd>
                </div>
              )
          )}
        </S.Facts>
      </S.Foot>
    </>
  );
};

const Visit: React.FC<FaceProps> = ({ values, saved, open }) => {
  const address = addressOf(values);
  const main = values.postcode.trim() || values.town.trim() || address[0];
  const [seen, setSeen] = useState(open);
  if (open && !seen) setSeen(true);
  if (!main) {
    return (
      <div style={{ paddingTop: 6 }}>
        <S.Big $size="name">Customers can’t see where you are</S.Big>
        <S.Strong>Your invoices and estimates have no address on them.</S.Strong>
      </div>
    );
  }
  return (
    <>
      {/* Every map costs, so it waits until the card was opened */}
      <S.MapBox aria-hidden="true">{seen && <CompanyMap address={addressOf(saved).join(', ')} />}</S.MapBox>
      <S.Foot style={{ marginTop: 0, paddingTop: 14 }}>
        <S.Big $size="text">{main}</S.Big>
        <S.Strong style={{ marginTop: 2 }}>{address.filter((part) => part !== main).join(', ')}</S.Strong>
      </S.Foot>
    </>
  );
};

const Web: React.FC<FaceProps> = ({ web, proof }) => {
  const navigate = useNavigate();
  const headline = proof && headlineOf(proof);
  const says = !web.on ? 'Your page is hidden' : web.needsUpgrade ? 'Your page is on, but nobody can see it on your plan' : 'Anyone with the link can see your page';
  return (
    <>
      {headline ? (
        <>
          <S.Big $size="text">{headline}</S.Big>
          <S.Line className="soft">{proof.names.length ? proof.names.slice(0, 3).join(', ') : 'Proof that wins you more jobs'}</S.Line>
          {proof.photos.length > 0 && (
            <S.Photos>
              {proof.photos.map(({ id, url }) => (
                <img key={id} src={url} alt="" loading="lazy" />
              ))}
            </S.Photos>
          )}
        </>
      ) : (
        proof && (
          <>
            <S.Big $size="name">Show your best work, win more jobs</S.Big>
            <S.Strong>Add case studies and certificates, then send your page to new customers.</S.Strong>
          </>
        )
      )}
      <S.Foot>
        {web.canSwitch && (web.on || !web.needsUpgrade) ? (
          <S.SwitchRow role="switch" aria-checked={web.on} disabled={web.busy} onClick={() => web.onSwitch(!web.on)}>
            <span>{says}</span>
            <S.Knob $on={web.on} />
          </S.SwitchRow>
        ) : (
          <S.Strong>{web.needsUpgrade && !web.on ? 'A web page comes with the Professional plan.' : says}</S.Strong>
        )}
        {web.needsUpgrade && web.canUpgrade && (
          <MainButton style={{ marginTop: 12, width: '100%' }} onClick={() => navigate('/subscribe')}>
            See the plans
          </MainButton>
        )}
        {web.link && (
          <QuietButton style={{ marginTop: 10, width: '100%' }} {...{ component: 'a', href: web.link, target: '_blank', rel: 'noopener noreferrer' }}>
            See your page
          </QuietButton>
        )}
      </S.Foot>
    </>
  );
};
