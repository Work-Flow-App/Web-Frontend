import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AskDialog } from '../../../components/UI/AskDialog';
import { Loader } from '../../../components/UI/Loader/Loader';
import { MainButton } from '../../jobs/components/JobOverview/JobOverview.styles';
import { useLeave } from '../../jobs/components/NewJob/useLeave';
import { BillingSettings } from '../../settings/BillingSettings';
import { DocumentsTab, PostsTab } from './components';
import { Wallet, useCompany } from './components/Wallet';
import * as S from './components/Wallet/Wallet.styles';

const TABS = [
  { key: 'overview', name: 'Overview' },
  { key: 'posts', name: 'Case studies' },
  { key: 'documents', name: 'Certificates' },
  { key: 'billing', name: 'Billing' },
];

export const CompanyProfile: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const tab = TABS.find(({ key }) => key === params.get('tab'))?.key ?? 'overview';
  const company = useCompany();
  const { changed } = company;
  useLeave(changed, '', '');

  // What to go on with, once they said what to do with their changes
  const [waiting, setWaiting] = useState<{ go: () => void } | null>(null);
  const before = (go: () => void) => (changed ? setWaiting({ go }) : go());

  // A case study that isn't saved yet, and the tab they pressed while writing it
  const [writing, setWriting] = useState(false);
  const [leaving, setLeaving] = useState<string | null>(null);

  const goTo = (key: string) => (writing ? setLeaving(key) : before(() => setParams({ tab: key }, { replace: true })));

  return (
    <S.Page>
      <S.Title>Your company</S.Title>
      <S.Tabs aria-label="Your company">
        {TABS.map(({ key, name }) => (
          <S.Tab key={key} $on={tab === key} aria-current={tab === key ? 'page' : undefined} onClick={() => tab !== key && goTo(key)}>
            {name}
          </S.Tab>
        ))}
      </S.Tabs>

      {tab === 'documents' && <DocumentsTab />}
      {tab === 'posts' && <PostsTab company={company} onChanged={setWriting} onPlans={() => goTo('billing')} />}
      {tab === 'billing' && <BillingSettings />}
      {tab === 'overview' &&
        (company.loading ? (
          <Loader size={36} centered minHeight="360px" />
        ) : company.failed ? (
          <S.Trouble role="alert">
            <h2>Couldn’t load your company</h2>
            <p>Check your connection and try again.</p>
            <MainButton onClick={company.retry}>Try again</MainButton>
          </S.Trouble>
        ) : (
          <Wallet company={company} before={before} onAdd={goTo} />
        ))}

      <AskDialog
        open={waiting !== null}
        title="Save your changes?"
        text="You changed something on this card."
        choices={[
          {
            label: 'Save',
            look: 'main',
            onPick: async () => {
              const wrong = await company.save();
              if (wrong === null) waiting?.go();
              setWaiting(null);
            },
          },
          {
            label: 'Don’t save',
            look: 'danger',
            onPick: () => {
              company.undo();
              waiting?.go();
              setWaiting(null);
            },
          },
          { label: 'Keep editing', look: 'plain', onPick: () => setWaiting(null) },
        ]}
        onClose={() => setWaiting(null)}
      />
      <AskDialog
        open={leaving !== null}
        title="Throw away what you wrote?"
        text="It isn’t saved yet."
        choices={[
          { label: 'Keep writing', look: 'main', onPick: () => setLeaving(null) },
          {
            label: 'Throw it away',
            look: 'danger',
            onPick: () => {
              setParams({ tab: leaving! }, { replace: true });
              setLeaving(null);
            },
          },
        ]}
        onClose={() => setLeaving(null)}
      />
    </S.Page>
  );
};
