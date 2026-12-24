import React from 'react';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import EventRoundedIcon from '@mui/icons-material/EventOutlined';
import FormatListBulletedRoundedIcon from '@mui/icons-material/FormatListBulletedRounded';
import NumbersRoundedIcon from '@mui/icons-material/NumbersRounded';
import PhoneRoundedIcon from '@mui/icons-material/PhoneOutlined';
import PlaceRoundedIcon from '@mui/icons-material/PlaceOutlined';
import TitleRoundedIcon from '@mui/icons-material/TitleRounded';
import type { Kind } from './boxes';

const ICONS: Record<Kind, typeof CheckRoundedIcon> = {
  words: TitleRoundedIcon,
  phone: PhoneRoundedIcon,
  number: NumbersRoundedIcon,
  date: EventRoundedIcon,
  yesno: CheckRoundedIcon,
  list: FormatListBulletedRoundedIcon,
  address: PlaceRoundedIcon,
};

export const KindIcon: React.FC<{ kind: Kind }> = ({ kind }) => {
  const Icon = ICONS[kind];
  return <Icon />;
};
