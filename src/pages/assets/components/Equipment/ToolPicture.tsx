import React, { useId, useState } from 'react';
import type { AssetAttachmentDto } from '../../../../services/api';
import { pictureOf } from './holdings';
import { TOOL_SHAPES, iconIn, shapeOf, type ToolShape } from './toolShapes';
import * as S from './Equipment.styles';

export type PictureTone = 'dark' | 'light' | 'late';
const COLORS: Record<PictureTone, [string, string]> = { dark: ['#FFFFFF', '#A9B4BC'], light: ['#4A535D', '#14171C'], late: ['#E2574A', '#A3231A'] };

/** A tool drawn from its icon or else its name, with a little light from above. */
export const ToolDrawing: React.FC<{ name?: string; icon?: ToolShape; tone: PictureTone; size: number }> = ({ name, icon, tone, size }) => {
  // React's ids can hold characters that a url() can't
  const gradient = `tool${useId().replace(/\W/g, '')}`;
  const shape = TOOL_SHAPES[icon ?? shapeOf(name)];
  const [from, to] = COLORS[tone];
  return (
    <S.Drawing width={size} height={size} viewBox="0 0 100 100" aria-hidden="true" $tone={tone}>
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <path d={shape.outline} fill={`url(#${gradient})`} />
      <path className="detail" d={shape.detail} />
    </S.Drawing>
  );
};

interface ToolPictureProps {
  name?: string;
  attachments?: AssetAttachmentDto[];
  tone: PictureTone;
  size: number;
}

/** A tool on its tile: the photo or icon someone chose, or a drawing that fits its name. */
export const ToolPicture: React.FC<ToolPictureProps> = ({ name, attachments, tone, size }) => {
  const photo = pictureOf(attachments);
  const icon = iconIn(photo?.fileName);
  const link = icon ? undefined : photo?.thumbnailUrl || photo?.fileUrl;
  const [broken, setBroken] = useState<string>();
  return (
    <S.Tile $tone={tone} $size={size}>
      {link && link !== broken ? <img src={link} alt="" loading="lazy" onError={() => setBroken(link)} /> : <ToolDrawing name={name} icon={icon} tone={tone} size={Math.round(size * 0.66)} />}
    </S.Tile>
  );
};
