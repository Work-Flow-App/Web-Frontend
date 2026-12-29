import BadgeRoundedIcon from '@mui/icons-material/BadgeRounded';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import EngineeringRoundedIcon from '@mui/icons-material/EngineeringRounded';
import HealthAndSafetyRoundedIcon from '@mui/icons-material/HealthAndSafetyRounded';
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded';
import { CertificateType } from '../../../../services/api';

/** The kinds the server knows, with a short name for a button and a full one for the card */
export const KINDS = [
  { type: CertificateType.License, name: 'Licence', full: 'Licence', Icon: BadgeRoundedIcon },
  { type: CertificateType.Safety, name: 'Safety', full: 'Safety', Icon: HealthAndSafetyRoundedIcon },
  { type: CertificateType.TradeQualification, name: 'Trade', full: 'Trade qualification', Icon: EngineeringRoundedIcon },
  { type: CertificateType.Insurance, name: 'Insurance', full: 'Insurance', Icon: ShieldRoundedIcon },
  { type: CertificateType.Other, name: 'Other', full: 'Other', Icon: DescriptionRoundedIcon },
];
export const kindOf = (type: CertificateType) => KINDS.find((one) => one.type === type) ?? KINDS[KINDS.length - 1];
