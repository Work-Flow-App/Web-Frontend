import React, { useState } from 'react';
import IosShareRoundedIcon from '@mui/icons-material/IosShareRounded';
import { Field, MainButton, QuietButton, TextField } from '../../../../jobs/components/JobOverview/JobOverview.styles';
import { LogoUpload } from '../LogoUpload';
import { CURRENCIES, sortCodeName, type Box, type CardInfo } from './company';
import { shownText, type Proof } from './proof';
import type { Company } from './useCompany';
import * as S from './Wallet.styles';

const names = typeof Intl !== 'undefined' && 'DisplayNames' in Intl ? new Intl.DisplayNames(undefined, { type: 'currency' }) : null;
const TYPE = { tel: 'tel', email: 'email', url: 'url' } as const;

interface CardFormProps {
  card: CardInfo;
  company: Company;
  onSave: () => void;
  onCancel: () => void;
  /** Left out on a phone, where the card itself has the button */
  onSend?: () => void;
  /** Why it can't be sent yet */
  notYet?: string;
  proof?: Proof;
  onAdd: (what: 'posts' | 'documents') => void;
}

/** The boxes that belong to one card. */
export const CardForm: React.FC<CardFormProps> = ({ card, company, onSave, onCancel, onSend, notYet, proof, onAdd }) => {
  const { values, problems, saving, changed, profile } = company;
  const extras = card.boxes.filter((box) => box.extra);
  // Decided once: a box that's emptied while typing shouldn't disappear
  const [shown, setShown] = useState(() => extras.filter(({ key }) => values[key] !== ''));

  const box = ({ key, label, kind = 'text', half }: Box) => {
    const shared = {
      name: key,
      value: values[key],
      'aria-invalid': problems[key] ? true : undefined,
      autoComplete: 'off',
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => company.change(key, event.target.value),
    };
    return (
      <S.BoxLabel key={key} $half={half}>
        {key === 'sortCode' ? sortCodeName(values.currency) : label}
        {kind === 'long' ? (
          <TextField {...shared} rows={4} />
        ) : kind === 'currency' ? (
          <Field as="select" {...shared}>
            {!values.currency && <option value="">Choose one</option>}
            {CURRENCIES.map((code) => (
              <option key={code} value={code}>
                {names ? `${code}, ${names.of(code)}` : code}
              </option>
            ))}
          </Field>
        ) : (
          <Field {...shared} type={kind in TYPE && kind !== 'url' ? TYPE[kind as keyof typeof TYPE] : 'text'} inputMode={kind === 'url' ? 'url' : undefined} />
        )}
        {problems[key] && <em role="alert">{problems[key]}</em>}
      </S.BoxLabel>
    );
  };

  return (
    <S.Form
      noValidate
      aria-label={card.name}
      onSubmit={(event) => {
        event.preventDefault();
        if (changed && !saving) onSave();
      }}
    >
      <h2>{card.name}</h2>
      <p>{card.note}</p>
      {card.key === 'web' && proof && (
        <S.Proofs>
          <S.ProofRow>
            <div>
              <b>Case studies</b>
              <span>{shownText(proof.studies)}</span>
            </div>
            <QuietButton type="button" onClick={() => onAdd('posts')} aria-label={proof.studies.shown + proof.studies.hidden ? 'Open case studies' : 'Add a case study'}>
              {proof.studies.shown + proof.studies.hidden ? 'Open' : 'Add'}
            </QuietButton>
          </S.ProofRow>
          <S.ProofRow>
            <div>
              <b>Certificates</b>
              <span>
                {shownText(proof.papers)}
                {proof.papers.outOfDate > 0 && <em>, {proof.papers.outOfDate} out of date</em>}
              </span>
            </div>
            <QuietButton type="button" onClick={() => onAdd('documents')} aria-label={proof.papers.shown + proof.papers.hidden ? 'Open certificates' : 'Add a certificate'}>
              {proof.papers.shown + proof.papers.hidden ? 'Open' : 'Add'}
            </QuietButton>
          </S.ProofRow>
        </S.Proofs>
      )}
      <S.Boxes>
        {card.key === 'reach' && (
          <S.LogoRow>
            <LogoUpload logoUrl={profile?.logoUrl} companyName={values.name} editable onLogoChange={company.retry} />
            <span>Your logo. Press the pencil to change it.</span>
          </S.LogoRow>
        )}
        {card.boxes.filter((one) => !one.extra || shown.includes(one)).map(box)}
        {extras.length > shown.length && (
          <S.MoreButton onClick={() => setShown(extras)}>{card.key === 'reach' ? 'Add another number, email or fax' : 'Add one more line'}</S.MoreButton>
        )}
      </S.Boxes>
      {changed || !onSend ? (
        <S.FormActions>
          <MainButton type="submit" className="wide" disabled={saving || !changed}>
            {saving ? 'Saving' : 'Save'}
          </MainButton>
          <QuietButton onClick={onCancel} disabled={saving}>
            Cancel
          </QuietButton>
        </S.FormActions>
      ) : (
        <>
          <S.FormActions>
            <S.SendButton type="button" className="wide" onClick={onSend} disabled={Boolean(notYet)}>
              <IosShareRoundedIcon fontSize="small" />
              {card.send}
            </S.SendButton>
          </S.FormActions>
          {notYet && <S.Hint>{notYet}</S.Hint>}
        </>
      )}
    </S.Form>
  );
};
