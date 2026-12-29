import { describe, expect, it } from 'vitest';
import { buildLog, byDay, type StepLog } from './log';

const at = (time: string) => `2026-12-22T${time}`;
const step = (stepId: number, activity: StepLog['activity'], extra: Partial<StepLog> = {}): StepLog => ({ stepId, activity, timeline: [], visits: [], ...extra });
const act = (id: number, type: string, message: string, time = '08:00:00', actorId = 1) => ({ id, type, message, actorId, actorUsername: `u${actorId}`, createdAt: at(time) });
const names = (id: number) => ({ 5: 'Robert', 6: 'Andrew' })[id];
const text = (logs: StepLog[]) => buildLog(logs, names).map((e) => e.text);

describe('buildLog', () => {
  it('says status changes as people would', () => {
    expect(
      text([
        step(1, [
          act(1, 'STATUS_CHANGED', 'Status changed from NOT_STARTED to STARTED', '08:00:00'),
          act(2, 'STATUS_CHANGED', 'Worker Bob completed the step.', '09:00:00'),
          act(3, 'STATUS_CHANGED', 'Status changed from COMPLETED to ONGOING', '10:00:00'),
          act(4, 'STATUS_CHANGED', 'Status changed from ONGOING to SKIPPED', '11:00:00'),
          act(5, 'STATUS_CHANGED', 'Status changed from SKIPPED to NOT_STARTED', '12:00:00'),
        ]),
      ])
    ).toEqual(['brought this step back', 'skipped this step', 'opened this step again', 'finished this step', 'started this step']);
  });

  it('joins people given a step together, but not from another step', () => {
    expect(
      text([
        step(1, [act(1, 'WORKER_ASSIGNED', 'Assigned worker ID 5'), act(2, 'WORKER_ASSIGNED', 'Assigned worker ID 6', '08:00:01')]),
        step(2, [act(3, 'WORKER_ASSIGNED', 'Assigned worker ID 9', '08:00:02')]),
      ])
    ).toEqual(['gave this step to a former worker', 'gave this step to Robert and Andrew']);
  });

  it('says once that the same people got several steps', () => {
    const logs = [1, 2, 3].map((n) => step(n, [act(n * 10, 'WORKER_ASSIGNED', 'Assigned worker ID 5'), act(n * 10 + 1, 'WORKER_ASSIGNED', 'Assigned worker ID 6')]));
    expect(text(logs)).toEqual(['gave 3 steps to Robert and Andrew']);
  });

  it('says the steps of a new job once', () => {
    const [entry] = buildLog([1, 2, 3].map((n) => step(n, [act(n, 'STEP_CREATED', 'Created workflow step')])), names);
    expect([entry.text, entry.stepIds]).toEqual(['added 3 steps', [1, 2, 3]]);
  });

  it('finds the photo and the hours it is about', () => {
    const file = { itemType: 'ATTACHMENT', content: 'a.jpg', description: 'Before photo', fileUrl: 'x', createdAt: at('08:00:02') };
    const [hours, photo] = buildLog(
      [
        step(1, [act(1, 'ATTACHMENT_ADDED', 'Worker uploaded a.jpg'), act(2, 'VISIT_LOGGED', 'Worker Bob logged a visit for 2026-12-22', '09:00:00')], {
          timeline: [file],
          visits: [{ workedMinutes: 90, description: 'Dried', createdAt: at('09:00:01') }, { workedMinutes: 5, createdAt: at('15:00:00') }],
        }),
      ],
      names
    );
    expect([photo.text, photo.file]).toEqual(['added a before photo', file]);
    expect([hours.text, hours.detail]).toEqual(['added 1 hour 30 minutes', 'Dried']);
  });

  it('names a file that has since been deleted', () => {
    expect(text([step(1, [act(1, 'ATTACHMENT_ADDED', 'Uploaded report.pdf')])])).toEqual(['added report.pdf']);
  });

  it('keeps an unknown kind, with what the server said', () => {
    const [entry] = buildLog([step(1, [act(1, 'SOMETHING_NEW', 'Did a thing')])], names);
    expect([entry.text, entry.detail]).toEqual(['made a change', 'Did a thing']);
  });
});

it('byDay keeps the newest day first', () => {
  const log = buildLog([step(1, [act(1, 'COMMENT', 'Hi'), { ...act(2, 'COMMENT', 'Yo'), createdAt: '2026-12-23T08:00:00' }])], names);
  expect(byDay(log).map((d) => d.day)).toEqual(['2026-12-23', '2026-12-22']);
});
