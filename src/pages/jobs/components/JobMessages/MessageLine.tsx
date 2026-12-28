import React, { useState } from 'react';
import DOMPurify from 'dompurify';
import { Menu, MenuItem } from '@mui/material';
import InsertDriveFileOutlinedIcon from '@mui/icons-material/InsertDriveFileOutlined';
import MoreHorizRoundedIcon from '@mui/icons-material/MoreHorizRounded';
import { StandaloneRichTextEditor } from '../../../../components/UI/Forms/RichTextEditor';
import { Ask, Row } from '../JobOverview/JobOverview.styles';
import { MainButton, QuietButton, TextField } from '../../../../components/UI/PageParts/PageParts.styles';
import { WorkerFace } from '../JobOverview/WorkerFace';
import type { Person } from '../JobOverview/people';
import { withNames, type Mentionable } from './mentions';
import { TYPE_NAMES, fileNameOf, isFile, isFormatted, photoTag, timeLabel, typeOf, type Entry, type Message } from './messages';
import * as S from './JobMessages.styles';

export interface MessageActions {
  open: (message: Message) => void;
  /** Resolves false when it failed */
  saveText: (message: Message, text: string) => Promise<boolean>;
  editFile: (message: Message) => void;
  remove: (message: Message) => Promise<boolean>;
}

interface MessageLineProps {
  entry: Exclude<Entry, { kind: 'step' }>;
  mine: boolean;
  person: Person;
  /** Everyone whose @username is shown as their name */
  people: Mentionable[];
  now: number;
  actions: MessageActions;
}

const MoreMenu: React.FC<{ about: string; items: { label: string; onClick: () => void }[] }> = ({ about, items }) => {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  return (
    <>
      <S.MoreButton className="more" aria-label={`More for ${about}`} aria-haspopup="menu" aria-expanded={Boolean(anchor)} onClick={(e) => setAnchor(e.currentTarget)}>
        <MoreHorizRoundedIcon />
      </S.MoreButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)} slotProps={{ paper: { sx: { borderRadius: '16px' } } }}>
        {items.map((item) => (
          <MenuItem
            key={item.label}
            sx={{ minHeight: 48, minWidth: 160, fontSize: 15, fontWeight: 500 }}
            onClick={() => {
              setAnchor(null);
              item.onClick();
            }}
          >
            {item.label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

/** Asks before deleting: there's no way to bring it back. */
const ConfirmDelete: React.FC<{ what: string; onDelete: () => Promise<boolean>; onKeep: () => void }> = ({ what, onDelete, onKeep }) => {
  const [busy, setBusy] = useState(false);
  return (
    <Ask role="alertdialog" aria-label={`Delete this ${what}?`}>
      <div>
        <strong>Delete this {what}?</strong>
        It goes for everyone, and you can't bring it back.
      </div>
      <Row>
        <MainButton
          autoFocus
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            if (!(await onDelete())) setBusy(false);
          }}
        >
          Delete
        </MainButton>
        <QuietButton disabled={busy} onClick={onKeep}>
          Keep it
        </QuietButton>
      </Row>
    </Ask>
  );
};

const Picture: React.FC<{ message: Message }> = ({ message }) => {
  const urls = [message.thumbnailUrl, message.fileUrl].filter((url): url is string => Boolean(url));
  const [attempt, setAttempt] = useState(0);
  return urls[attempt] ? <img src={urls[attempt]} alt="" loading="lazy" onError={() => setAttempt((n) => n + 1)} /> : <span>Open photo</span>;
};

/** A photo that opens full size. Used in the conversation and in the list beside it. */
export const PhotoTile: React.FC<{ message: Message; onOpen: () => void; children?: React.ReactNode }> = ({ message, onOpen, children }) => {
  const tag = photoTag(message);
  return (
    <S.Photo>
      <button type="button" className="open" style={{ padding: 0, border: 0, cursor: 'pointer' }} onClick={onOpen} aria-label={`Open ${tag ? `the ${tag.toLowerCase()} photo` : message.description || fileNameOf(message)}`}>
        <Picture message={message} />
        {tag && <S.PhotoTag>{tag}</S.PhotoTag>}
      </button>
      {children}
    </S.Photo>
  );
};

/** One message, file, or set of photos, with who sent it and when. */
export const MessageLine: React.FC<MessageLineProps> = ({ entry, mine, person, people, now, actions }) => {
  const [removing, setRemoving] = useState<Message | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const first = entry.kind === 'photos' ? entry.photos[0] : entry.message;
  const type = typeOf(first);

  const fileItems = (message: Message) => [
    ...(message.fileUrl ? [{ label: 'Download', onClick: () => window.open(message.fileUrl, '_blank', 'noopener') }] : []),
    { label: 'Change', onClick: () => actions.editFile(message) },
    { label: 'Delete', onClick: () => setRemoving(message) },
  ];

  const text = (message: Message) => {
    const content = message.content || message.description || '';
    const formatted = isFormatted(content);
    if (draft !== null) {
      const save = async () => {
        if (saving || !draft.trim()) return;
        setSaving(true);
        if (await actions.saveText(message, draft.trim())) setDraft(null);
        setSaving(false);
      };
      return (
        <S.EditBox>
          {formatted ? (
            <StandaloneRichTextEditor value={draft} onChange={setDraft} placeholder="Write a message" minHeight="120px" />
          ) : (
            <TextField autoFocus aria-label="Change message" value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && setDraft(null)} />
          )}
          <Row>
            <MainButton disabled={saving || !draft.trim() || draft === content} onClick={save}>
              {saving ? 'Saving' : 'Save'}
            </MainButton>
            <QuietButton disabled={saving} onClick={() => setDraft(null)}>
              Cancel
            </QuietButton>
          </Row>
        </S.EditBox>
      );
    }
    return (
      <S.BubbleRow $mine={mine}>
        {formatted ? (
          <S.Bubble $mine={mine} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content) }} />
        ) : (
          <S.Bubble $mine={mine} className="plain">
            {withNames(content, people).map((part, index) =>
              typeof part === 'string' ? part : (
                <S.Named key={index} $mine={mine}>
                  {part.name}
                </S.Named>
              )
            )}
          </S.Bubble>
        )}
        <MoreMenu
          about="this message"
          items={[
            { label: 'Change', onClick: () => setDraft(content) },
            { label: 'Delete', onClick: () => setRemoving(message) },
          ]}
        />
      </S.BubbleRow>
    );
  };

  const body = () => {
    if (removing) {
      const what = !isFile(removing) ? 'message' : entry.kind === 'photos' ? 'photo' : 'file';
      return (
        <ConfirmDelete
          what={what}
          onKeep={() => setRemoving(null)}
          onDelete={async () => {
            const gone = await actions.remove(removing);
            if (gone) setRemoving(null);
            return gone;
          }}
        />
      );
    }
    if (entry.kind === 'photos') {
      return (
        <S.Photos $count={entry.photos.length}>
          {entry.photos.map((photo) => (
            <PhotoTile key={photo.id} message={photo} onOpen={() => actions.open(photo)}>
              <MoreMenu about="this photo" items={fileItems(photo)} />
              {!photoTag(photo) && photo.description && <figcaption>{photo.description}</figcaption>}
            </PhotoTile>
          ))}
        </S.Photos>
      );
    }
    if (isFile(entry.message)) {
      return (
        <S.BubbleRow $mine={mine}>
          <S.FileRow>
            <InsertDriveFileOutlinedIcon />
            <div>
              <b>{fileNameOf(entry.message)}</b>
              {entry.message.description}
            </div>
            {entry.message.fileUrl && <S.SmallButton onClick={() => actions.open(entry.message)}>Open</S.SmallButton>}
          </S.FileRow>
          <MoreMenu about="this file" items={fileItems(entry.message)} />
        </S.BubbleRow>
      );
    }
    return text(entry.message);
  };

  const time = timeLabel(first.createdAt, now);
  return (
    <S.Line $mine={mine} $follows={entry.follows} aria-label={`${mine ? 'You' : person.name}, ${time}`}>
      {!mine && (
        <span className="face" aria-hidden="true">
          {!entry.follows && <WorkerFace id={person.faceId} worker={person.worker} name={person.name} />}
        </span>
      )}
      <S.LineBody $mine={mine}>
        {(!entry.follows || type !== 'GENERAL') && (
          <S.Meta>
            <span>{mine ? `You, ${time}` : <><b>{person.name}</b> {time}</>}</span>
            {type !== 'GENERAL' && <S.TypeTag>{TYPE_NAMES[type] ?? type}</S.TypeTag>}
          </S.Meta>
        )}
        {body()}
      </S.LineBody>
    </S.Line>
  );
};
