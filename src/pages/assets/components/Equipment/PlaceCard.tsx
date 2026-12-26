import React from 'react';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import type { WorkerResponse } from '../../../../services/api';
import { FormFace } from '../../../forms/components/TrafficLight/FormFace';
import { daysLate, dueText, type Place, type Tool } from './holdings';
import { ToolPicture } from './ToolPicture';
import * as S from './Equipment.styles';

interface PlaceCardProps {
  place: Place;
  worker?: WorkerResponse;
  /** Tools in a list instead of side by side */
  compact: boolean;
  busy: boolean;
  onTool: (tool: Tool) => void;
  onBringBack: (tools: Tool[]) => void;
}

/** One place with the tools that are there. */
export const PlaceCard: React.FC<PlaceCardProps> = ({ place, worker, compact, busy, onTool, onBringBack }) => (
  <S.Place aria-label={place.title}>
    <div className="inside">
      <header>
        {place.workerId === undefined ? (
          <S.Pin $size={compact ? 42 : 50}>
            <PlaceOutlinedIcon />
          </S.Pin>
        ) : (
          <FormFace worker={worker} id={place.workerId} name={worker?.name} size={compact ? 42 : 50} />
        )}
        <div style={{ minWidth: 0 }}>
          <h2>{place.title}</h2>
          <p>{place.about}</p>
        </div>
      </header>
      <ul>
        {place.tools.map((tool) => {
          const { asset, assignment } = tool;
          const late = daysLate(assignment) > 0 || place.finished;
          const about = assignment && <S.Due $late={late}>{place.finished && daysLate(assignment) === 0 ? 'Still there' : dueText(assignment)}</S.Due>;
          const picture = <ToolPicture name={asset.name} attachments={asset.attachments} tone={late ? 'late' : 'light'} size={compact ? 60 : 84} />;
          return (
            <li key={asset.id}>
              {compact ? (
                <S.Row onClick={() => onTool(tool)}>
                  {picture}
                  <span className="words">
                    <b>{asset.name}</b>
                    {about}
                  </span>
                  <ChevronRightRoundedIcon />
                </S.Row>
              ) : (
                <S.Tool onClick={() => onTool(tool)}>
                  {picture}
                  <b>{asset.name}</b>
                  {about}
                </S.Tool>
              )}
            </li>
          );
        })}
      </ul>
    </div>
    {place.finished && (
      <footer>
        <span>
          <i className="dot" />
          Job finished
        </span>
        <S.Action $look="ink" disabled={busy} onClick={() => onBringBack(place.tools)}>
          {place.tools.length === 1 ? 'Bring it back' : `Bring all ${place.tools.length} back`}
        </S.Action>
      </footer>
    )}
  </S.Place>
);
