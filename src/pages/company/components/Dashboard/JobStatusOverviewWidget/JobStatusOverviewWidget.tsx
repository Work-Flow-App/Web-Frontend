import React from 'react';
import { Skeleton } from '@mui/material';
import type { JobStatusData } from '../types';
import * as S from './JobStatusOverviewWidget.styles';

const SIZE = 160;
const RADIUS = 62.5;
const AROUND = 2 * Math.PI * RADIUS;
const GAP = 3;

const Donut: React.FC<{ data: JobStatusData[] }> = ({ data }) => {
  const parts = data.filter(({ value }) => value > 0);
  const total = parts.reduce((sum, { value }) => sum + value, 0);
  let before = 0;
  return (
    <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={parts.map(({ name, value }) => `${name} ${value}`).join(', ')}>
      {parts.map(({ name, value, color }) => {
        const length = (value / total) * AROUND;
        const start = before;
        before += length;
        return (
          <circle
            key={name}
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke={color}
            strokeWidth={25}
            strokeDasharray={`${Math.max(length - (parts.length > 1 ? GAP : 0), 1)} ${AROUND}`}
            strokeDashoffset={-start}
            transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
          >
            <title>{`${name}: ${value} jobs`}</title>
          </circle>
        );
      })}
    </svg>
  );
};

interface JobStatusOverviewWidgetProps {
  data: JobStatusData[];
  loading?: boolean;
}

export const JobStatusOverviewWidget: React.FC<JobStatusOverviewWidgetProps> = ({
  data,
  loading = false,
}) => {
  return (
    <S.Container>
      <S.Header>
        <S.TitleText variant="h6">Job Status Overview</S.TitleText>
      </S.Header>
      <S.ContentWrapper>
        {loading ? (
          <>
            <S.ChartContainer>
              <Skeleton variant="circular" width={140} height={140} animation="wave" />
            </S.ChartContainer>
            <S.LegendContainer>
              {Array.from({ length: 4 }).map((_, index) => (
                <S.LegendItem key={`skeleton-${index}`}>
                  <S.LegendLabel>
                    <Skeleton variant="circular" width={10} height={10} animation="wave" />
                    <Skeleton variant="text" width={60} height={16} animation="wave" />
                  </S.LegendLabel>
                  <Skeleton variant="text" width={40} height={16} animation="wave" />
                </S.LegendItem>
              ))}
            </S.LegendContainer>
          </>
        ) : (
          <>
            <S.ChartContainer>
              <Donut data={data} />
            </S.ChartContainer>
            <S.LegendContainer>
              {data.map((item, index) => (
                <S.LegendItem key={index}>
                  <S.LegendLabel>
                    <S.ColorDot color={item.color} />
                    <S.StatusName variant="body2">{item.name}</S.StatusName>
                  </S.LegendLabel>
                  <S.LegendLabel>
                    <S.StatusValueText variant="body2">{item.value}</S.StatusValueText>
                    <S.StatusPercentage variant="caption">
                      ({item.percentage}%)
                    </S.StatusPercentage>
                  </S.LegendLabel>
                </S.LegendItem>
              ))}
            </S.LegendContainer>
          </>
        )}
      </S.ContentWrapper>
    </S.Container>
  );
};
