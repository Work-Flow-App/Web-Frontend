import React, { useEffect, useMemo, useRef, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import AddPhotoAlternateRoundedIcon from '@mui/icons-material/AddPhotoAlternateRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import FormatBoldRoundedIcon from '@mui/icons-material/FormatBoldRounded';
import FormatItalicRoundedIcon from '@mui/icons-material/FormatItalicRounded';
import FormatListBulletedRoundedIcon from '@mui/icons-material/FormatListBulletedRounded';
import FormatQuoteRoundedIcon from '@mui/icons-material/FormatQuoteRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded';
import { AskDialog } from '../../../../../components/UI/AskDialog';
import { richTextExtensions } from '../../../../../components/UI/Forms/RichTextEditor/RichTextEditor';
import { useSnackbar } from '../../../../../contexts/SnackbarContext';
import { companyService, type CompanyPostGroupResponse, type CompanyPostResponse } from '../../../../../services/api';
import { isImageAttachment } from '../../../../../utils/attachmentHelpers';
import { LONG_TITLE, htmlOf, joinPost, splitPost } from '../../../../../utils/companyPosts';
import { extractErrorMessage } from '../../../../../utils/errorHandler';
import { MOST_BYTES, megabytes } from './shopRules';
import * as S from './Shop.styles';

interface WriterProps {
  /** Left out for something new */
  post?: CompanyPostResponse;
  /** Who a new one is for, until they say otherwise */
  forCustomers: boolean;
  groupId?: number;
  groups: CompanyPostGroupResponse[];
  canDelete: boolean;
  onChanged: (changed: boolean) => void;
  onClose: () => void;
}
type Added = { file: File; url: string };

/** Write a job or a note on one sheet: photos, a headline, words, and who it is for. */
const Writer: React.FC<WriterProps> = ({ post, forCustomers, groupId, groups, canDelete, onChanged, onClose }) => {
  const { showError, showSuccess } = useSnackbar();
  const start = useMemo(() => {
    const html = post ? htmlOf(post) : '';
    const parts = splitPost(html);
    // Some older ones are one long piece without a headline
    return parts.title.length > LONG_TITLE ? { title: '', body: html } : parts;
  }, [post]);
  const [title, setTitle] = useState(start.title);
  const [body, setBody] = useState(start.body);
  const [typed, setTyped] = useState(false);
  const [customers, setCustomers] = useState(post ? Boolean(post.isPublic) : forCustomers);
  const [kind, setKind] = useState<number | undefined>(post ? post.groupId : groupId);
  const [added, setAdded] = useState<Added[]>([]);
  const [removed, setRemoved] = useState<number[]>([]);
  const [over, setOver] = useState(false);
  const [naming, setNaming] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [asking, setAsking] = useState<'close' | 'delete' | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const top = useRef<HTMLDivElement>(null);

  const editor = useEditor({
    extensions: richTextExtensions('Tell it like you would tell a neighbour.'),
    content: start.body,
    shouldRerenderOnTransaction: true,
    editorProps: { attributes: { 'aria-label': 'More about it' } },
    onUpdate: ({ editor: now }) => {
      setBody(now.isEmpty ? '' : now.getHTML().replace(/(<p><\/p>)+$/, ''));
      setTyped(true);
    },
  });

  const kept = (post?.attachments ?? []).filter(({ id }) => !id || !removed.includes(id));
  const changed = typed || title !== start.title || added.length > 0 || removed.length > 0 || (post ? customers !== Boolean(post.isPublic) || kind !== post.groupId : false);
  useEffect(() => {
    onChanged(changed);
    if (!changed) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [changed, onChanged]);
  useEffect(() => {
    top.current?.scrollIntoView({ block: 'nearest' });
    return () => onChanged(false);
  }, [onChanged]);

  // The pictures on screen are only given back to the browser when the sheet is gone
  const urls = useRef<string[]>([]);
  useEffect(() => () => urls.current.forEach((url) => URL.revokeObjectURL(url)), []);
  const add = (files: FileList | null) => {
    const now = [...(files ?? [])].map((file) => ({ file, url: URL.createObjectURL(file) }));
    urls.current.push(...now.map(({ url }) => url));
    setAdded((before) => [...before, ...now]);
  };

  const size = added.reduce((all, { file }) => all + file.size, 0);
  const tooBig = size > MOST_BYTES;
  const empty = !title.trim() && !body && !added.length && !kept.length;
  const pictures = [
    ...kept.map((one) => ({ key: `kept-${one.id}`, name: one.fileName || 'Paper', url: isImageAttachment(one.fileType, one.fileName) ? one.thumbnailUrl || one.fileUrl : undefined, drop: () => one.id && setRemoved((now) => [...now, one.id!]) })),
    ...added.map((one) => ({ key: one.url, name: one.file.name, url: isImageAttachment(one.file.type, one.file.name) ? one.url : undefined, drop: () => setAdded((now) => now.filter((other) => other !== one)) })),
  ];
  const cover = pictures.find(({ url }) => url);

  const save = async () => {
    if (saving || empty || tooBig) return;
    setSaving(true);
    try {
      const files = added.length ? added.map(({ file }) => file) : undefined;
      const words = { content: joinPost(title, body), isPublic: customers, groupId: kind };
      if (post?.id) await companyService.updatePost(post.id, { ...words, removeGroup: post.groupId !== undefined && kind === undefined ? true : undefined, attachmentIdsToDelete: removed.length ? removed : undefined }, files);
      else await companyService.createPost(words, files);
      showSuccess(customers ? 'It’s in your window' : 'Saved for your office');
      onClose();
    } catch (error) {
      showError(extractErrorMessage(error, 'Couldn’t save it. Please try again.'));
      setSaving(false);
    }
  };
  const remove = async () => {
    try {
      await companyService.deletePost(post!.id!);
      showSuccess('Deleted');
      onClose();
    } catch (error) {
      setAsking(null);
      showError(extractErrorMessage(error, 'Couldn’t delete it. Please try again.'));
    }
  };
  const newKind = async (event: React.FormEvent) => {
    event.preventDefault();
    const name = naming?.trim();
    if (!name) return setNaming(null);
    const same = groups.find((one) => one.name?.toLowerCase() === name.toLowerCase());
    if (same) {
      setKind(same.id);
      return setNaming(null);
    }
    try {
      const { data } = await companyService.createPostGroup({ name });
      setKind(data.id);
      setNaming(null);
    } catch (error) {
      showError(extractErrorMessage(error, 'Couldn’t add it. Please try again.'));
    }
  };

  const tools = editor && [
    { name: 'Bold', Icon: FormatBoldRoundedIcon, on: editor.isActive('bold'), go: () => editor.chain().focus().toggleBold().run() },
    { name: 'Italic', Icon: FormatItalicRoundedIcon, on: editor.isActive('italic'), go: () => editor.chain().focus().toggleItalic().run() },
    { name: 'List', Icon: FormatListBulletedRoundedIcon, on: editor.isActive('bulletList'), go: () => editor.chain().focus().toggleBulletList().run() },
    { name: 'What the customer said', Icon: FormatQuoteRoundedIcon, on: editor.isActive('blockquote'), go: () => editor.chain().focus().toggleBlockquote().run() },
  ];

  return (
    <div ref={top}>
      <S.SoftButton onClick={() => (changed ? setAsking('close') : onClose())}>
        <ArrowBackRoundedIcon /> Back
      </S.SoftButton>
      <S.Desk>
        <S.Sheet
          $over={over}
          onDragOver={(event) => {
            if (!event.dataTransfer.types.includes('Files')) return;
            event.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(event) => {
            setOver(false);
            if (!event.dataTransfer.files.length) return;
            event.preventDefault();
            add(event.dataTransfer.files);
          }}
        >
          <S.Pictures>
            {pictures.map((one) => (
              <S.PictureBox key={one.key}>
                {one.url ? (
                  <img src={one.url} alt={one.name} />
                ) : (
                  <span>
                    <DescriptionRoundedIcon />
                    <b>{one.name}</b>
                  </span>
                )}
                {one === cover && <em>Cover</em>}
                <S.Tool as="button" type="button" $on={false} onClick={one.drop} aria-label={`Remove ${one.name}`}>
                  <CloseRoundedIcon />
                </S.Tool>
              </S.PictureBox>
            ))}
            <S.AddPictures $small={pictures.length > 0} onClick={() => picker.current?.click()}>
              <AddPhotoAlternateRoundedIcon />
              {pictures.length ? 'Add more' : 'Add photos or papers'}
            </S.AddPictures>
            <input
              ref={picker}
              type="file"
              multiple
              hidden
              onChange={(event) => {
                add(event.target.files);
                event.target.value = '';
              }}
            />
          </S.Pictures>
          <S.Headline
            rows={1}
            value={title}
            aria-label="Headline"
            placeholder="What did you do?"
            // Browsers that can't grow a box by themselves get a little help
            onInput={({ currentTarget: box }) => {
              box.style.height = 'auto';
              box.style.height = `${box.scrollHeight}px`;
            }}
            onChange={(event) => setTitle(event.target.value.replace(/\n/g, ' '))}
            onKeyDown={(event) => {
              if (event.key !== 'Enter') return;
              event.preventDefault();
              // Right away, so nothing typed after Enter lands in the headline
              editor?.view.focus();
            }}
          />
          <S.Body>
            <EditorContent editor={editor} />
          </S.Body>
          <S.Tools role="group" aria-label="How the words look">
            {tools?.map(({ name, Icon, on, go }) => (
              <S.Tool key={name} type="button" $on={on} aria-pressed={on} aria-label={name} title={name} onMouseDown={(event) => event.preventDefault()} onClick={go}>
                <Icon />
              </S.Tool>
            ))}
          </S.Tools>
        </S.Sheet>

        <S.Choices>
          <h3>Who is it for?</h3>
          <div className="who" role="group" aria-label="Who is it for">
            <S.Choice $on={customers} aria-pressed={customers} onClick={() => setCustomers(true)}>
              <i>
                <StorefrontRoundedIcon />
              </i>
              <span>
                <b>Customers</b>
                <small>Goes in your shop window</small>
              </span>
            </S.Choice>
            <S.Choice $on={!customers} aria-pressed={!customers} onClick={() => setCustomers(false)}>
              <i>
                <GroupsRoundedIcon />
              </i>
              <span>
                <b>Only your office</b>
                <small>Customers never see it</small>
              </span>
            </S.Choice>
          </div>
          <h3>Kind of work</h3>
          <div className="kinds" role="group" aria-label="Kind of work">
            {groups.map((one) => (
              <S.Kind key={one.id} $on={kind === one.id} aria-pressed={kind === one.id} onClick={() => setKind(kind === one.id ? undefined : one.id)}>
                {one.name}
              </S.Kind>
            ))}
            {naming === null ? (
              <S.Kind $on={false} onClick={() => setNaming('')}>
                <AddRoundedIcon /> New
              </S.Kind>
            ) : (
              <S.NewKind onSubmit={(event) => void newKind(event)}>
                <input autoFocus value={naming} maxLength={100} aria-label="Name of the new kind of work" placeholder="Boilers" onChange={(event) => setNaming(event.target.value)} onKeyDown={(event) => event.key === 'Escape' && setNaming(null)} />
                <S.SoftButton type="submit">{naming.trim() ? 'Add' : 'Cancel'}</S.SoftButton>
              </S.NewKind>
            )}
          </div>
          {tooBig ? (
            <p className="wrong" role="alert">
              That is {megabytes(size)} MB. Only 15 MB fits each time, so save some now and add the rest after.
            </p>
          ) : (
            <p>{added.length ? `${megabytes(size)} of 15 MB used` : 'Up to 15 MB of photos and papers each time'}</p>
          )}
          <S.LimeButton className="save" disabled={saving || empty || tooBig || (Boolean(post) && !changed)} onClick={() => void save()}>
            {saving ? 'Saving' : empty ? 'Write something first' : post && !changed ? 'Nothing changed yet' : post && customers === Boolean(post.isPublic) ? 'Save' : customers ? 'Put it in the window' : 'Save for the office'}
          </S.LimeButton>
          {post && canDelete && (
            <S.SoftButton className="delete" disabled={saving} onClick={() => setAsking('delete')}>
              Delete
            </S.SoftButton>
          )}
        </S.Choices>
      </S.Desk>

      <AskDialog
        open={asking === 'close'}
        title="Throw away what you wrote?"
        text="It isn’t saved yet."
        choices={[
          { label: 'Keep writing', look: 'main', onPick: () => setAsking(null) },
          { label: 'Throw it away', look: 'danger', onPick: onClose },
        ]}
        onClose={() => setAsking(null)}
      />
      <AskDialog
        open={asking === 'delete'}
        title="Delete this for good?"
        text="Its photos and papers go too. To keep it but not show it, choose Only your office."
        choices={[
          { label: 'Keep it', look: 'main', onPick: () => setAsking(null) },
          { label: 'Delete', look: 'danger', onPick: remove },
        ]}
        onClose={() => setAsking(null)}
      />
    </div>
  );
};
export default Writer;
