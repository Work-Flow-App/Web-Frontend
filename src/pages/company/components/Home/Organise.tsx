import React from 'react';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import type { QuickActionConfig, QuickActionId, WidgetConfig, WidgetId } from '../../dashboardPreferences';
import * as S from './Home.styles';

const GROUPS = [
  { title: 'Financial', start: 'money_' },
  { title: 'Charts', start: 'chart_' },
  { title: 'Customers and work', start: 'work_' },
];

interface OrganiseProps {
  widgets: WidgetConfig[];
  actions: QuickActionConfig[];
  onCard: (id: WidgetId) => void;
  onAction: (id: QuickActionId) => void;
  onReset: () => void;
  onDone: () => void;
}

const Pick: React.FC<{ label: string; on: boolean; onClick: () => void }> = ({ label, on, onClick }) => (
  <S.Choice $on={on} aria-pressed={on} onClick={onClick}>
    <span><b>{label}</b><small>{on ? 'On your page' : 'Press to add'}</small></span>
    <i>{on ? <CheckRoundedIcon /> : <AddRoundedIcon />}</i>
  </S.Choice>
);

/** Everything someone can put on their dashboard. It is only on the page while they organise it. */
export const Organise: React.FC<OrganiseProps> = ({ widgets, actions, onCard, onAction, onReset, onDone }) => (
  <S.Library aria-labelledby="organise">
    <header>
      <span>
        <h2 id="organise">Your charts and money</h2>
        <p>Press one to add it below. Press it again to take it off. The small boxes above can be hidden too.</p>
      </span>
      <S.Btn type="button" onClick={onDone}>Done</S.Btn>
    </header>
    {GROUPS.map(({ title, start }) => (
      <React.Fragment key={start}>
        <h3>{title}</h3>
        <S.Choices>
          {widgets.filter(({ id }) => id.startsWith(start)).sort((a, b) => a.label.localeCompare(b.label)).map(({ id, label, visible }) => <Pick key={id} label={label} on={visible} onClick={() => onCard(id)} />)}
        </S.Choices>
      </React.Fragment>
    ))}
    <h3>Quick buttons <span>at the top of your page</span></h3>
    <S.Choices>{actions.map(({ id, label, visible }) => <Pick key={id} label={label} on={visible} onClick={() => onAction(id)} />)}</S.Choices>
    <S.Btn type="button" $look="plain" onClick={onReset} sx={{ mt: 3 }}>Put everything back as it was</S.Btn>
  </S.Library>
);
