import React, { useMemo, useState } from 'react';
import { useQueries, useQueryClient } from '@tanstack/react-query';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import PhotoCameraRoundedIcon from '@mui/icons-material/PhotoCameraRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import type { JobResponse } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { useCurrentMinute } from '../../../../hooks/useCurrentMinute';
import { Loader } from '../../../../components/UI/Loader/Loader';
import { useFileViewer } from '../../../../components/UI/FileViewer';
import { dayLabel, shortHours } from '../JobHours/hours';
import { fileNameOf, isPhoto, type Message } from '../JobMessages/messages';
import { Ask, Card, Empty, Row } from '../JobOverview/JobOverview.styles';
import { QuietButton } from '../../../../components/UI/PageParts/PageParts.styles';
import { PickMenu } from '../JobOverview/PickMenu';
import { StepBar } from '../JobOverview/StepBar';
import { WorkerFace } from '../JobOverview/WorkerFace';
import { personOf } from '../JobOverview/people';
import { useIsMe } from '../JobOverview/useIsMe';
import { useJobSteps } from '../JobOverview/useJobSteps';
import { KIND_NAMES, buildLog, byDay, localDay, type LogEntry, type LogIcon, type LogKind } from './log';
import * as S from './JobLog.styles';
import { firstName } from '../../../../utils/words';

/** Days shown before "Show earlier days" */
const SOME_DAYS = 5;

const ICONS: Record<LogIcon, React.ReactNode> = {
  start: <PlayArrowRoundedIcon />,
  done: <CheckRoundedIcon />,
  message: <ChatBubbleOutlineRoundedIcon />,
  photo: <PhotoCameraRoundedIcon />,
  file: <InsertDriveFileOutlinedIcon />,
  hours: <AccessTimeRoundedIcon />,
  change: <EditRoundedIcon />,
  late: <AccessTimeRoundedIcon />,
};

const Picture: React.FC<{ urls: (string | undefined)[] }> = ({ urls }) => {
  const known = urls.filter((url): url is string => Boolean(url));
  const [attempt, setAttempt] = useState(0);
  return known[attempt] ? <img src={known[attempt]} alt="" loading="lazy" onError={() => setAttempt((n) => n + 1)} /> : <span>Open photo</span>;
};

/** Everything that happened on the job, day by day, newest first. */
export const JobLog: React.FC<{ job: JobResponse }> = ({ job }) => {
  const now = useCurrentMinute();
  const queryClient = useQueryClient();
  const isMe = useIsMe();
  const jobSteps = useJobSteps(job);
  const { steps, workers, workerOf } = jobSteps;
  const saved = useMemo(() => steps.filter((step) => step.id !== undefined), [steps]);

  const activity = useQueries({
    queries: saved.map((step) => queries.stepActivity(step.id!)),
    combine: (all) => ({ data: all.map((one) => one.data), isLoading: all.some((one) => one.isLoading), isError: all.some((one) => one.isError) }),
  });
  // These two only add the photos and lengths, so the log shows without waiting for them
  const timelines = useQueries({ queries: saved.map((step) => queries.stepTimeline(step.id!)), combine: (all) => all.map((one) => one.data) });
  const visits = useQueries({ queries: saved.map((step) => queries.stepVisitLogs(step.id!)), combine: (all) => all.map((one) => one.data?.visitLogs) });

  const log = useMemo(
    () =>
      buildLog(
        saved.map((step, i) => ({ stepId: step.id!, activity: activity.data[i] ?? [], timeline: timelines[i] ?? [], visits: visits[i] ?? [] })),
        (id) => {
          const name = workerOf(id)?.name;
          return name && firstName(name);
        }
      ),
    [saved, activity.data, timelines, visits, workerOf]
  );

  const [step, setStep] = useState<number | 'all'>('all');
  const [kind, setKind] = useState<LogKind | 'all'>('all');
  const [who, setWho] = useState('all');
  const [everyDay, setEveryDay] = useState(false);

  const people = useMemo(() => {
    const found = new Map<string, string>();
    log.forEach((entry) => {
      if (entry.actorId === undefined || entry.actorId === null) return;
      found.set(String(entry.actorId), isMe(entry.actorUsername) ? 'You' : personOf(workers, entry.actorUsername).name);
    });
    return [...found].map(([value, label]) => ({ value, label }));
  }, [log, workers, isMe]);
  const kinds = useMemo(() => (Object.keys(KIND_NAMES) as LogKind[]).filter((one) => log.some((entry) => entry.kind === one)), [log]);

  const shown = useMemo(
    () => log.filter((entry) => (step === 'all' || entry.stepIds.includes(step)) && (kind === 'all' || entry.kind === kind) && (who === 'all' || String(entry.actorId) === who)),
    [log, step, kind, who]
  );
  const days = byDay(shown);
  const onShow = everyDay ? days : days.slice(0, SOME_DAYS);

  const files = useMemo(() => shown.flatMap((entry) => (entry.file?.fileUrl ? [entry.file] : [])), [shown]);
  const { openFile, viewer } = useFileViewer(files.map((file) => ({ fileUrl: file.fileUrl, thumbnailUrl: file.thumbnailUrl, fileName: file.content })));

  if (jobSteps.isLoading || (activity.isLoading && !log.length)) return <Loader centered minHeight="300px" />;

  if (!saved.length) {
    return (
      <Card>
        <Empty>
          <strong>{jobSteps.isError ? "Couldn't load the log" : 'Nothing has happened yet'}</strong>
          {jobSteps.isError ? 'Check your connection and try again.' : "This job has no steps. What people do on a step shows here."}
          {jobSteps.isError && <QuietButton onClick={jobSteps.reload}>Try again</QuietButton>}
        </Empty>
      </Card>
    );
  }

  const today = localDay(now.toISOString());
  const yesterday = localDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).toISOString());
  /** Time worked on a day, for the steps and person on show */
  const workedOn = (day: string) =>
    visits
      .flatMap((list, i) => (step === 'all' || saved[i]?.id === step ? list ?? [] : []))
      .filter((visit) => visit.visitDate === day && (who === 'all' || String(visit.loggedById) === who))
      .reduce((sum, visit) => sum + (visit.workedMinutes ?? 0), 0);

  const stepText = (id: number) => {
    const index = steps.findIndex((one) => one.id === id);
    return `${index + 1}, ${steps[index]?.name || 'No name'}`;
  };

  const line = (entry: LogEntry) => {
    const late = entry.icon === 'late';
    const mine = isMe(entry.actorUsername);
    const person = personOf(workers, entry.actorUsername);
    const file = entry.file;
    const photo = file && isPhoto({ ...file, stepId: 0 } as Message);
    const open = () => file && openFile(files.indexOf(file));
    return (
      <S.Entry key={entry.key}>
        <S.Who aria-hidden="true" $icon={late ? 'late' : entry.icon === 'done' ? 'done' : undefined}>
          {late ? (
            <span className="late">{ICONS.late}</span>
          ) : (
            <>
              <WorkerFace id={person.faceId} worker={person.worker} name={person.name} />
              <span className="badge">{ICONS[entry.icon]}</span>
            </>
          )}
        </S.Who>
        <S.What className="what" $late={late}>
          {!late && <b>{mine ? 'You' : firstName(person.name)}</b>} {mine ? entry.text.replace(/^is working/, 'are working') : entry.text}
          {entry.detail && <small>{entry.detail}</small>}
          {entry.quote && <S.Quote>{entry.quote}</S.Quote>}
          {file?.fileUrl &&
            (photo ? (
              <S.Thumb onClick={open} aria-label={`Open ${file.description || fileNameOf({ ...file, stepId: 0 })}`}>
                <Picture urls={[file.thumbnailUrl, file.fileUrl]} />
              </S.Thumb>
            ) : (
              <S.FileButton onClick={open}>
                <InsertDriveFileOutlinedIcon />
                {file.content || 'File'}
              </S.FileButton>
            ))}
        </S.What>
        <span className="where">{step === 'all' && entry.stepIds.length === 1 && stepText(entry.stepIds[0])}</span>
        <time dateTime={entry.time}>{new Date(entry.time).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</time>
      </S.Entry>
    );
  };

  return (
    <section aria-label="Activity log">
      <S.Filters>
        {/* Every step was made and given to someone once, so only real work earns a dot */}
        <StepBar steps={steps} value={step} onPick={setStep} filled={new Set(log.flatMap((entry) => (entry.kind === 'change' ? [] : entry.stepIds)))} filledWith="activity">
          <S.Picks>
            {kinds.length > 1 && (
              <PickMenu label="Show" value={kind} options={[{ value: 'all' as LogKind | 'all', label: 'Everything' }, ...kinds.map((value) => ({ value: value as LogKind | 'all', label: KIND_NAMES[value] }))]} onPick={setKind} />
            )}
            {people.length > 1 && <PickMenu label="Who" value={who} options={[{ value: 'all', label: 'Everyone' }, ...people]} onPick={setWho} />}
          </S.Picks>
        </StepBar>
      </S.Filters>

      {activity.isError && (
        <Ask role="alert" sx={{ mb: 2 }}>
          <div>
            <strong>Some of the log didn't load</strong>
            Something may be missing here.
          </div>
          <Row>
            <QuietButton onClick={() => saved.forEach((one) => void queryClient.invalidateQueries({ queryKey: queries.stepActivity(one.id!).queryKey }))}>Try again</QuietButton>
          </Row>
        </Ask>
      )}

      {onShow.map(({ day, entries }) => {
        const worked = workedOn(day);
        const date = dayLabel(day);
        return (
          <S.Day key={day} aria-label={date}>
            <S.DayHead>
              <h3>{day === today ? 'Today' : day === yesterday ? 'Yesterday' : date}</h3>
              {(day === today || day === yesterday) && date}
              {worked > 0 && <span className="hours">{shortHours(worked)} worked</span>}
            </S.DayHead>
            <Card as="div">
              <S.List>{entries.map(line)}</S.List>
            </Card>
          </S.Day>
        );
      })}

      {!shown.length && !activity.isError && (
        <Card>
          <Empty>
            <strong>{log.length ? 'Nothing here' : 'Nothing has happened yet'}</strong>
            {log.length ? 'Choose another step, or show everything.' : 'What people do on this job shows here.'}
            {log.length > 0 && (
              <QuietButton
                onClick={() => {
                  setStep('all');
                  setKind('all');
                  setWho('all');
                }}
              >
                Show everything
              </QuietButton>
            )}
          </Empty>
        </Card>
      )}

      {days.length > onShow.length && (
        <QuietButton sx={{ mt: 2.5 }} onClick={() => setEveryDay(true)}>
          Show earlier days
        </QuietButton>
      )}
      {viewer}
    </section>
  );
};
