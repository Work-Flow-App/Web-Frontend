import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useMediaQuery, useTheme } from '@mui/material';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import { StepCommentCreateRequestTypeEnum } from '../../../../../workflow-api';
import type { JobResponse } from '../../../../services/api';
import { stepActivityService } from '../../../../services/api';
import { useSnackbar } from '../../../../contexts/SnackbarContext';
import { useCompanyRole } from '../../../../contexts/CompanyRoleContext';
import { useCurrentMinute } from '../../../../hooks/useCurrentMinute';
import { extractErrorMessage } from '../../../../utils/errorHandler';
import { Loader } from '../../../../components/UI/Loader/Loader';
import { useFileViewer } from '../../../../components/UI/FileViewer';
import {
  AttachmentUploadDialog,
  EditAttachmentDialog,
  UploadAttachmentTypeEnum,
  type AttachmentUploadItem,
} from '../../../../components/UI/AttachmentUploadDialog';
import { PickMenu } from '../JobOverview/PickMenu';
import { StepBar } from '../JobOverview/StepBar';
import { WorkerFace } from '../JobOverview/WorkerFace';
import { personOf } from '../JobOverview/people';
import { currentStepIndex, isSkipped, joinNames, workerIdsOf } from '../JobOverview/jobRules';
import { useIsMe } from '../JobOverview/useIsMe';
import { useJobSteps } from '../JobOverview/useJobSteps';
import { QuietButton } from '../../../../components/UI/PageParts/PageParts.styles';
import { MessageLine, PhotoTile, type MessageActions } from './MessageLine';
import { WriteMessage } from './WriteMessage';
import { TYPE_NAMES, buildEntries, fileNameOf, isFile, isPhoto, timeLabel, typeOf, type Message } from './messages';
import { mentionables } from './mentions';
import { useJobMessages } from './useJobMessages';
import * as S from './JobMessages.styles';
import { firstName } from '../../../../utils/words';

/** How many photos and files show beside the conversation before "Show all" */
const FEW_PHOTOS = 4;
const FEW_FILES = 3;

/** Everything said on a job, as one conversation. */
export const JobMessages: React.FC<{ job: JobResponse }> = ({ job }) => {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  const now = useCurrentMinute().getTime();
  const isMe = useIsMe();
  const { showSuccess, showError } = useSnackbar();
  const jobSteps = useJobSteps(job);
  const { steps, workers, workerOf } = jobSteps;
  const { messages, isLoading, isError, reload } = useJobMessages(steps);

  const [view, setView] = useState<number | 'all'>('all');
  const [typeShown, setTypeShown] = useState('all');
  const [about, setAbout] = useState<number | null>(null);
  const [type, setType] = useState<StepCommentCreateRequestTypeEnum>(StepCommentCreateRequestTypeEnum.General);
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState<Message | null>(null);
  const [savingFile, setSavingFile] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const numberOf = (stepId: number) => steps.findIndex((step) => step.id === stepId) + 1;
  const nameOf = (stepId: number) => steps.find((step) => step.id === stepId)?.name || 'No name';

  // ── What's on show ──
  const types = useMemo(() => [...new Set(messages.map(typeOf))], [messages]);
  const shown = useMemo(
    () => messages.filter((message) => (view === 'all' || message.stepId === view) && (typeShown === 'all' || typeOf(message) === typeShown)),
    [messages, view, typeShown]
  );
  const entries = useMemo(() => buildEntries(shown), [shown]);
  const talked = useMemo(() => new Set(messages.map((message) => message.stepId)), [messages]);

  // ── Where a new message goes: the step being looked at, the one chosen, or the one being worked on ──
  const open = steps.filter((step) => step.id !== undefined && !isSkipped(step));
  const usual = steps[currentStepIndex(steps)]?.id ?? open[open.length - 1]?.id;
  const chosen = view !== 'all' ? view : about;
  const target = open.some((step) => step.id === chosen) ? chosen! : usual;
  const targetStep = steps.find((step) => step.id === target);
  const { members } = useCompanyRole();
  const onTarget = targetStep ? workerIdsOf(targetStep).join() : '';
  const people = useMemo(() => mentionables({ workers, members, messages, onStep: onTarget.split(',').map(Number), isMe }), [workers, members, messages, onTarget, isMe]);

  // ── Stay at the newest message, unless someone has scrolled up to read ──
  const feed = useRef<HTMLDivElement>(null);
  const atEnd = useRef(true);
  useLayoutEffect(() => {
    if (atEnd.current && feed.current) feed.current.scrollTop = feed.current.scrollHeight;
  }, [entries]);
  const look = (stepId: number | 'all') => {
    atEnd.current = true;
    setView(stepId);
  };

  const attached = useMemo(() => messages.filter((message) => isFile(message) && message.fileUrl), [messages]);
  const { openFile, viewer } = useFileViewer(
    attached.map((message) => ({ fileUrl: message.fileUrl, thumbnailUrl: message.thumbnailUrl, fileName: fileNameOf(message) }))
  );
  const openMessage = (message: Message) => openFile(attached.indexOf(message));

  // ── Changes ──
  const attempt = async (work: () => Promise<unknown>, failed: string, done?: string) => {
    try {
      await work();
      if (done) showSuccess(done);
      return true;
    } catch (error) {
      showError(extractErrorMessage(error, failed));
      return false;
    }
  };

  const send = async (content: string) => {
    if (!target) return false;
    const sent = await attempt(() => stepActivityService.addComment(target, { content, type }), "Your message wasn't sent. Try again.");
    if (sent) {
      atEnd.current = true;
      // So the new message isn't hidden by a filter
      if (typeShown !== 'all' && typeShown !== type) setTypeShown('all');
      // The next message is an ordinary one again, so nothing becomes a complaint by accident
      setType(StepCommentCreateRequestTypeEnum.General);
      await reload(target);
    }
    return sent;
  };

  const upload = async (items: AttachmentUploadItem[]) => {
    if (!target) return;
    setUploading(true);
    const failed: AttachmentUploadItem[] = [];
    let reason = '';
    for (const item of items) {
      try {
        await stepActivityService.uploadAttachment(target, item.file, item.type, item.description || undefined);
      } catch (error) {
        failed.push(item);
        reason = extractErrorMessage(error, 'Try again.');
      }
    }
    setUploading(false);
    atEnd.current = true;
    if (failed.length) showError(`${joinNames(failed.map((item) => item.file.name))} didn't send. ${reason}`);
    else {
      showSuccess(items.length === 1 ? 'File sent' : 'Files sent');
      setType(StepCommentCreateRequestTypeEnum.General);
    }
    // What failed stays in the window, ready to try again
    setFiles(failed.map((item) => item.file));
    await reload(target);
  };

  const actions: MessageActions = {
    open: openMessage,
    editFile: setEditing,
    saveText: async (message, content) => {
      const saved = await attempt(
        () => stepActivityService.updateComment(message.id!, { content, type: typeOf(message) as StepCommentCreateRequestTypeEnum }),
        "The change wasn't saved. Try again.",
        'Message changed'
      );
      if (saved) await reload(message.stepId);
      return saved;
    },
    remove: async (message) => {
      const gone = await attempt(
        () => (isFile(message) ? stepActivityService.deleteAttachment(message.id!) : stepActivityService.deleteComment(message.id!)),
        "It wasn't deleted. Try again.",
        'Deleted'
      );
      if (gone) await reload(message.stepId);
      return gone;
    },
  };

  if (jobSteps.isLoading) return <Loader centered minHeight="300px" />;

  if (!open.length && !messages.length) {
    return (
      <S.Chat>
        <S.FeedNote>
          <strong>{jobSteps.isError ? "Couldn't load the messages" : 'No steps yet'}</strong>
          {jobSteps.isError ? 'Check your connection and try again.' : 'Messages belong to a step, so add a step to this job first.'}
          {jobSteps.isError && <QuietButton onClick={jobSteps.reload}>Try again</QuietButton>}
        </S.FeedNote>
      </S.Chat>
    );
  }

  const photos = buildEntries(attached.filter(isPhoto))
    .reverse()
    .flatMap((entry) => (entry.kind === 'photos' ? entry.photos : []));
  const others = attached.filter((message) => !isPhoto(message)).reverse();
  const hidden = photos.length > FEW_PHOTOS || others.length > FEW_FILES;
  const crew = [...new Set(steps.flatMap(workerIdsOf))].flatMap((id) => workerOf(id) ?? []);

  return (
    <S.Layout>
      <S.Chat aria-label="Messages">
        <S.ChatHead>
          <StepBar steps={steps} value={view} onPick={look} filled={talked} filledWith="messages">
            {types.length > 1 && (
              <PickMenu
                label="Show"
                value={typeShown}
                options={[{ value: 'all', label: 'All types' }, ...types.map((value) => ({ value, label: TYPE_NAMES[value] ?? value }))]}
                onPick={(value) => {
                  atEnd.current = true;
                  setTypeShown(value);
                }}
              />
            )}
          </StepBar>
        </S.ChatHead>
        {isError && (
          <S.Alert role="alert">
            Some messages didn't load.
            <QuietButton onClick={() => void reload()}>Try again</QuietButton>
          </S.Alert>
        )}
        <S.Feed
          ref={feed}
          role="log"
          aria-label="Conversation"
          tabIndex={0}
          onScroll={(e) => {
            const box = e.currentTarget;
            atEnd.current = box.scrollHeight - box.scrollTop - box.clientHeight < 60;
          }}
        >
          {isLoading && !messages.length ? (
            <Loader centered minHeight="100%" />
          ) : entries.length ? (
            entries.map((entry) => {
              if (entry.kind === 'step') {
                return (
                  <S.StepLine key={entry.key}>
                    Step {numberOf(entry.stepId)}, {nameOf(entry.stepId)}
                  </S.StepLine>
                );
              }
              const first = entry.kind === 'photos' ? entry.photos[0] : entry.message;
              return (
                <MessageLine
                  key={entry.key}
                  entry={entry}
                  mine={isMe(first.actorUsername)}
                  person={personOf(workers, first.actorUsername)}
                  people={people}
                  now={now}
                  actions={actions}
                />
              );
            })
          ) : (
            !isError && (
              <S.FeedNote>
                <strong>{view === 'all' ? 'No messages yet' : 'No messages on this step'}</strong>
                Write the first one below. Workers on the step see it in their app.
              </S.FeedNote>
            )
          )}
        </S.Feed>
        {target !== undefined && (
          <WriteMessage
            steps={open.map((step) => ({ value: step.id!, label: `step ${numberOf(step.id!)}, ${step.name || 'No name'}` }))}
            stepId={target}
            onStep={(id) => {
              setAbout(id);
              // Writing about another step than the one on show moves there too
              if (view !== 'all') look(id);
            }}
            people={people}
            type={type}
            onType={setType}
            phone={phone}
            onSend={send}
            onFiles={setFiles}
          />
        )}
      </S.Chat>

      <S.Aside>
        <section>
          <h2>Photos and files</h2>
          {photos.length > 0 && (
            <S.AsidePhotos>
              {(showAll ? photos : photos.slice(0, FEW_PHOTOS)).map((photo) => (
                <PhotoTile key={photo.id} message={photo} onOpen={() => openMessage(photo)} />
              ))}
            </S.AsidePhotos>
          )}
          {(showAll ? others : others.slice(0, FEW_FILES)).map((file) => (
            <S.AsideFile key={file.id} onClick={() => openMessage(file)}>
              <InsertDriveFileOutlinedIcon />
              <span>
                <b>{fileNameOf(file)}</b>
                <small>
                  {firstName(personOf(workers, file.actorUsername).name)}, {timeLabel(file.createdAt, now)}
                </small>
              </span>
            </S.AsideFile>
          ))}
          {!attached.length && <S.Meta>None yet</S.Meta>}
          {hidden && (
            <QuietButton sx={{ mt: 1.25, width: '100%' }} onClick={() => setShowAll(!showAll)}>
              {showAll ? 'Show fewer' : `Show all ${attached.length}`}
            </QuietButton>
          )}
        </section>
        {crew.length > 0 && (
          <section>
            <h2>On this job</h2>
            {crew.map((worker) => (
              <S.PersonLine key={worker.id}>
                <WorkerFace id={worker.id!} worker={worker} />
                {worker.name}
              </S.PersonLine>
            ))}
          </section>
        )}
      </S.Aside>

      <AttachmentUploadDialog
        open={files.length > 0}
        files={files}
        defaultType={type}
        allowTypeChange
        isUploading={uploading}
        onConfirm={upload}
        onClose={() => !uploading && setFiles([])}
      />
      <EditAttachmentDialog
        open={Boolean(editing)}
        fileName={editing ? fileNameOf(editing) : ''}
        initialDescription={editing?.description ?? ''}
        initialType={(editing?.discussionType as UploadAttachmentTypeEnum) || UploadAttachmentTypeEnum.General}
        allowTypeChange
        isSaving={savingFile}
        onClose={() => setEditing(null)}
        onSave={async (description, newType) => {
          if (!editing?.id) return;
          setSavingFile(true);
          const saved = await attempt(
            () => stepActivityService.updateAttachment(editing.id!, { description, type: newType }),
            "The change wasn't saved. Try again.",
            'File changed'
          );
          setSavingFile(false);
          if (saved) {
            setEditing(null);
            await reload(editing.stepId);
          }
        }}
      />
      {viewer}
    </S.Layout>
  );
};
