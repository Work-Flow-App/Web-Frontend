import React from 'react';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import { factsOf, type SortKey } from './jobRows';
import { Ring } from './Ring';
import type { AllJobsState } from './useAllJobs';
import { Who } from './Who';
import * as S from './AllJobs.styles';

interface JobTableProps {
  list: AllJobsState;
  money: (value?: number) => string;
  canPick: boolean;
  marked?: number;
  onOpen: (id: number) => void;
}

/** Every fact about every job. Each column holds two of them, so it fits without moving sideways. */
export const JobTable: React.FC<JobTableProps> = ({ list, money, canPick, marked, onOpen }) => {
  const { rows, picked, sort, workers, boxes } = list;
  const everyone = rows.length > 0 && rows.every((row) => picked.includes(row.id));
  const head = (key: SortKey, name: string, more: { className?: string; $end?: boolean } = {}) => (
    <S.HeadButton
      {...more}
      $on={sort.by === key}
      $up={sort.up}
      role="columnheader"
      aria-sort={sort.by === key ? (sort.up ? 'ascending' : 'descending') : 'none'}
      onClick={() => list.sortBy(key)}
    >
      <span>{name}</span>
      <ExpandMoreRoundedIcon />
    </S.HeadButton>
  );

  return (
    <S.Sheet as="div" $busy={list.busy}>
      <S.Slide>
        <div role="table" aria-label="Jobs">
          <S.HeadRow role="row">
            <span role="columnheader" aria-label="Choose">
              {canPick && (
                <S.TickButton role="checkbox" aria-checked={everyone ? true : picked.length ? 'mixed' : false} aria-label="Choose all jobs on screen" onClick={() => list.setPicked(everyone ? [] : rows.map((row) => row.id))}>
                  <S.Tick $on={picked.length > 0}>{everyone ? <CheckRoundedIcon /> : <RemoveRoundedIcon />}</S.Tick>
                </S.TickButton>
              )}
            </span>
            {head('job', 'Job')}
            {head('customer', 'Customer, client', { className: 'pin' })}
            {head('place', 'Postcode, address')}
            {head('template', 'Template, workflow', { className: 'work' })}
            {head('step', 'Step now')}
            <span role="columnheader">Who</span>
            {head('value', 'Value', { $end: true })}
          </S.HeadRow>
          {rows.map((row) => {
            const on = picked.includes(row.id);
            const facts = boxes.length ? factsOf(boxes, row.job) : [];
            const work = [row.template, row.workflow].filter(Boolean).join(', ');
            return (
              <S.JobRow key={row.id} role="row" $picked={on} $marked={marked === row.id} data-job={row.id} onClick={() => onOpen(row.id)}>
                <span role="cell">
                  {canPick && (
                    <S.TickButton
                      role="checkbox"
                      aria-checked={on}
                      aria-label={`Choose job ${row.no}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        list.pick(row.id);
                      }}
                    >
                      <S.Tick $on={on}>
                        <CheckRoundedIcon />
                      </S.Tick>
                    </S.TickButton>
                  )}
                </span>
                <S.Cell role="cell">
                  <b>{row.no}</b>
                  <small>{row.created}</small>
                </S.Cell>
                <S.Cell role="cell" className="pin">
                  <S.NameButton
                    onClick={(event) => {
                      event.stopPropagation();
                      onOpen(row.id);
                    }}
                  >
                    <b title={row.customer}>{row.customer || row.client || 'No customer'}</b>
                  </S.NameButton>
                  <small title={row.client}>{row.client || 'No client'}</small>
                </S.Cell>
                <S.Cell role="cell" title={row.address}>
                  <b>
                    {row.place || 'No address'}
                    {row.town && <i>{row.town}</i>}
                  </b>
                  {row.street && <small>{row.street}</small>}
                  <small className="tight">{work}</small>
                </S.Cell>
                <S.Cell role="cell" className="work">
                  <b title={row.template}>{row.template || 'No template'}</b>
                  <small title={row.workflow}>{row.workflow || 'No workflow'}</small>
                </S.Cell>
                <S.StepCell role="cell">
                  <Ring step={row.step} />
                  <S.Cell $tone={row.step.tone}>
                    <b title={row.step.name}>{row.step.loading ? '\u00a0' : row.step.name}</b>
                    {(row.step.says || row.step.loading) && <small>{row.step.says || '\u00a0'}</small>}
                  </S.Cell>
                </S.StepCell>
                <span role="cell">
                  <Who ids={row.workerIds} workers={workers} />
                </span>
                <S.Cell role="cell" $end>
                  <b>{money(row.value) || 'No price'}</b>
                  <small>{row.status}</small>
                </S.Cell>
                {facts.length > 0 && (
                  <S.Facts role="cell">
                    {facts.map((fact) => (
                      <span key={fact.id}>
                        <i>{fact.label}</i>
                        {fact.text}
                      </span>
                    ))}
                  </S.Facts>
                )}
              </S.JobRow>
            );
          })}
        </div>
      </S.Slide>
    </S.Sheet>
  );
};
