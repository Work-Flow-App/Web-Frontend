import React, { useState } from 'react';
import { ButtonBase, Dialog, useMediaQuery, useTheme } from '@mui/material';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import type { JobResponse } from '../../../../services/api';
import { WorkerFace } from './WorkerFace';
import { currentStepIndex } from './jobRules';
import { changesOf, changesText, gapsText, giveAll, peopleFor, stepsWith, teamOf, toggleEverywhere, toggleOn, type Team } from './teamRules';
import type { JobSteps } from './useJobSteps';
import * as S from './ChooseTeam.styles';
import { firstName, plural } from '../../../../utils/words';

/** With fewer people than this, everyone fits on screen and a search box is only in the way */
const SEARCH_FROM = 9;
/** Faces on a closed step on a phone; the rest is a number */
const FEW = 3;

interface ChooseTeamProps {
  job: JobResponse;
  jobSteps: JobSteps;
  onClose: () => void;
}

/** Press a face to give someone every step that's left, or change one step at a time. */
export const ChooseTeam: React.FC<ChooseTeamProps> = ({ job, jobSteps, onClose }) => {
  const { workers, workerOf, saveTeam } = jobSteps;
  const phone = useMediaQuery(useTheme().breakpoints.down('sm'), { noSsr: true });
  // As it was when the window opened, so nothing moves under the pointer
  const [steps] = useState(jobSteps.steps);
  const [before] = useState(() => teamOf(steps));
  const [people] = useState(() => peopleFor(workers, before));
  const [team, setTeam] = useState(before);
  // Someone taken off the last step stays in the rows, so they can go back on
  const [shown, setShown] = useState(() => new Set(Object.values(before).flat()));
  const [openStep, setOpenStep] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState('');

  const left = Object.keys(team).length;
  const finished = steps.length - left;
  const nameOf = (id: number) => workerOf(id)?.name || 'Former worker';
  const now = steps[currentStepIndex(steps)]?.id;
  const wanted = search.trim().toLowerCase();
  const found = people.filter((worker) => !wanted || worker.name?.toLowerCase().includes(wanted));
  // In the same order everywhere
  const crew = people.map(({ id }) => id!).filter((id) => shown.has(id));
  const onJob = crew.filter((id) => stepsWith(team, id) > 0);
  const changes = changesOf(before, team);

  const change = (next: Team) => {
    setTeam(next);
    setProblem('');
  };

  const press = (id: number) => {
    const next = toggleEverywhere(team, id);
    change(next);
    setShown((old) => {
      const all = new Set(old);
      if (stepsWith(next, id)) all.add(id);
      else all.delete(id);
      return all;
    });
  };

  const save = async () => {
    setSaving(true);
    const failed = await saveTeam(changes);
    if (!failed) return onClose();
    setProblem(failed);
    setSaving(false);
  };

  const toggles = (stepId: number, name: string) => (
    <S.Toggles role="group" aria-label={`Who does ${name}`}>
      {crew.map((id) => {
        const on = team[stepId].includes(id);
        return (
          <S.Toggle key={id} $on={on} aria-pressed={on} aria-label={nameOf(id)} title={nameOf(id)} onClick={() => change(toggleOn(team, stepId, id))}>
            <WorkerFace id={id} worker={workerOf(id)} letters={2} />
          </S.Toggle>
        );
      })}
    </S.Toggles>
  );

  return (
    <Dialog
      open
      fullScreen={phone}
      // Pressing beside the window must not throw away what was chosen
      onClose={(_, reason) => !saving && !(reason === 'backdropClick' && changes.length) && onClose()}
      aria-labelledby="choose-team"
      slotProps={{ paper: { sx: S.windowPaper } }}
    >
      <S.Band>
        <S.BandTop>
          <div>
            <h1 id="choose-team">Who&apos;s on Job {job.jobRef ?? job.id}?</h1>
            <p>{phone ? 'Press a face. They get all steps left.' : "Press a face. They get every step that's left."}</p>
          </div>
          <S.Close aria-label="Close" disabled={saving} onClick={onClose}>
            <CloseRoundedIcon />
          </S.Close>
        </S.BandTop>
        {people.length >= SEARCH_FROM && <S.Search type="search" value={search} placeholder="Find a person" aria-label="Find a person" onChange={(event) => setSearch(event.target.value)} />}
        <S.People role="group" aria-label="People">
          {found.map((worker) => {
            const id = worker.id!;
            const count = stepsWith(team, id);
            return (
              <S.Person key={id} $on={count > 0} aria-pressed={count === left ? true : count ? 'mixed' : false} onClick={() => press(id)}>
                <span className="ring">
                  <WorkerFace id={id} worker={worker} letters={2} />
                  {count > 0 && (
                    <span className="tick">
                      <CheckRoundedIcon />
                    </span>
                  )}
                </span>
                <b>{phone ? firstName(worker.name || 'No name') : worker.name || 'No name'}</b>
                <small>{count === left ? `All ${plural(left, 'step')}` : count ? plural(count, 'step') : 'Not on it'}</small>
              </S.Person>
            );
          })}
          {!found.length && <p>Nobody with that name.</p>}
        </S.People>
      </S.Band>

      <S.Head>
        <span>
          <b>{plural(left, 'step')} left</b>
          {finished > 0 && !phone && `, ${finished} finished and unchanged`}
        </span>
        {onJob.some((id) => stepsWith(team, id) < left) && <S.GiveAll onClick={() => change(giveAll(team, onJob))}>Give them every step</S.GiveAll>}
      </S.Head>

      <S.List aria-label="Steps left">
        {steps.map((step, index) => {
          const id = step.id;
          if (id === undefined || !team[id]) return null;
          const name = step.name || `Step ${index + 1}`;
          const line = (
            <>
              <S.Number $now={id === now}>{index + 1}</S.Number>
              <span className="name">
                {name}
                {!team[id].length && <small>Nobody yet</small>}
              </span>
            </>
          );
          const on = crew.filter((worker) => team[id].includes(worker));
          const open = openStep === id;
          return (
            <S.Step key={id}>
              {phone && crew.length > 0 ? (
                <>
                  <S.StepLine as={ButtonBase} aria-expanded={open} aria-label={`${name}, ${on.length ? on.map(nameOf).join(', ') : 'nobody yet'}`} onClick={() => setOpenStep(open ? null : id)}>
                    {line}
                    <span className="few">
                      {on.slice(0, FEW).map((worker) => (
                        <WorkerFace key={worker} id={worker} worker={workerOf(worker)} letters={2} />
                      ))}
                      {on.length > FEW && <small>+{on.length - FEW}</small>}
                    </span>
                    <ExpandMoreRoundedIcon />
                  </S.StepLine>
                  {open && toggles(id, name)}
                </>
              ) : (
                <S.StepLine>
                  {line}
                  {crew.length > 0 && toggles(id, name)}
                </S.StepLine>
              )}
            </S.Step>
          );
        })}
      </S.List>

      <S.Foot>
        {/* A pop-up message would cover the button to try again */}
        <p aria-live="polite" className={problem && 'problem'}>
          {problem || (
            <>
              <b>{gapsText(steps, team)}</b> {changesText(changes, nameOf)}
            </>
          )}
        </p>
        <S.Save disabled={!changes.length || saving} onClick={() => void save()}>
          {saving ? 'Saving' : 'Save the team'}
        </S.Save>
      </S.Foot>
    </Dialog>
  );
};
