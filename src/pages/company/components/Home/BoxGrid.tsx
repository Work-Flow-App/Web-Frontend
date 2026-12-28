import React from 'react';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import AssignmentTurnedInRoundedIcon from '@mui/icons-material/AssignmentTurnedInRounded';
import HandymanRoundedIcon from '@mui/icons-material/HandymanRounded';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import MapRoundedIcon from '@mui/icons-material/MapRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import BeachAccessRoundedIcon from '@mui/icons-material/BeachAccessRounded';
import { boxOf, type BoxId, type WidgetConfig, type WidgetId } from '../../dashboardPreferences';
import { busiestDay } from './homeRules';
import { WorkerFace } from './homeParts';
import type { HomeData } from './useHome';
import { useMoney } from './useMoney';
import * as S from './Home.styles';
import { plural } from '../../../../utils/words';

/** Tiny bars, only to show the shape. The numbers are in the box when it opens. */
const Spark: React.FC<{ values: number[] }> = ({ values }) => {
  const most = Math.max(...values, 1);
  return (
    <span style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: '100%' }}>
      {values.map((value, i) => <i key={i} style={{ width: 9, height: `${Math.max(12, (value / most) * 100)}%`, borderRadius: 3, background: 'currentColor', opacity: value === most ? 0.9 : 0.28 }} />)}
    </span>
  );
};
const Split: React.FC<{ values: number[] }> = ({ values }) => (
  <span style={{ display: 'flex', gap: 2, width: 96, height: 9 }}>
    {values.map((value, i) => value > 0 && <i key={i} style={{ flex: value, minWidth: 4, borderRadius: 3, background: 'currentColor', opacity: [0.28, 0.9, 0.5][i] }} />)}
  </span>
);

function useBoxFacts(home: HomeData): Record<BoxId, { value: string; small: React.ReactNode }> {
  const say = useMoney();
  const { team, stats, stages, places, money, weeks, jobs, tools, certificates, leave } = home;
  const none = home.failed.length > 0 ? '—' : '…';
  const working = team?.filter((row) => !row.free) ?? [];
  const asking = leave?.filter((one) => one.status === 'PENDING').length ?? 0;
  const parts = [money?.waitingApprovalValue ?? 0, money?.approvedValue ?? 0, money?.invoicedValue ?? 0];
  const day = busiestDay(weeks);
  const perDay = weeks[0]?.days.map((_, d) => weeks.reduce((sum, week) => sum + (week.days[d] ?? 0), 0)) ?? [];
  const pinned = new Set(places?.map((place) => place.jobId)).size;
  return {
    team: { value: team ? (team.length ? `${working.length} of ${team.length} busy` : 'Nobody yet') : none, small: <S.Faces>{team?.slice(0, 4).map((row) => <WorkerFace key={row.worker.id} worker={row.worker} size={28} />)}</S.Faces> },
    jobs: { value: stats ? `${stats.inProgress ?? 0} running` : none, small: <Split values={[stats?.newJobs ?? 0, stats?.inProgress ?? 0, stats?.completed ?? 0]} /> },
    flow: { value: home.events ? plural(stages.reduce((sum, stage) => sum + stage.count, 0), 'job') : none, small: <Spark values={stages.slice(0, 8).map((stage) => stage.count)} /> },
    map: { value: places ? plural(pinned, 'job') : none, small: <MapRoundedIcon /> },
    invoiced: { value: say(money?.invoicedValue), small: <ReceiptLongRoundedIcon /> },
    quotes: { value: money ? say(parts[0] + parts[1] + parts[2]) : '—', small: <Split values={parts} /> },
    days: { value: jobs ? (day ?? 'None yet') : none, small: <Spark values={perDay} /> },
    happened: { value: 'See it', small: <HistoryRoundedIcon /> },
    tools: { value: tools ? `${tools.assetsInUse ?? 0} out` : none, small: <HandymanRoundedIcon /> },
    forms: { value: 'See them', small: <AssignmentTurnedInRoundedIcon /> },
    certificates: { value: certificates ? (certificates.length ? `${certificates.length} ending` : 'All fine') : none, small: <VerifiedRoundedIcon /> },
    off: { value: leave ? (asking ? `${asking} asking` : 'None') : none, small: <BeachAccessRoundedIcon /> },
  };
}

interface BoxGridProps {
  home: HomeData;
  boxes: WidgetConfig[];
  /** The box that is open beside them */
  open?: string;
  organising: boolean;
  onOpen: (id: BoxId) => void;
  onToggle: (id: WidgetId) => void;
}

export const BoxGrid: React.FC<BoxGridProps> = ({ home, boxes, open, organising, onOpen, onToggle }) => {
  const facts = useBoxFacts(home);
  return (
    <S.Boxes>
      {boxes.filter((box) => organising || box.visible).map(({ id, label, visible }) => {
        const box = boxOf(id);
        const { value, small } = facts[box];
        const on = !organising && open === box;
        return (
          <S.Tile key={id} $on={on} $off={!visible} aria-pressed={organising ? visible : on} onClick={() => (organising ? onToggle(id) : onOpen(box))}>
            {organising && <S.Mark $add={!visible}>{visible ? <RemoveRoundedIcon /> : <AddRoundedIcon />}</S.Mark>}
            <span className="name">{label}</span>
            <span className="value">{value}</span>
            <span className="small" aria-hidden="true">{small}</span>
          </S.Tile>
        );
      })}
    </S.Boxes>
  );
};
