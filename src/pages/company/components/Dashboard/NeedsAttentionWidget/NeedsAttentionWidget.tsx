import React from 'react';
import { Skeleton } from '@mui/material';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import { DashCard, DashCardHeader } from '../JobsTableWidget/DashCard';
import * as S from './NeedsAttentionWidget.styles';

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
    <S.List>
      {loading &&
        [0, 1, 2].map((i) => (
          <S.Placeholder key={i}>
            <Skeleton width="70%" />
            <Skeleton width="45%" />
          </S.Placeholder>
        ))}

      {!loading && error && items.length === 0 && (
        <S.ErrorText role="alert">Couldn't load this. Refresh the page to try again.</S.ErrorText>
      )}

      {!loading && !error && items.length === 0 && (
        <S.AllClear>
          <CheckCircleOutlineRoundedIcon />
          You're all caught up.
        </S.AllClear>
      )}

      {!loading &&
        items.map((item) => (
          <S.Item key={item.id} onClick={item.onClick}>
            <S.Dot $color={item.color} />
            <S.ItemText>
              <S.ItemTitle>{item.title}</S.ItemTitle>
              <S.ItemDetail>{item.detail}</S.ItemDetail>
            </S.ItemText>
            <ChevronRightRoundedIcon />
          </S.Item>
        ))}
    </S.List>
  </DashCard>
);
