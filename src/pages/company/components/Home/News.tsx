import React, { useState } from 'react';
import { Dialog, IconButton } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import DOMPurify from 'dompurify';
import CampaignRoundedIcon from '@mui/icons-material/CampaignRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import { PostAttachments } from '../../../../components/UI/PostAttachments';
import { useCompanyRole } from '../../../../contexts/CompanyRoleContext';
import type { CompanyPostResponse } from '../../../../services/api';
import { queries } from '../../../../services/queries';
import { formatRelativeTime } from '../../../../utils/formatRelativeTime';
import { getInitials } from '../../../../utils/getInitials';
import { LoadFailed, Loading } from './homeParts';
import { htmlOf, newsOf } from './newsRules';
import * as N from './News.styles';
import * as S from './Home.styles';

/** The newest one big, and a few before it */
const SHOWN = 4;

const Seen: React.FC<{ post: CompanyPostResponse }> = ({ post }) => (
  <N.Seen>
    {post.isPublic ? <PublicRoundedIcon /> : <LockRoundedIcon />}
    {post.isPublic ? 'On your public page' : 'Only your office team'}
  </N.Seen>
);

const Picture: React.FC<{ post: CompanyPostResponse }> = ({ post }) => {
  const { photo } = newsOf(post);
  const src = photo?.thumbnailUrl || photo?.fileUrl;
  return src ? <N.Photo src={src} alt="" loading="lazy" /> : <N.Face aria-hidden="true">{getInitials(post.authorName)}</N.Face>;
};

const Lead: React.FC<{ post: CompanyPostResponse; onOpen: () => void }> = ({ post, onOpen }) => {
  const { title, text, files, photo } = newsOf(post);
  return (
    <N.Lead onClick={onOpen} $photo={Boolean(photo?.fileUrl)}>
      {photo?.fileUrl && <img src={photo.fileUrl} alt="" loading="lazy" />}
      <span className="words">
        <N.New>{formatRelativeTime(post.createdAt) || 'Newest'}</N.New>
        <b>{title}</b>
        {(text || files) && <span className="text">{text || files}</span>}
        <span className="who">
          <N.Face aria-hidden="true">{getInitials(post.authorName)}</N.Face>
          <span>
            {post.authorName || 'Your company'}
            <Seen post={post} />
          </span>
        </span>
      </span>
    </N.Lead>
  );
};

const Reader: React.FC<{ post: CompanyPostResponse; onClose: () => void }> = ({ post, onClose }) => (
  <N.Paper>
    <header>
      <N.Face aria-hidden="true">{getInitials(post.authorName)}</N.Face>
      <span>
        <b id="news-title">{post.authorName || 'Your company'}</b>
        <small>{[formatRelativeTime(post.createdAt), post.groupName].filter(Boolean).join(', ')}</small>
      </span>
      <IconButton onClick={onClose} aria-label="Close" sx={{ width: 46, height: 46, color: 'inherit' }}>
        <CloseRoundedIcon />
      </IconButton>
    </header>
    <N.Words dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(htmlOf(post)) }} />
    <PostAttachments attachments={post.attachments ?? []} />
    <Seen post={post} />
  </N.Paper>
);

/** What the company told its people lately. */
export const News: React.FC = () => {
  const navigate = useNavigate();
  const { canEdit } = useCompanyRole();
  const { data, isLoading, isError, refetch } = useQuery(queries.companyPosts(SHOWN));
  const [open, setOpen] = useState(false);
  // Stays in the window while it fades out
  const [reading, setReading] = useState<CompanyPostResponse>();
  const read = (post: CompanyPostResponse) => {
    setReading(post);
    setOpen(true);
  };
  const write = () => navigate('/company/profile?tab=posts&write=1');
  const [newest, ...older] = (data ?? []).slice(0, SHOWN);

  return (
    <>
      <N.Top>
        <h2>Company news</h2>
        {newest && (
          <S.Btn type="button" $look="soft" onClick={() => navigate('/company/profile?tab=posts')}>
            See all
          </S.Btn>
        )}
        {newest && canEdit && (
          <S.Btn type="button" $look="strong" onClick={write} aria-label="Write news">
            <EditRoundedIcon /> <span>Write</span>
          </S.Btn>
        )}
      </N.Top>
      {isLoading ? (
        <Loading rows={3} />
      ) : isError && !data ? (
        <LoadFailed onRetry={() => void refetch()} />
      ) : newest ? (
        <>
          <Lead post={newest} onOpen={() => read(newest)} />
          {older.length > 0 && (
            <S.Rows sx={{ mt: 1 }}>
              {older.map((post) => {
                const { title, text, files } = newsOf(post);
                return (
                  <li key={post.id}>
                    <N.Row onClick={() => read(post)}>
                      <Picture post={post} />
                      <span className="words">
                        <b>{title}</b>
                        <small>{text || files || post.authorName}</small>
                      </span>
                      <small className="when">{formatRelativeTime(post.createdAt)}</small>
                      <ChevronRightRoundedIcon />
                    </N.Row>
                  </li>
                );
              })}
            </S.Rows>
          )}
        </>
      ) : (
        <N.Nothing>
          <CampaignRoundedIcon />
          <b>No news yet</b>
          <span>Share a finished job, a new rule or good news with your team.</span>
          {canEdit && (
            <S.Btn type="button" $look="lime" onClick={write}>
              <EditRoundedIcon /> Write the first one
            </S.Btn>
          )}
        </N.Nothing>
      )}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm" aria-labelledby="news-title" slotProps={{ paper: { sx: { margin: '14px', width: 'calc(100% - 28px)', borderRadius: '28px', backgroundImage: 'none' } } }}>
        {reading && <Reader post={reading} onClose={() => setOpen(false)} />}
      </Dialog>
    </>
  );
};
