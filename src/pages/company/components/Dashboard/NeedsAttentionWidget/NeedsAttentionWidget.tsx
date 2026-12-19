import React from 'react';
import { Box, ButtonBase, Skeleton, Typography } from '@mui/material';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import { DashCard, DashCardHeader } from '../JobsTableWidget/DashCard';

export interface AttentionItem {
  id: string;
  title: string;
  detail: string;
  color: string;
  onClick: () => void;
}

interface NeedsAttentionWidgetProps {
  items: AttentionItem[];
  loading?: boolean;
  /** Job stats failed to load, so an empty list must not read as "all caught up". */
  error?: boolean;
}

/** Short list of things the owner should act on, each linking straight to the right page. */
export const NeedsAttentionWidget: React.FC<NeedsAttentionWidgetProps> = ({ items, loading, error }) => (
  <DashCard aria-labelledby="needs-attention-title">
    <DashCardHeader id="needs-attention-title" title="Needs attention" />
    <Box sx={{ p: 1, pb: 1.25 }}>
      {loading &&
        [0, 1, 2].map((i) => (
          <Box key={i} sx={{ p: 1.5 }}>
            <Skeleton width="70%" />
            <Skeleton width="45%" />
          </Box>
        ))}

      {!loading && error && items.length === 0 && (
        <Box role="alert" sx={{ p: 1.5, color: 'error.main' }}>
          <Typography>Couldn't load this. Refresh the page to try again.</Typography>
        </Box>
      )}

      {!loading && !error && items.length === 0 && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, color: 'text.secondary' }}>
          <CheckCircleOutlineRoundedIcon sx={{ color: 'success.main' }} />
          <Typography>You're all caught up.</Typography>
        </Box>
      )}

      {!loading &&
        items.map((item) => (
          <ButtonBase
            key={item.id}
            onClick={item.onClick}
            sx={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              p: 1.5,
              borderRadius: '10px',
              textAlign: 'left',
              '&:hover': { bgcolor: 'action.hover' },
            }}
          >
            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: item.color, flexShrink: 0 }} />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontWeight: 700, fontSize: 14, lineHeight: 1.4 }}>{item.title}</Typography>
              <Typography sx={{ color: 'text.secondary', fontSize: 13 }}>{item.detail}</Typography>
            </Box>
            <ChevronRightRoundedIcon sx={{ color: 'text.disabled' }} />
          </ButtonBase>
        ))}
    </Box>
  </DashCard>
);
