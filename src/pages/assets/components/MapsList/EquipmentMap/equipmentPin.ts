import type { EquipmentPlaceType } from '../../../../../utils/equipmentMap';
import { floowColors } from '../../../../../theme/colors';
import { BODY, FONT, make } from '../JobsMap/jobsMapElements';

export const PLACE_COLORS: Record<EquipmentPlaceType, string> = {
  WAREHOUSE: '#0F766E',
  JOB_SITE: '#1D6FD6',
  WORKER_LOCATION: '#B45309',
  CUSTOM: '#7E3AA8',
};

interface EquipmentPinOptions {
  placeType: EquipmentPlaceType;
  count: number;
  label: string;
  selected: boolean;
  dim: boolean;
}

/** A square tag, so equipment is never mistaken for the round job pins. Text only goes in through textContent. */
export const buildEquipmentPin = ({ placeType, count, label, selected, dim }: EquipmentPinOptions): HTMLElement => {
  const { ink, lime } = floowColors.brand;
  const color = PLACE_COLORS[placeType];
  const wrap = make(
    `display:flex;flex-direction:column;align-items:center;cursor:pointer;opacity:${dim ? 0.5 : 1};transition:opacity .15s;`
  );
  const tag = make(
    'display:flex;align-items:center;gap:8px;padding:4px 12px 4px 4px;border-radius:11px;white-space:nowrap;' +
      `background:${selected ? ink : floowColors.white};border:2px solid ${selected ? floowColors.white : color};` +
      'box-shadow:0 3px 10px rgba(12,14,11,.28);'
  );
  tag.appendChild(
    make(
      `min-width:26px;height:26px;padding:0 6px;box-sizing:border-box;border-radius:7px;background:${color};color:${floowColors.white};` +
        `display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;${FONT}`,
      String(count)
    )
  );
  tag.appendChild(
    make(
      `max-width:150px;overflow:hidden;text-overflow:ellipsis;font-weight:700;font-size:13px;color:${selected ? lime : ink};${BODY}`,
      label
    )
  );
  wrap.appendChild(tag);
  wrap.appendChild(
    make(
      'width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;margin-top:-1px;' +
        `border-top:9px solid ${selected ? ink : color};`
    )
  );
  return wrap;
};
