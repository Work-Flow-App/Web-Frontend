import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { JobWorkflowStepResponse, JobWorkflowStepUpdateRequest } from '../../../../services/api';
import { JobWorkflowStepUpdateRequestStatusEnum as Status } from '../../../../../workflow-api';
import { queries } from '../../../../services/queries';
import { isStepComment } from '../../utils/jobStepUtils';
import { splitAttachments } from '../BeforeAfterPhotos';
import { StepAttachmentsSection } from '../JobWorkflowStages/StepAttachmentsSection';
import { StepCommentsSection } from '../JobWorkflowStages/StepCommentsSection';
import { toWorkerIdSet } from '../JobWorkflowStages/stepPayload';
import { WorkerPicker } from './WorkerPicker';
import { formatAllowed, joinTime, splitTime, formatWorked, isDone, isFinished, isInProgress, isSkipped, joinNames, workerIdsOf, type StepPart } from './jobRules';
import type { JobSteps } from './useJobSteps';
import * as S from './JobOverview.styles';
import { plural } from '../../../../utils/words';

interface StepDetailsProps {
  step: JobWorkflowStepResponse;
  jobSteps: JobSteps;
  part: StepPart | null;
  onPart: (part: StepPart | null) => void;
  /** On a phone the main buttons live at the bottom of the screen and rarer options are folded away */
  phone: boolean;
  onOpenHours: () => void;
}

/** The buttons that move a step on: start, done, reopen, bring back. */
export const StepMainActions: React.FC<Pick<StepDetailsProps, 'step' | 'jobSteps'> & { onDone?: () => void }> = ({ step, jobSteps, onDone }) => {
  const saving = jobSteps.savingId !== null;
  const setStatus = async (status: Status, done: string) => {
    if (step.id !== undefined && (await jobSteps.saveStep(step.id, { status }, done))) onDone?.();
  };

  if (isSkipped(step)) {
    return (
      <S.QuietButton disabled={saving} onClick={() => setStatus(Status.NotStarted, 'Step brought back')}>
        Bring step back
      </S.QuietButton>
    );
  }
  if (isDone(step)) {
    return (
      <S.QuietButton disabled={saving} onClick={() => setStatus(Status.Ongoing, 'Step opened again')}>
        Open step again
      </S.QuietButton>
    );
  }
  return (
    <>
      <S.MainButton disabled={saving} onClick={() => setStatus(Status.Completed, `${step.name || 'Step'} is done`)}>
        Mark as done
      </S.MainButton>
      {!isInProgress(step) && (
        <S.QuietButton disabled={saving} onClick={() => setStatus(Status.Started, 'Step started')}>
          Start step
        </S.QuietButton>
      )}
    </>
  );
};

/** Everything about one step. Each part opens in place. */
export const StepDetails: React.FC<StepDetailsProps> = ({ step, jobSteps, part, onPart, phone, onOpenHours }) => {
  const stepId = step.id!;
  const queryClient = useQueryClient();
  const attachments = useQuery(queries.stepAttachments(stepId));
  const comments = useQuery(queries.stepComments(stepId));
  const visits = useQuery(queries.stepVisitLogs(stepId));

  const [asking, setAsking] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [name, setName] = useState<string | null>(null);
  const [text, setText] = useState(step.description ?? '');
  const [plan, setPlan] = useState({ planned: splitTime(step.expectedDurationMinutes), deadline: splitTime(step.maximumDurationMinutes) });

  // The photos' write-up is saved as a comment, so each section reloads when the other changes
  const [photosKey, setPhotosKey] = useState(0);
  const refreshAttachments = () => queryClient.invalidateQueries({ queryKey: queries.stepAttachments(stepId).queryKey });
  const refreshComments = () => queryClient.invalidateQueries({ queryKey: queries.stepComments(stepId).queryKey });

  const save = async (change: JobWorkflowStepUpdateRequest, done: string) => {
    const saved = await jobSteps.saveStep(stepId, change, done);
    if (saved) onPart(null);
    return saved;
  };
  const saving = jobSteps.savingId === stepId;

  const workerIds = workerIdsOf(step);
  const names = workerIds.map((id) => jobSteps.workerOf(id)?.name || 'Former worker');

  const { before, after, others } = splitAttachments(attachments.data ?? []);
  const photoText = before && after ? 'Before and after' : before ? 'Before only' : after ? 'After only' : '';
  const files = others.length ? plural(others.length, 'file') : '';
  const photosSay = attachments.isLoading ? '' : [photoText, files].filter(Boolean).join(', ') || 'None yet';

  const worked = visits.data?.totalWorkedMinutes ?? 0;
  const days = new Set((visits.data?.visitLogs ?? []).map((visit) => visit.visitDate)).size;
  const hoursSay = visits.isLoading ? '' : worked ? `${formatWorked(worked)}${days > 1 ? ` over ${days} days` : ''}` : 'None yet';

  const messages = (comments.data ?? []).filter(isStepComment);
  const last = messages.reduce<(typeof messages)[number] | null>(
    (latest, message) => (!latest || (message.createdAt ?? '') > (latest.createdAt ?? '') ? message : latest),
    null
  );
  const messagesSay = comments.isLoading ? '' : last?.content || 'None yet';

  const allowed = [
    step.expectedDurationMinutes ? `Planned ${formatAllowed(step.expectedDurationMinutes)}` : '',
    step.maximumDurationMinutes ? `${step.expectedDurationMinutes ? 'deadline' : 'Deadline'} ${formatAllowed(step.maximumDurationMinutes)}` : '',
  ]
    .filter(Boolean)
    .join(', ');

  const section = (key: StepPart, label: string, value: string, act: string, body?: React.ReactNode, onOpen?: () => void) => {
    const open = part === key && Boolean(body);
    return (
      <S.Part>
        <S.PartButton aria-expanded={onOpen ? undefined : open} onClick={onOpen ?? (() => onPart(open ? null : key))}>
          <S.PartLabel>{label}</S.PartLabel>
          <S.PartValue>{value}</S.PartValue>
          <S.PartAct className="act">{open ? 'Close' : act}</S.PartAct>
        </S.PartButton>
        {open && <S.PartBody>{body}</S.PartBody>}
      </S.Part>
    );
  };

  const planned = joinTime(plan.planned);
  const deadline = joinTime(plan.deadline);
  // A saved time can be changed but not cleared: the API has no "no limit", and 0 would count as late at once
  const planProblem =
    (step.expectedDurationMinutes && !planned) || (step.maximumDurationMinutes && !deadline)
      ? "A time that's already set can be changed, but not removed."
      : planned > 0 && deadline > 0 && deadline < planned
        ? 'The deadline is shorter than the planned time.'
        : '';
  const timeInputs = (which: keyof typeof plan, name: string) => (
    <S.TimeInputs>
      {(['days', 'hours', 'minutes'] as const).map((part) => (
        <label key={part}>
          <S.Field
            type="number"
            min={0}
            inputMode="numeric"
            aria-label={`${name} ${part}`}
            value={plan[which][part]}
            placeholder="0"
            onChange={(e) => setPlan({ ...plan, [which]: { ...plan[which], [part]: e.target.value.replace(/[^0-9]/g, '') } })}
          />
          {part}
        </label>
      ))}
    </S.TimeInputs>
  );

  const rarer = (
    <>
      {section(
        'instructions',
        'Instructions',
        step.description || 'None yet',
        step.description ? 'Change' : 'Add',
        <>
          <S.TextField value={text} onChange={(e) => setText(e.target.value)} placeholder="What should the workers know?" aria-label="Instructions" />
          <S.Row sx={{ mt: 1.25 }}>
            <S.MainButton disabled={saving || text === (step.description ?? '')} onClick={() => save({ description: text }, 'Instructions saved')}>
              {saving ? 'Saving' : 'Save'}
            </S.MainButton>
          </S.Row>
        </>
      )}
      {section(
        'time',
        'Time allowed',
        allowed || 'Not set',
        allowed ? 'Change' : 'Set',
        <>
          <S.TimeGrid>
            <S.Label as="div">
              Planned time
              {timeInputs('planned', 'Planned')}
            </S.Label>
            <S.Label as="div">
              Deadline
              {timeInputs('deadline', 'Deadline')}
            </S.Label>
          </S.TimeGrid>
          {planProblem && <S.Muted role="alert">{planProblem}</S.Muted>}
          <S.Row sx={{ mt: 1.75 }}>
            <S.MainButton
              disabled={saving || Boolean(planProblem) || (planned === (step.expectedDurationMinutes ?? 0) && deadline === (step.maximumDurationMinutes ?? 0))}
              onClick={() =>
                save(
                  {
                    ...(planned !== (step.expectedDurationMinutes ?? 0) && { expectedDurationMinutes: planned }),
                    ...(deadline !== (step.maximumDurationMinutes ?? 0) && { maximumDurationMinutes: deadline }),
                  },
                  'Time saved'
                )
              }
            >
              {saving ? 'Saving' : 'Save'}
            </S.MainButton>
          </S.Row>
        </>
      )}
    </>
  );

  const rename = (
    <S.Ask>
      <S.Label>
        Step name
        <S.Field value={name ?? ''} onChange={(e) => setName(e.target.value)} autoFocus />
      </S.Label>
      <S.Row>
        <S.MainButton
          disabled={saving || !name?.trim() || name.trim() === step.name}
          onClick={async () => {
            if (await save({ name: name!.trim() }, 'Step renamed')) setName(null);
          }}
        >
          {saving ? 'Saving' : 'Save name'}
        </S.MainButton>
        <S.QuietButton onClick={() => setName(null)}>Cancel</S.QuietButton>
      </S.Row>
    </S.Ask>
  );

  const skip = (
    <S.Ask role="alertdialog" aria-label="Skip this step?">
      <div>
        <strong>Skip this step?</strong>
        {workerIds.length > 0 ? `${joinNames(names)} will be told. ` : ''}You can bring it back later.
      </div>
      <S.Row>
        <S.MainButton
          disabled={saving}
          onClick={async () => {
            if (await save({ status: Status.Skipped }, 'Step skipped')) setAsking(false);
          }}
        >
          Skip step
        </S.MainButton>
        <S.QuietButton onClick={() => setAsking(false)}>Keep it</S.QuietButton>
      </S.Row>
    </S.Ask>
  );

  const smaller = name === null && !asking && (
    <>
      {!isFinished(step) && <S.QuietButton onClick={() => setAsking(true)}>Skip step</S.QuietButton>}
      <S.QuietButton onClick={() => setName(step.name ?? '')}>Rename</S.QuietButton>
    </>
  );

  return (
    <S.Opened $sheet={phone}>
      {section(
        'workers',
        'Workers',
        names.length ? joinNames(names) : 'No one yet',
        names.length ? 'Change' : 'Choose',
        <WorkerPicker
          workers={jobSteps.workers}
          chosen={workerIds}
          saving={saving}
          onSave={(ids) => save({ assignedWorkerIds: toWorkerIdSet(ids) }, 'Workers saved')}
          onCancel={() => onPart(null)}
        />
      )}
      {section(
        'photos',
        'Photos',
        photosSay,
        photosSay === 'None yet' ? 'Add' : 'Open',
        <StepAttachmentsSection
          stepId={stepId}
          stepName={step.name}
          refreshKey={photosKey}
          onUpdate={() => {
            void refreshAttachments();
            void refreshComments();
          }}
        />
      )}
      {section(
        'messages',
        'Messages',
        messagesSay,
        'Open',
        <StepCommentsSection
          stepId={stepId}
          stepName={step.name}
          onUpdate={() => {
            void refreshComments();
            setPhotosKey((n) => n + 1);
          }}
        />
      )}
      {section('hours', 'Hours', hoursSay, 'Open', undefined, onOpenHours)}

      {phone ? (
        <>
          {showMore && rarer}
          <S.StepActions>
            {name !== null ? rename : asking ? skip : showMore ? smaller : <S.QuietButton onClick={() => setShowMore(true)}>More options</S.QuietButton>}
          </S.StepActions>
        </>
      ) : (
        <>
          {rarer}
          <S.StepActions>
            {name !== null ? (
              rename
            ) : asking ? (
              skip
            ) : (
              <>
                <StepMainActions step={step} jobSteps={jobSteps} />
                {smaller}
              </>
            )}
          </S.StepActions>
        </>
      )}
    </S.Opened>
  );
};
