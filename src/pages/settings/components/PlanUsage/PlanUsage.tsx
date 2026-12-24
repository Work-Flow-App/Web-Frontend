import React from 'react';
import { Button } from '@mui/material';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import { buildCells, type MeterKind, type PlanMeter } from '../../../../utils/planUsage';
import * as S from './PlanUsage.styles';

interface PlanUsageProps {
  meters: PlanMeter[];
  /** Opens the add-ons dialog. Leave out when this company can't buy add-ons. */
  onAddMore?: () => void;
}

const ADD_LABEL: Partial<Record<MeterKind, string>> = { seats: 'Change seats', storage: 'Change storage' };

/** Above this many seats, people become squares so the tile stays small. */
const MAX_PEOPLE_DRAWN = 30;
const MAX_LARGE_PEOPLE = 5;

const describeCell = ({ kind, drawnIn }: PlanMeter, perCell: number): string => {
  if (kind === 'jobs') return perCell === 1 ? 'Each square is one job' : `Each square is ${perCell} jobs`;
  if (kind === 'storage') return `Each box is ${perCell} ${drawnIn}`;
  if (kind === 'documents') return perCell === 1 ? 'Each square is one document' : `Each square is ${perCell} documents`;
  return 'Includes office staff and pending invites';
};

const columnsFor = (kind: MeterKind, count: number): number => {
  // At least 5, so a limit of 1 or 2 GB doesn't become one or two giant boxes
  if (kind === 'storage') return Math.min(Math.max(count, 5), 10);
  if (kind === 'documents') return 25;
  // The jobs tile is as tall as the two beside it, so a small limit gets bigger squares to fill it
  if (kind === 'jobs' && count <= 10) return Math.min(count, 5);
  // Rows of 10 can be counted at a glance
  return Math.min(count, count > 100 ? 20 : 10);
};

/** Most marks a tile draws before they start to stand for more than one. */
const maxCellsFor = ({ kind, drawnIn }: PlanMeter): number => {
  if (kind === 'jobs') return 200;
  return drawnIn === 'MB' ? 30 : 100;
};

const UsageTile: React.FC<{ meter: PlanMeter; onAddMore?: () => void }> = ({ meter, onAddMore }) => {
  const { kind, level } = meter;
  const isJobs = kind === 'jobs';
  const addLabel = ADD_LABEL[kind];
  const drawPeople = kind === 'seats' && meter.limitCount <= MAX_PEOPLE_DRAWN;
  const { fills, perCell } = buildCells(meter.usedCount, meter.limitCount, maxCellsFor(meter));

  return (
    <S.Tile $kind={kind}>
      <S.TopRow>
        <S.Label>{meter.label}</S.Label>
        {meter.resets && <span>{meter.resets}</span>}
      </S.TopRow>
      <S.Value $big={isJobs}>
        {meter.used} <S.Limit $big={isJobs}>of {meter.limit}</S.Limit>
      </S.Value>

      {/* The numbers above and below say the same thing in words */}
      {drawPeople ? (
        <S.People aria-hidden="true">
          {fills.map((fill, i) => (
            <S.Person key={i} $taken={fill > 0} $small={fills.length > MAX_LARGE_PEOPLE}>
              <PersonRoundedIcon />
            </S.Person>
          ))}
        </S.People>
      ) : (
        <S.Cells aria-hidden="true" $columns={columnsFor(kind, fills.length)}>
          {fills.map((fill, i) => (
            <S.Cell key={i} $fill={fill} $level={level} $onLime={isJobs} />
          ))}
        </S.Cells>
      )}

      <S.Foot>
        <S.Note $level={level} $onLime={isJobs}>
          {meter.note}
        </S.Note>
        <S.Hint>{describeCell(meter, perCell)}</S.Hint>
        {addLabel && onAddMore && (
          <S.Action>
            <Button variant="outlined" size="small" onClick={onAddMore}>
              {addLabel}
            </Button>
          </S.Action>
        )}
      </S.Foot>
    </S.Tile>
  );
};

/** Plan usage drawn from what it counts: a square per job, a person per seat, a box per GB (or per few MB on small plans). */
export const PlanUsage: React.FC<PlanUsageProps> = ({ meters, onAddMore }) => (
  <S.Container>
    <S.Board>
      {meters.map((meter) => (
        <UsageTile key={meter.kind} meter={meter} onAddMore={onAddMore} />
      ))}
    </S.Board>
  </S.Container>
);
