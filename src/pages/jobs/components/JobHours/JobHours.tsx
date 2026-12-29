import React, { useCallback, useMemo, useState } from 'react';
import { useMediaQuery, useTheme } from '@mui/material';
import { useQueries, useQueryClient } from '@tanstack/react-query';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import type { JobResponse } from '../../../../services/api';
import { visitLogService } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { useCurrentMinute } from '../../../../hooks/useCurrentMinute';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { Loader } from '../../../../components/UI/Loader/Loader';
import { rem } from '../../../../components/UI/Typography/utility';
import { Ask, Card, Row } from '../JobOverview/JobOverview.styles';
import { MainButton, QuietButton } from '../../../../components/UI/PageParts/PageParts.styles';
import { StepBar } from '../JobOverview/StepBar';
import { WorkerFace } from '../JobOverview/WorkerFace';
import { personOf } from '../JobOverview/people';
import { faceColor } from '../../../../utils/faceColor';
import { currentStepIndex, isSkipped } from '../JobOverview/jobRules';
import { useJobSteps } from '../JobOverview/useJobSteps';
import { HoursPanel } from './HoursPanel';
import {
  addDays,
  clock,
  dayLabel,
  daysShown,
  hourRange,
  isTimed,
  layoutDay,
  nearestWeek,
  shortHours,
  timeText,
  toDay,
  total,
  visitsInWeek,
  weekLabel,
  weekOf,
  type HoursForm,
  type Visit,
} from './hours';
import * as S from './JobHours.styles';
import { firstName } from '../../../../utils/words';

const byTime = (a: Visit, b: Visit) => (a.visitDate ?? '').localeCompare(b.visitDate ?? '') || (a.timeIn ?? '').localeCompare(b.timeIn ?? '');

/** The hours worked on a job, a week at a time. */
export const JobHours: React.FC<{ job: JobResponse }> = ({ job }) => {
  const theme = useTheme();
  // Below this the days are too narrow to read, so the week becomes a list
  const small = useMediaQuery(theme.breakpoints.down('md'));
  const today = toDay(useCurrentMinute());
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useSnackbar();
  const jobSteps = useJobSteps(job);
  const { steps, workers } = jobSteps;

  const saved = useMemo(() => steps.filter((step) => step.id !== undefined), [steps]);
  const { perStep, isLoading, isError } = useQueries({
    queries: saved.map((step) => queries.stepVisitLogs(step.id!)),
    combine: (results) => ({
      perStep: results.map((result) => result.data),
      isLoading: results.some((result) => result.isLoading),
      isError: results.some((result) => result.isError),
    }),
  });
  const everything = useMemo<Visit[]>(
    () => saved.flatMap((step, i) => (perStep[i]?.visitLogs ?? []).map((visit) => ({ ...visit, stepId: step.id! }))).sort(byTime),
    [saved, perStep]
  );

  const [stepShown, setStepShown] = useState<number | 'all'>('all');
  // Until a week is chosen, the last one anybody worked
  const [pickedWeek, setPickedWeek] = useState<string | null>(null);
  const [chosenId, setChosenId] = useState<number | null>(null);
  const [asking, setAsking] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [panel, setPanel] = useState<{ visit?: Visit; start: HoursForm } | null>(null);

  const visits = useMemo(() => (stepShown === 'all' ? everything : everything.filter((visit) => visit.stepId === stepShown)), [everything, stepShown]);
  const lastDay = visits.reduce((latest, visit) => (visit.visitDate && visit.visitDate > latest ? visit.visitDate : latest), '');
  const week = pickedWeek ?? weekOf(lastDay || today);
  const inWeek = visitsInWeek(visits, week);
  const thisWeek = week === weekOf(today);

  const stepText = useCallback(
    (stepId: number) => {
      const index = steps.findIndex((step) => step.id === stepId);
      return `step ${index + 1}, ${steps[index]?.name || 'No name'}`;
    },
    [steps]
  );
  const personFor = (visit: Visit) => personOf(workers, visit.loggedByUsername);
  const colorOf = (visit: Visit) => faceColor(personFor(visit).faceId);

  // Who worked how long this week, most first
  const people = [...new Set(inWeek.map((visit) => visit.loggedById))]
    .map((id) => {
      const theirs = inWeek.filter((visit) => visit.loggedById === id);
      return { name: personFor(theirs[0]).name, minutes: total(theirs) };
    })
    .sort((a, b) => b.minutes - a.minutes);

  const refresh = (stepId: number) => queryClient.invalidateQueries({ queryKey: queries.stepVisitLogs(stepId).queryKey });
  const choose = (id: number | null) => {
    setChosenId(id);
    setAsking(false);
  };
  const goTo = (monday: string) => {
    setPickedWeek(monday);
    choose(null);
  };

  const open = saved.filter((step) => !isSkipped(step));
  const add = () => {
    const usual = steps[currentStepIndex(steps)]?.id ?? open[open.length - 1]?.id;
    const stepId = open.some((step) => step.id === stepShown) ? (stepShown as number) : usual;
    if (stepId !== undefined) setPanel({ start: { stepId, date: today, from: '', to: '', text: '' } });
  };
  const change = (visit: Visit) =>
    setPanel({
      visit,
      start: {
        stepId: visit.stepId,
        date: visit.visitDate ?? today,
        from: visit.timeIn?.slice(0, 5) ?? '',
        to: visit.timeOut?.slice(0, 5) ?? '',
        text: visit.description ?? '',
      },
    });
  const remove = async (visit: Visit) => {
    setDeleting(true);
    try {
      await visitLogService.deleteVisitLog(visit.id!);
      await refresh(visit.stepId);
      choose(null);
      showSuccess('Hours deleted');
    } catch (error) {
      showError(extractErrorMessage(error, "They weren't deleted. Try again."));
    } finally {
      setDeleting(false);
    }
  };

  if (jobSteps.isLoading || (isLoading && !everything.length)) return <Loader centered minHeight="300px" />;

  if (!saved.length) {
    return (
      <Card>
        <S.Nothing>
          <strong>{jobSteps.isError ? "Couldn't load the hours" : 'No steps yet'}</strong>
          {jobSteps.isError ? 'Check your connection and try again.' : 'Hours belong to a step, so add a step to this job first.'}
          {jobSteps.isError && <QuietButton onClick={jobSteps.reload}>Try again</QuietButton>}
        </S.Nothing>
      </Card>
    );
  }

  const chosen = inWeek.find((visit) => visit.id === chosenId);
  const nearest = nearestWeek(visits, week);

  const deleteQuestion = (visit: Visit) => (
    <Ask role="alertdialog" aria-label="Delete these hours?">
      <div>
        <strong>Delete these hours?</strong>
        {firstName(personFor(visit).name)}'s {shortHours(visit.workedMinutes ?? 0)} on {dayLabel(visit.visitDate ?? today)} will be gone for good.
      </div>
      <Row>
        <MainButton autoFocus disabled={deleting} onClick={() => void remove(visit)}>
          Delete
        </MainButton>
        <QuietButton disabled={deleting} onClick={() => setAsking(false)}>
          Keep them
        </QuietButton>
      </Row>
    </Ask>
  );

  const buttons = (visit: Visit) => (
    <>
      <QuietButton onClick={() => change(visit)}>Change</QuietButton>
      <QuietButton onClick={() => setAsking(true)}>Delete</QuietButton>
    </>
  );

  const emptyTitle = everything.length ? 'Nobody added hours' : 'No hours yet';
  const emptyText = everything.length
    ? nearest
      ? ''
      : 'Nobody has added hours to this step.'
    : 'Hours show here when a worker adds them in the app, or you can add your own.';
  const goNearest = nearest && !inWeek.length && <QuietButton onClick={() => goTo(nearest)}>Go to {weekLabel(nearest)}</QuietButton>;

  const nothing = (
    <S.Nothing>
      <strong>{emptyTitle}</strong>
      {emptyText}
      {goNearest}
    </S.Nothing>
  );

  const list = () =>
    [...new Set(inWeek.map((visit) => visit.visitDate!))].map((day) => {
      const theirs = inWeek.filter((visit) => visit.visitDate === day);
      return (
        <S.DayCard key={day}>
          <S.DayCardHead>
            {dayLabel(day, { weekday: 'long', day: 'numeric', month: 'short' })} <span>{shortHours(total(theirs))}</span>
          </S.DayCardHead>
          {theirs.map((visit) => {
            const isOpen = visit.id === chosenId;
            return (
              <React.Fragment key={visit.id}>
                <S.RowButton $color={colorOf(visit)} aria-expanded={isOpen} onClick={() => choose(isOpen ? null : visit.id!)}>
                  <span className="about">
                    <S.VisitTitle>{personFor(visit).name}</S.VisitTitle>
                    <S.VisitWhen>{timeText(visit)}</S.VisitWhen>
                    {visit.description && !isOpen && (
                      <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{visit.description}</span>
                    )}
                  </span>
                  <span className="long">{shortHours(visit.workedMinutes ?? 0)}</span>
                </S.RowButton>
                {isOpen && (
                  <S.RowMore>
                    <div>
                      {visit.description && <S.VisitText sx={{ mt: 0 }}>{visit.description}</S.VisitText>}
                      <S.VisitWhen>On {stepText(visit.stepId)}</S.VisitWhen>
                    </div>
                    {asking ? deleteQuestion(visit) : <Row>{buttons(visit)}</Row>}
                  </S.RowMore>
                )}
              </React.Fragment>
            );
          })}
        </S.DayCard>
      );
    });

  const calendar = () => {
    const days = daysShown(week, visits);
    const { from, to } = hourRange(inWeek);
    const hours = Array.from({ length: to - from + 1 }, (_, i) => from + i);
    const on = (day: string) => inWeek.filter((visit) => visit.visitDate === day);
    const loose = inWeek.filter((visit) => !isTimed(visit));
    const y = (minutes: number) => ((minutes - from * 60) / 60) * S.HOUR;

    const block = (visit: Visit) => ({
      $color: colorOf(visit),
      $on: visit.id === chosenId,
      'aria-pressed': visit.id === chosenId,
      title: `${personFor(visit).name}, ${timeText(visit)}`,
      'aria-label': `${personFor(visit).name}, ${dayLabel(visit.visitDate!)}, ${timeText(visit)}`,
      onClick: () => choose(visit.id === chosenId ? null : visit.id!),
    });

    return (
      <Card>
        <S.Days $days={days.length}>
          <span />
          {days.map((day) => {
            const minutes = total(on(day));
            return (
              <S.DayHead key={day} $today={day === today}>
                <b>{dayLabel(day, { weekday: 'short' })}</b> {dayLabel(day, { day: 'numeric', month: 'short' })}
                <span className={minutes ? 'hours some' : 'hours'}>{minutes ? shortHours(minutes) : on(day).length ? 'No times' : 'No work'}</span>
              </S.DayHead>
            );
          })}
        </S.Days>
        {loose.length > 0 && (
          <S.Loose $days={days.length}>
            <span className="label">Times missing</span>
            {days.map((day) => (
              <div key={day}>
                {on(day)
                  .filter((visit) => !isTimed(visit))
                  .map((visit) => (
                    <S.Visit key={visit.id} {...block(visit)}>
                      <b>{firstName(personFor(visit).name)}</b>
                    </S.Visit>
                  ))}
              </div>
            ))}
          </S.Loose>
        )}
        <S.Grid $days={days.length}>
          <div style={{ position: 'relative' }} aria-hidden="true">
            {hours.map((hour) => (
              <S.HourLabel key={hour} style={{ top: rem((hour - from) * S.HOUR) }}>
                {clock(hour * 60)}
              </S.HourLabel>
            ))}
          </div>
          {days.map((day) => (
            <S.DayColumn key={day} style={{ height: rem((to - from) * S.HOUR + 1) }}>
              {layoutDay(on(day)).map(({ visit, start, end, lane, lanes }) => {
                const height = Math.max(28, y(end) - y(start) - 2);
                return (
                  <S.PlacedVisit
                    key={visit.id}
                    {...block(visit)}
                    style={{
                      top: rem(y(start) + 1),
                      height: rem(height),
                      left: `calc(${(lane / lanes) * 100}% + 3px)`,
                      width: `calc(${100 / lanes}% - 6px)`,
                    }}
                  >
                    {/* Three or more at once leaves room for a letter only; the name is in the label */}
                    <b>{lanes > 2 ? personFor(visit).name[0].toUpperCase() : firstName(personFor(visit).name)}</b>
                    {height > 44 && lanes < 3 && <span>{shortHours(end - start)}</span>}
                  </S.PlacedVisit>
                );
              })}
            </S.DayColumn>
          ))}
        </S.Grid>
      </Card>
    );
  };

  const jobTotal = total(visits);
  return (
    <>
      <S.Head>
        <div>
          <S.Total>
            {shortHours(total(inWeek)).replace(/^0 min$/, 'No hours')} {thisWeek ? 'this week' : 'that week'}
          </S.Total>
          <S.Sub>
            {!small && !inWeek.length && emptyText}
            {people.map((person) => `${people.length > 1 ? firstName(person.name) : person.name} ${shortHours(person.minutes)}`).join(', ')}
            {people.length > 0 && jobTotal > total(inWeek) && '. '}
            {jobTotal > total(inWeek) && `${shortHours(jobTotal)} on ${stepShown === 'all' ? 'the whole job' : 'this step'}`}
          </S.Sub>
        </div>
        <MainButton disabled={!open.length} onClick={add}>
          <AddRoundedIcon sx={{ mr: 0.75, fontSize: 21 }} />
          Add hours
        </MainButton>
      </S.Head>

      <S.Steps>
        <StepBar
          steps={steps}
          value={stepShown}
          filled={new Set(everything.map((visit) => visit.stepId))}
          filledWith="hours"
          onPick={(value) => {
            setStepShown(value);
            setPickedWeek(null);
            choose(null);
          }}
        />
      </S.Steps>

      <S.Bar>
        <S.Arrow aria-label="Week before" onClick={() => goTo(addDays(week, -7))}>
          <ChevronLeftRoundedIcon />
        </S.Arrow>
        <S.Arrow aria-label="Week after" onClick={() => goTo(addDays(week, 7))}>
          <ChevronRightRoundedIcon />
        </S.Arrow>
        <h3 aria-live="polite">{weekLabel(week)}</h3>
        {!thisWeek && !small && <QuietButton sx={{ minHeight: 44, ml: 0.5 }} onClick={() => goTo(weekOf(today))}>This week</QuietButton>}
        {!small && goNearest}
      </S.Bar>

      {isError && (
        <Ask role="alert" sx={{ mb: 1.75 }}>
          <div>
            <strong>Some hours didn't load</strong>
            The totals here may be too low.
          </div>
          <Row>
            <QuietButton onClick={() => saved.forEach((step) => void refresh(step.id!))}>Try again</QuietButton>
          </Row>
        </Ask>
      )}

      {!small ? calendar() : inWeek.length ? list() : <Card>{nothing}</Card>}

      {!small && chosen && (
        <S.Chosen aria-label="Chosen hours" data-asking={asking}>
          <span className="face" aria-hidden="true">
            <WorkerFace id={personFor(chosen).faceId} worker={personFor(chosen).worker} name={personFor(chosen).name} />
          </span>
          <div className="about">
            <S.VisitTitle>
              {personFor(chosen).name}, {dayLabel(chosen.visitDate!)}
            </S.VisitTitle>
            <S.VisitWhen>
              {timeText(chosen)}, {stepText(chosen.stepId)}
            </S.VisitWhen>
            {chosen.description && <S.VisitText>{chosen.description}</S.VisitText>}
          </div>
          <span className="long">{shortHours(chosen.workedMinutes ?? 0)}</span>
          {asking ? deleteQuestion(chosen) : <div className="do">{buttons(chosen)}</div>}
        </S.Chosen>
      )}
      {!small && !chosen && inWeek.length > 0 && <S.Sub sx={{ mt: 1.75 }}>Click a block to see what was done.</S.Sub>}

      {panel && (
        <HoursPanel
          key={panel.visit?.id ?? 'new'}
          visit={panel.visit}
          start={panel.start}
          steps={open.map((step) => ({ value: step.id!, label: `${steps.indexOf(step) + 1}, ${step.name || 'No name'}` }))}
          stepName={stepText(panel.start.stepId)}
          personName={panel.visit && personFor(panel.visit).name}
          onClose={() => setPanel(null)}
          onSaved={(form, id) => {
            setPanel(null);
            setPickedWeek(weekOf(form.date));
            if (stepShown !== 'all' && stepShown !== form.stepId) setStepShown('all');
            choose(panel.visit?.id ?? id ?? null);
            void refresh(form.stepId);
          }}
        />
      )}
    </>
  );
};
