import React from 'react';
import { Dialog, IconButton } from '@mui/material';
import DOMPurify from 'dompurify';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import { PostAttachments } from '../../../../components/UI/PostAttachments';
import type { CompanyPostResponse } from '../../../../services/api';
import { htmlOf } from '../../../../utils/companyPosts';
import { formatRelativeTime } from '../../../../utils/formatRelativeTime';
import { getInitials } from '../../../../utils/getInitials';
import * as N from './News.styles';

export const Seen: React.FC<{ post: CompanyPostResponse }> = ({ post }) => (
  <N.Seen>
    {post.isPublic ? <PublicRoundedIcon /> : <LockRoundedIcon />}
    {post.isPublic ? 'On your public page' : 'Only your office team'}
  </N.Seen>
);

const Paper: React.FC<{ post: CompanyPostResponse; onClose: () => void }> = ({ post, onClose }) => (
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

/** One post to read, in a window. */
export const PostReader: React.FC<{ post?: CompanyPostResponse; open: boolean; onClose: () => void }> = ({ post, open, onClose }) => (
  <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="news-title" slotProps={{ paper: { sx: { margin: '14px', width: 'calc(100% - 28px)', borderRadius: '28px', backgroundImage: 'none' } } }}>
    {post && <Paper post={post} onClose={onClose} />}
  </Dialog>
);
