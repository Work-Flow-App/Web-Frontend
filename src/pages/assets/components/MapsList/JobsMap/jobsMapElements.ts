import { STATUS_COLORS } from '../../../../../components/UI/GoogleMap/GoogleMapConst';
import { RADAR_INK, RADAR_LIME } from '../DispatchRadar/radarElements';

export const FONT = "font-family:'Bricolage Grotesque',Inter,system-ui,sans-serif;";
export const BODY = 'font-family:Inter,system-ui,sans-serif;';

export const make = (css: string, text?: string): HTMLDivElement => {
  const d = document.createElement('div');
  d.style.cssText = css;
  if (text !== undefined) d.textContent = text;
  return d;
};

export const colorForStatus = (status: string) => STATUS_COLORS[status] ?? '#9e9e9e';

const SVG_NS = 'http://www.w3.org/2000/svg';

/** The job number inside a ring that fills as steps are finished. */
const buildDial = (size: number, color: string, done: number, total: number, label: string): HTMLElement => {
  const wrap = make(`position:relative;width:${size}px;height:${size}px;flex:none;`);
  const stroke = 4;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
  svg.style.cssText = 'position:absolute;inset:0;transform:rotate(-90deg);';
  const circle = (stroke_: string, dash?: string) => {
    const c = document.createElementNS(SVG_NS, 'circle');
    c.setAttribute('cx', String(size / 2));
    c.setAttribute('cy', String(size / 2));
    c.setAttribute('r', String(radius));
    c.setAttribute('fill', 'none');
    c.setAttribute('stroke', stroke_);
    c.setAttribute('stroke-width', String(stroke));
    if (dash) {
      c.setAttribute('stroke-dasharray', dash);
      c.setAttribute('stroke-linecap', 'round');
    }
    return c;
  };
  const fraction = total > 0 ? Math.min(1, done / total) : 0;
  svg.appendChild(circle('#D6E4F5'));
  // A little sliver even at 0 steps, so the job still reads as "started".
  const filled = Math.max(fraction, 0.06) * circumference;
  svg.appendChild(circle(color, `${filled} ${circumference - filled}`));
  wrap.appendChild(svg);
  wrap.appendChild(
    make(
      `position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:12px;color:${RADAR_INK};${FONT}`,
      label
    )
  );
  return wrap;
};

/** A round photo that falls back to the initial if the picture can't load. */
const buildAvatarContent = (
  circle: HTMLDivElement,
  initial: string,
  photoUrl: string | undefined
) => {
  circle.textContent = initial;
  if (!photoUrl || !/^https?:\/\//i.test(photoUrl)) return;
  const img = document.createElement('img');
  img.alt = '';
  img.referrerPolicy = 'no-referrer';
  img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border-radius:50%;object-fit:cover;';
  img.onerror = () => img.remove();
  img.src = photoUrl;
  circle.style.position = 'relative';
  circle.appendChild(img);
};

export interface JobPinOptions {
  id: number;
  title: string;
  status: string;
  selected: boolean;
  /** Fades the pin while another job is selected. */
  dim: boolean;
  needsWorker: boolean;
  /** Short form (number only) for when the map is zoomed out. */
  compact: boolean;
  workerInitial?: string;
  /** Steps finished and total, for jobs in progress. */
  progress?: { done: number; total: number };
  workerPhotoUrl?: string;
}

/**
 * One pin: a labelled pill with the job number in a status-coloured disc.
 * Text only ever goes in through textContent.
 */
export const buildJobPin = ({ id, title, status, selected, dim, needsWorker, compact, workerInitial, progress, workerPhotoUrl }: JobPinOptions): HTMLElement => {
  const color = colorForStatus(status);
  const done = status === 'COMPLETED';
  const textOnDisc = status === 'PENDING' || status === 'IN_PROGRESS' ? RADAR_INK : '#fff';
  const height = selected ? 42 : compact ? 30 : 34;

  const wrap = make(
    `position:relative;display:flex;flex-direction:column;align-items:center;cursor:pointer;` +
      `opacity:${dim ? 0.5 : 1};transition:opacity .15s;`
  );
  wrap.style.transform = 'translateY(0)';

  const pill = make(
    `position:relative;height:${height}px;padding:0 ${compact ? 3 : 12}px 0 3px;border-radius:${height / 2}px;box-sizing:border-box;` +
      `display:flex;align-items:center;gap:8px;white-space:nowrap;` +
      `background:${selected ? RADAR_INK : '#fff'};` +
      `border:${selected ? '3px solid #fff' : `2.5px ${needsWorker ? 'dashed' : 'solid'} ${color}`};` +
      `box-shadow:0 3px 10px rgba(12,14,11,${selected ? 0.4 : 0.25});`
  );

  const showDial = status === 'IN_PROGRESS' && !selected;
  const disc = showDial
    ? buildDial(height - 6, color, progress?.done ?? 0, progress?.total ?? 0, String(id))
    : make(
    `width:${height - 10}px;height:${height - 10}px;border-radius:50%;background:${color};color:${textOnDisc};flex:none;` +
      `display:flex;align-items:center;justify-content:center;font-weight:800;font-size:${selected ? 15 : 13}px;${FONT}`,
    done ? '✓' : String(id)
  );
  pill.appendChild(disc);

  if (!compact || selected) {
    pill.appendChild(
      make(
        `font-weight:700;font-size:${selected ? 14 : 13}px;color:${selected ? RADAR_LIME : RADAR_INK};${BODY}` +
          'max-width:150px;overflow:hidden;text-overflow:ellipsis;',
        title
      )
    );
  }

  if (workerInitial && !selected) {
    const badge = make(
      `position:absolute;right:-6px;top:-8px;width:20px;height:20px;border-radius:50%;background:#fff;border:2px solid ${color};` +
        `box-sizing:border-box;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:10px;color:${RADAR_INK};${BODY}`
    );
    buildAvatarContent(badge, workerInitial, workerPhotoUrl);
    pill.appendChild(badge);
  }
  wrap.appendChild(pill);

  // The little tail that points at the exact spot.
  wrap.appendChild(
    make(
      `width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;` +
        `border-top:9px solid ${selected ? RADAR_INK : '#fff'};margin-top:-2px;filter:drop-shadow(0 2px 2px rgba(12,14,11,.2));`
    )
  );
  return wrap;
};

/** Someone's avatar, shown when Team is on. */
export const buildTeamPin = (initial: string, color: string, name: string, photoUrl?: string): HTMLElement => {
  const wrap = make('display:flex;flex-direction:column;align-items:center;gap:3px;');
  const avatar = make(
    `width:36px;height:36px;border-radius:50%;background:${color};border:3px solid #fff;box-sizing:border-box;` +
      `display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;color:${RADAR_INK};${FONT}` +
      'box-shadow:0 3px 10px rgba(0,0,0,.3);'
  );
  buildAvatarContent(avatar, initial, photoUrl);
  wrap.appendChild(avatar);
  wrap.appendChild(
    make(
      `padding:2px 8px;border-radius:9px;background:#fff;font-size:11px;font-weight:700;color:${RADAR_INK};${BODY}box-shadow:0 2px 6px rgba(0,0,0,.2);`,
      name
    )
  );
  return wrap;
};
