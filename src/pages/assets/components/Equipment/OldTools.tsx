import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import ArrowBackIosNewRoundedIcon from '@mui/icons-material/ArrowBackIosNewRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import dayjs from 'dayjs';
import { queries } from '../../../../services/queries';
import { Page } from '../../../forms/components/TrafficLight/TrafficLight.styles';
import { ToolPicture } from './ToolPicture';
import * as S from './Equipment.styles';

/** Tools the company doesn't use any more. */
export const OldTools: React.FC = () => {
  const navigate = useNavigate();
  const old = useQuery(queries.archivedAssets());
  return (
    <Page>
      <S.TextButton onClick={() => navigate('/company/assets')} sx={{ textDecoration: 'none', gap: 1, px: 0.5 }}>
        <ArrowBackIosNewRoundedIcon sx={{ fontSize: 17 }} />
        Equipment
      </S.TextButton>
      <S.Bar>
        <div className="title">
          <h1>Old equipment</h1>
        </div>
      </S.Bar>
      {old.isPending ? (
        <S.Quiet className="busy" aria-busy="true" aria-label="Loading old equipment" />
      ) : !old.data ? (
        <S.Quiet>
          <b>Couldn’t load your old equipment.</b>
          <S.Action onClick={() => void old.refetch()}>Try again</S.Action>
        </S.Quiet>
      ) : old.data.length === 0 ? (
        <S.Quiet>
          <b>Nothing here.</b>
          Tools you remove from your equipment are kept here, with everyone who had them.
        </S.Quiet>
      ) : (
        <S.Card>
          {old.data.map((asset) => (
            <S.Row key={asset.id} onClick={() => navigate(`/company/assets/${asset.id}/history`)}>
              <ToolPicture name={asset.name} attachments={asset.attachments} tone="light" size={60} />
              <span className="words">
                <b>{asset.name}</b>
                <S.Due>{asset.updatedAt ? `Removed ${dayjs(asset.updatedAt).format('D MMMM YYYY')}` : 'Removed'}</S.Due>
              </span>
              <ChevronRightRoundedIcon />
            </S.Row>
          ))}
        </S.Card>
      )}
    </Page>
  );
};
