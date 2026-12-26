import React, { useState } from 'react';
import { useMediaQuery, useTheme } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import AccountBalanceRoundedIcon from '@mui/icons-material/AccountBalanceRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import WorkspacePremiumRoundedIcon from '@mui/icons-material/WorkspacePremiumRounded';
import PhoneRoundedIcon from '@mui/icons-material/PhoneRounded';
import PlaceRoundedIcon from '@mui/icons-material/PlaceRounded';
import { useCompanyRole } from '../../../../../contexts/CompanyRoleContext';
import { useSnackbar } from '../../../../../contexts/SnackbarContext';
import { useSubscription } from '../../../../../contexts/SubscriptionContext';
import { queries } from '../../../../../services/queries';
import { copyToClipboard } from '../../../../../utils/clipboard';
import { CARDS, addressOf, canBePaid, cardOf, emailOf, messageOf, phoneOf, valuesOf, webPageLink, type CardKey, type FieldKey } from './company';
import { CardFace, type WebPage } from './CardFace';
import { CardForm } from './CardForm';
import { proofOf } from './proof';
import type { Company } from './useCompany';
import * as S from './Wallet.styles';

const ICONS = { reach: PhoneRoundedIcon, pay: AccountBalanceRoundedIcon, visit: PlaceRoundedIcon, web: WorkspacePremiumRoundedIcon };
const NOT_YET: Record<CardKey, string> = {
  reach: 'Add a phone number or an email first.',
  pay: 'Type your bank details. The card fills in as you go.',
  visit: 'Type your address. The card fills in as you go.',
  web: 'Switch your page on first, then you can send it.',
};

interface WalletProps {
  company: Company;
  /** Asks about what isn't saved before going on */
  before: (then: () => void) => void;
  onAdd: (what: 'posts' | 'documents') => void;
}
/** More than anyone counts; the API gives 20 otherwise */
const EVERY = 200;

/** The company's details as four cards: press one and it opens. */
export const Wallet: React.FC<WalletProps> = ({ company, before, onAdd }) => {
  const theme = useTheme();
  const small = useMediaQuery(theme.breakpoints.down('md'));
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  const { showSuccess, showError } = useSnackbar();
  const { canManageFinances: canChange, canManagePublicProfile, canManageSubscription } = useCompanyRole();
  const planType = useSubscription().status?.planType;
  const [openKey, setOpenKey] = useState<CardKey>('reach');
  const [changing, setChanging] = useState(false);

  const posts = useQuery(queries.companyPosts(EVERY));
  const documents = useQuery(queries.companyDocuments());
  // When one of them can't load, the card shows the other instead of nothing
  const proof = posts.isLoading || documents.isLoading ? undefined : proofOf(posts.data ?? [], documents.data ?? [], dayjs().format('YYYY-MM-DD'));

  const { profile, values } = company;
  if (!profile) return null;
  const saved = valuesOf(profile);
  const on = profile.publicProfileEnabled ?? false;
  // Older backends don't say which plan it is, and then nothing is held back
  const needsUpgrade = Boolean(planType) && planType !== 'PROFESSIONAL';
  const web: WebPage = {
    on,
    needsUpgrade,
    link: on && !needsUpgrade ? webPageLink(window.location.origin, profile.publicId, profile.name) : '',
    canSwitch: canManagePublicProfile,
    canUpgrade: canManageSubscription,
    busy: company.switching,
    onSwitch: company.showWebPage,
  };
  const card = CARDS.find(({ key }) => key === openKey)!;
  const ways = [phoneOf(values), emailOf(values)].filter(Boolean).join(', ');
  const address = addressOf(values).join(', ');
  /** What a closed card says, and the button on it while there is something to do */
  const closed: Record<CardKey, { says: string; todo?: string }> = {
    reach: ways ? { says: ways } : { says: 'Customers have no way to call or write to you', todo: 'Add' },
    pay: canBePaid(values) ? { says: `Account ending ${values.accountNo.replace(/\s/g, '').slice(-4)}` } : { says: 'Your invoices have no bank account on them', todo: 'Add' },
    visit: address ? { says: address } : { says: 'Your invoices have no address on them', todo: 'Add' },
    web: !on ? { says: 'Your page is hidden from customers', todo: 'Set up' } : { says: needsUpgrade ? 'Nobody can see your page on your plan' : 'Customers can see your page' },
  };

  const send = async (key: CardKey) => {
    const text = messageOf(key, saved, web.link);
    if (!text) return showError(NOT_YET[key]);
    // A phone has its own window for sending; on a computer that window is slow and often empty
    if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try {
        return await navigator.share({ text });
      } catch (error) {
        if ((error as Error).name === 'AbortError') return;
      }
    }
    if (await copyToClipboard(text)) showSuccess('Copied. Paste it into a message to your customer.');
    else showError('Couldn’t copy it. Please try again.');
  };

  const save = async () => {
    const wrong = await company.save();
    if (wrong === null) setChanging(false);
    else if (wrong !== 'failed') {
      const [first] = Object.keys(wrong) as FieldKey[];
      setOpenKey(cardOf(first));
    }
  };
  const stop = () => {
    company.undo();
    setChanging(false);
  };
  const beside = !small && canChange;

  return (
    <S.Layout $form={beside}>
      <div>
        {CARDS.map(({ key, name }) => {
          const Icon = ICONS[key];
          const open = key === openKey;
          const { says, todo } = closed[key];
          // On a phone the boxes to fill in open at once, instead of after one more press
          const openCard = () => {
            setOpenKey(key);
            if (todo && key !== 'web' && canChange && !beside) setChanging(true);
          };
          return (
            <S.Card key={key} $card={key} aria-label={name}>
              <S.CardTop $card={key} aria-expanded={open} onClick={() => !open && before(openCard)}>
                <S.CardIcon $card={key}>
                  <Icon />
                </S.CardIcon>
                <S.CardWords>
                  <h2>{name}</h2>
                  {!open && <span>{says}</span>}
                </S.CardWords>
                {!open && (todo && canChange ? <S.Todo $card={key}>{todo}</S.Todo> : <ExpandMoreRoundedIcon />)}
              </S.CardTop>
              <S.Slide $open={open} inert={!open}>
                <div>
                  <CardFace card={key} open={open} profile={profile} values={values} saved={saved} web={web} proof={proof} />
                  {!beside && (
                    <S.Actions>
                      <S.CardButton $card={key} $main onClick={() => void send(key)}>
                        <SendRoundedIcon /> {phone ? 'Send' : 'Send to a customer'}
                      </S.CardButton>
                      {canChange && (
                        <S.CardButton $card={key} onClick={() => setChanging(true)}>
                          <EditRoundedIcon /> Change
                        </S.CardButton>
                      )}
                    </S.Actions>
                  )}
                </div>
              </S.Slide>
            </S.Card>
          );
        })}
      </div>
      {beside && <CardForm key={openKey} card={card} company={company} onSave={() => void save()} onCancel={stop} onSend={() => void send(openKey)} notYet={messageOf(openKey, saved, web.link) ? undefined : NOT_YET[openKey]} proof={proof} onAdd={onAdd} />}
      {!beside && canChange && (
        <S.Sheet anchor="bottom" open={changing} onClose={() => before(stop)} slotProps={{ paper: { role: 'dialog', 'aria-label': `Change ${card.name}` } }}>
          <S.Close onClick={() => before(stop)} aria-label="Close">
            <CloseRoundedIcon />
          </S.Close>
          <CardForm key={openKey} card={card} company={company} onSave={() => void save()} onCancel={stop} proof={proof} onAdd={onAdd} />
        </S.Sheet>
      )}
    </S.Layout>
  );
};
