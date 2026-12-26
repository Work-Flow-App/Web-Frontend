import React from 'react';
import { factsOf } from './jobRows';
import { Ring } from './Ring';
import type { AllJobsState } from './useAllJobs';
import { Who } from './Who';
import * as S from './AllJobs.styles';

/** The same facts as the table, one card per job, for a phone. */
export const JobCards: React.FC<{ list: AllJobsState; money: (value?: number) => string; marked?: number; onOpen: (id: number) => void }> = ({ list, money, marked, onOpen }) => (
  <S.CardList>
    {list.rows.map((row) => (
      <S.JobCard key={row.id} as="li" $marked={marked === row.id} data-job={row.id} onClick={() => onOpen(row.id)}>
        <S.CardTop>
          <S.Cell>
            <S.NameButton
              onClick={(event) => {
                event.stopPropagation();
                onOpen(row.id);
              }}
            >
              <b>{row.customer || row.client || 'No customer'}</b>
            </S.NameButton>
            <small>
              Job {row.no}
              {row.created && `, ${row.created}`}
            </small>
          </S.Cell>
          <S.Cell $end>
            <b>{money(row.value) || 'No price'}</b>
            <small>{row.status}</small>
          </S.Cell>
        </S.CardTop>
        <S.CardStep>
          <Ring step={row.step} size={42} />
          <S.Cell $tone={row.step.tone}>
            <b>{row.step.loading ? '\u00a0' : row.step.name}</b>
            {(row.step.says || row.step.loading) && <small>{row.step.says || '\u00a0'}</small>}
          </S.Cell>
          <Who ids={row.workerIds} workers={list.workers} />
        </S.CardStep>
        <S.CardFacts>
          <dt>Where</dt>
          <dd>
            <b>{row.place || 'No address'}</b> <span>{[row.street, row.town].filter(Boolean).join(', ')}</span>
          </dd>
          <dt>Work</dt>
          <dd>{[row.template, row.workflow].filter(Boolean).join(', ') || 'No template'}</dd>
          <dt>Client</dt>
          <dd>{row.client || 'None'}</dd>
          {list.boxes.length > 0 &&
            factsOf(list.boxes, row.job).map((fact) => (
              <React.Fragment key={fact.id}>
                <dt>{fact.label}</dt>
                <dd>{fact.text}</dd>
              </React.Fragment>
            ))}
        </S.CardFacts>
      </S.JobCard>
    ))}
  </S.CardList>
);
