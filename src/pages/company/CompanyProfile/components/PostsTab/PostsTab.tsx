import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import UndoRoundedIcon from '@mui/icons-material/UndoRounded';
import VisibilityOffRoundedIcon from '@mui/icons-material/VisibilityOffRounded';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import { ModalSizes, useGlobalModalOuterContext } from '../../../../../components/UI/GlobalModal';
import { LoadFailed } from '../../../../../components/UI/LoadFailed';
import { Loader } from '../../../../../components/UI/Loader/Loader';
import { useCompanyRole } from '../../../../../contexts/CompanyRoleContext';
import { useSnackbar } from '../../../../../contexts/SnackbarContext';
import { useSubscription } from '../../../../../contexts/SubscriptionContext';
import { companyService, type CompanyPostResponse } from '../../../../../services/api';
import { EVERY_POST, queries } from '../../../../../services/queries';
import { newsOf } from '../../../../../utils/companyPosts';
import { extractErrorMessage } from '../../../../../utils/errorHandler';
import { sendText } from '../../../../../utils/sendText';
import { PostReader } from '../../../components/Home/PostReader';
import { messageOf, valuesOf, webPageLink } from '../Wallet/company';
import type { Company } from '../Wallet/useCompany';
import { ManagePostGroups } from './ManagePostGroups';
import { sortOut, windowSays } from './shopRules';
import * as S from './Shop.styles';

// The writing sheet brings the text editor with it, so it only loads when somebody writes
const Writer = lazy(() => import('./Writer'));
/** On screen at first; a big company has hundreds */
const AT_FIRST = 8;
/** Long enough to read it and press Undo */
const SAID_FOR = 8000;

interface PostsTabProps {
  company: Company;
  /** Something is written that isn't saved */
  onChanged: (changed: boolean) => void;
  onPlans: () => void;
}

/** Case studies: what customers see is in the window, everything else stays with the office. */
export const PostsTab: React.FC<PostsTabProps> = ({ company, onChanged, onPlans }) => {
  const client = useQueryClient();
  const { showError, showSuccess } = useSnackbar();
  const { canEdit, canDelete, canManagePublicProfile, canManageSubscription } = useCompanyRole();
  const planType = useSubscription().status?.planType;
  const { setGlobalModalOuterProps, resetGlobalModalOuterProps } = useGlobalModalOuterContext();
  const posts = useQuery(queries.companyPosts(EVERY_POST));
  const groups = useQuery(queries.postGroups()).data ?? [];

  const [kind, setKind] = useState<number>();
  const [every, setEvery] = useState({ shown: false, kept: false });
  const [last, setLast] = useState<{ post: CompanyPostResponse; shown: boolean } | null>(null);
  useEffect(() => {
    if (!last) return;
    const gone = setTimeout(() => setLast(null), SAID_FOR);
    return () => clearTimeout(gone);
  }, [last]);
  const [busy, setBusy] = useState<number[]>([]);
  const [reading, setReading] = useState<CompanyPostResponse>();
  const [readerOpen, setReaderOpen] = useState(false);

  // "Write" on the dashboard leads here with the sheet open. Company news is for the office until they say otherwise.
  const [params, setParams] = useSearchParams();
  const fromDashboard = params.get('write') === '1' && canEdit;
  const [writing, setWriting] = useState<{ post?: CompanyPostResponse } | null>(null);
  const stop = useCallback(() => {
    setWriting(null);
    if (fromDashboard) setParams({ tab: 'posts' }, { replace: true });
  }, [fromDashboard, setParams]);

  const { profile } = company;
  const open = profile?.publicProfileEnabled ?? false;
  // Older servers don't say which plan it is, and then nothing is held back
  const onPlan = !planType || planType === 'PROFESSIONAL';
  const link = open && onPlan ? webPageLink(window.location.origin, profile?.publicId, profile?.name) : '';

  if (writing || fromDashboard) {
    return (
      <Suspense fallback={<Loader size={36} centered minHeight="360px" />}>
        <Writer post={writing?.post} forCustomers={!fromDashboard} groupId={kind} groups={groups} canDelete={canDelete} onChanged={onChanged} onClose={stop} />
      </Suspense>
    );
  }
  if (posts.isLoading) return <Loader size={36} centered minHeight="360px" />;
  if (posts.isError && !posts.data) return <LoadFailed what="your case studies" onRetry={() => void posts.refetch()} />;

  const { shown, kept } = sortOut(posts.data ?? [], kind);
  const inWindow = every.shown ? shown : shown.slice(0, AT_FIRST);
  const inOffice = every.kept ? kept : kept.slice(0, AT_FIRST);

  const place = (id: number, isPublic: boolean) => client.setQueryData(queries.companyPosts(EVERY_POST).queryKey, (now) => now?.map((one) => (one.id === id ? { ...one, isPublic } : one)));
  const show = async (post: CompanyPostResponse, isPublic: boolean, said = true) => {
    const { id } = post;
    if (!id || busy.includes(id)) return;
    setBusy((now) => [...now, id]);
    setLast(said ? { post, shown: isPublic } : null);
    place(id, isPublic);
    try {
      await companyService.updatePost(id, { isPublic });
    } catch (error) {
      place(id, !isPublic);
      setLast(null);
      showError(extractErrorMessage(error, 'Couldn’t change it. Please try again.'));
    } finally {
      setBusy((now) => now.filter((one) => one !== id));
    }
  };
  const openOne = (post: CompanyPostResponse) => {
    setLast(null);
    if (canEdit) return setWriting({ post });
    setReading(post);
    setReaderOpen(true);
  };
  const send = async () => {
    const how = await sendText(messageOf('web', valuesOf(profile ?? {}), link));
    if (how === 'copied') showSuccess('Copied. Paste it into a message to your customer.');
    if (how === 'failed') showError('Couldn’t copy it. Please try again.');
  };
  const changeKinds = () =>
    setGlobalModalOuterProps({
      isOpen: true,
      size: ModalSizes.SMALL,
      fieldName: 'managePostGroups',
      children: (
        <ManagePostGroups
          groups={groups}
          onGroupsChange={() => void client.invalidateQueries({ queryKey: ['company'] })}
          onClose={() => {
            resetGlobalModalOuterProps();
            // The chosen one may just have been deleted
            setKind(undefined);
          }}
        />
      ),
    });

  return (
    <>
      {(canEdit || groups.length > 0) && (
        <S.Bar>
          <S.Kinds role="group" aria-label="Kind of work">
            {groups.length > 0 &&
              [{ id: undefined, name: 'All' }, ...groups].map((one) => (
                <S.Kind key={one.id ?? 'all'} $on={kind === one.id} aria-pressed={kind === one.id} onClick={() => setKind(one.id)}>
                  {one.name}
                </S.Kind>
              ))}
            {groups.length > 0 && canEdit && (
              <S.Kind $on={false} onClick={changeKinds} aria-label="Change the kinds of work" title="Change the kinds of work">
                <EditRoundedIcon />
              </S.Kind>
            )}
          </S.Kinds>
          {canEdit && (
            <S.LimeButton onClick={() => setWriting({})} aria-label="Add a job or a note">
              <AddRoundedIcon />
              <span>
                Add<span className="long"> a job or a note</span>
              </span>
            </S.LimeButton>
          )}
        </S.Bar>
      )}

      <S.Sides>
        <S.Window aria-label="What customers see">
          <header>
            <div>
              <h2>Your shop window</h2>
              <p>{profile ? windowSays({ open, onPlan, shown: sortOut(posts.data ?? []).shown.length }) : 'What customers see'}</p>
            </div>
            {profile && onPlan && canManagePublicProfile && (
              <S.Switch role="switch" aria-checked={open} aria-label="Customers can see it" $on={open} disabled={company.switching} onClick={() => void company.showWebPage(!open)}>
                {open ? 'Open' : 'Closed'}
                <i />
              </S.Switch>
            )}
          </header>
          <S.Shelf $open={open && onPlan}>
            {inWindow.map((post) => {
              const { title, photo } = newsOf(post);
              const src = photo?.thumbnailUrl || photo?.fileUrl;
              return (
                <S.Shown key={post.id} $photo={Boolean(src)}>
                  <S.ShownOpen $photo={Boolean(src)} onClick={() => openOne(post)} aria-label={`Open ${title}`}>
                    {src && <img src={src} alt="" loading="lazy" />}
                    {post.groupName && <small>{post.groupName}</small>}
                    <b>{title}</b>
                  </S.ShownOpen>
                  {canEdit && (
                    <S.HideButton disabled={busy.includes(post.id!)} onClick={() => void show(post, false)} aria-label={`Hide ${title} from customers`}>
                      <VisibilityOffRoundedIcon /> Hide
                    </S.HideButton>
                  )}
                </S.Shown>
              );
            })}
            {!shown.length && (
              <S.NoneShown>
                <b>{kind === undefined ? 'Nothing in the window yet' : 'Nothing of this kind yet'}</b>
                {canEdit && <span>{kept.length ? 'Press “Show customers” on a job you are proud of.' : 'Add a job you are proud of, with a photo.'}</span>}
              </S.NoneShown>
            )}
            {canEdit && inWindow.length % 2 === 1 && (
              <S.Room onClick={() => setWriting({})}>
                <AddRoundedIcon /> Room for one more
              </S.Room>
            )}
          </S.Shelf>
          <S.Under>
            {inWindow.length < shown.length && <S.GlassButton onClick={() => setEvery((now) => ({ ...now, shown: true }))}>Show all {shown.length}</S.GlassButton>}
            {link && (
              <>
                <S.GlassButton onClick={() => void send()}>
                  <SendRoundedIcon /> Send it to a customer
                </S.GlassButton>
                <S.GlassButton onClick={() => window.open(link, '_blank', 'noopener,noreferrer')}>
                  <OpenInNewRoundedIcon /> See it like a customer
                </S.GlassButton>
              </>
            )}
            {!onPlan && canManageSubscription && <S.GlassButton onClick={onPlans}>See the plans</S.GlassButton>}
          </S.Under>
        </S.Window>

        <S.Office aria-label="Only your office">
          <h2>Only your office</h2>
          <p>Notes, and jobs not ready to show</p>
          {kept.length ? (
            <S.Drawer>
              {inOffice.map((post) => {
                const { title, text, files, photo } = newsOf(post);
                const src = photo?.thumbnailUrl || photo?.fileUrl;
                return (
                  <S.Kept key={post.id}>
                    <S.KeptOpen onClick={() => openOne(post)}>
                      <S.KeptFace>{src ? <img src={src} alt="" loading="lazy" /> : post.attachments?.length ? <DescriptionRoundedIcon /> : <GroupsRoundedIcon />}</S.KeptFace>
                      <span>
                        <b>{title}</b>
                        <small>{post.groupName || files || (text ? `${text.slice(0, 60).trim()}${text.length > 60 ? '…' : ''}` : photo ? 'Photo' : post.attachments?.length ? 'Paper' : 'Note')}</small>
                      </span>
                    </S.KeptOpen>
                    {canEdit && (
                      <S.SoftButton sx={{ margin: '0 10px 10px' }} disabled={busy.includes(post.id!)} onClick={() => void show(post, true)} aria-label={`Show customers ${title}`}>
                        <VisibilityRoundedIcon /> Show customers
                      </S.SoftButton>
                    )}
                  </S.Kept>
                );
              })}
            </S.Drawer>
          ) : (
            <S.NoneKept>{shown.length ? 'Everything is in your window.' : 'Nothing here yet.'}</S.NoneKept>
          )}
          {inOffice.length < kept.length && (
            <S.SoftButton sx={{ width: '100%', marginTop: '10px' }} onClick={() => setEvery((now) => ({ ...now, kept: true }))}>
              Show all {kept.length}
            </S.SoftButton>
          )}
        </S.Office>
      </S.Sides>

      {last && (
        <S.Toast role="status">
          <span>
            {last.shown ? 'In your window: ' : 'Hidden: '}
            {newsOf(last.post).title}
          </span>
          <S.SoftButton disabled={busy.includes(last.post.id!)} onClick={() => void show(last.post, !last.shown, false)}>
            <UndoRoundedIcon /> Undo
          </S.SoftButton>
        </S.Toast>
      )}
      <PostReader post={reading} open={readerOpen} onClose={() => setReaderOpen(false)} />
    </>
  );
};
