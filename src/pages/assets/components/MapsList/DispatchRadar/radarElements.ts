/**
 * The little pieces drawn on the radar map. Plain DOM elements because Google's
 * advanced markers take elements, and text always goes in through textContent.
 */

export const RADAR_INK = '#0C0E0B';
export const RADAR_LIME = '#A3E635';
export const RING_STROKE = '#65A30D';
export const RING_FILL = '#84CC16';
export const WORKER_COLORS = ['#0EA5E9', '#F59E0B', '#84CC16', '#A855F7', '#EC4899', '#14B8A6'];

const make = (css: string, text?: string): HTMLDivElement => {
  const d = document.createElement('div');
  d.style.cssText = css;
  if (text !== undefined) d.textContent = text;
  return d;
};

const FONT = "font-family:'Bricolage Grotesque',Inter,system-ui,sans-serif;";

/** The job being dispatched: dark disc with its number in lime. */
export const buildJobElement = (jobId: number): HTMLElement => {
  const size = 48;
  const wrap = make(`width:${size}px;height:${size}px;transform:translateY(${size / 2}px);position:relative;`);
  wrap.appendChild(
    make(`position:absolute;inset:-8px;border-radius:50%;background:${RADAR_INK};opacity:0.14;`)
  );
  wrap.appendChild(
    make(
      `position:absolute;inset:0;border-radius:50%;background:${RADAR_INK};border:4px solid #fff;box-sizing:border-box;` +
        `display:flex;align-items:center;justify-content:center;color:${RADAR_LIME};font-weight:800;font-size:16px;${FONT}` +
        'box-shadow:0 4px 14px rgba(0,0,0,0.35);',
      String(jobId)
    )
  );
  return wrap;
};

/** Another waiting job: a dashed white disc you can click to switch to. */
export const buildWaitingJobElement = (jobId: number): HTMLElement => {
  const size = 32;
  const el = make(
    `width:${size}px;height:${size}px;transform:translateY(${size / 2}px);border-radius:50%;background:#fff;` +
      `border:2px dashed ${RADAR_INK};box-sizing:border-box;display:flex;align-items:center;justify-content:center;` +
      `color:${RADAR_INK};font-weight:700;font-size:12px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,0.25);`,
    String(jobId)
  );
  return el;
};

export interface WorkerElementOptions {
  initial: string;
  color: string;
  /** First name and drive time, shown under the avatar. */
  label: string;
  highlight: boolean;
}

export const buildWorkerElement = ({ initial, color, label, highlight }: WorkerElementOptions): HTMLElement => {
  const size = highlight ? 44 : 38;
  const col = make('display:flex;flex-direction:column;align-items:center;gap:4px;');
  col.style.transform = `translateY(${size / 2}px)`;
  const avatar = make(
    `width:${size}px;height:${size}px;border-radius:50%;background:${color};border:3.5px solid #fff;box-sizing:border-box;` +
      `display:flex;align-items:center;justify-content:center;color:${RADAR_INK};font-weight:800;font-size:${highlight ? 17 : 15}px;${FONT}` +
      `box-shadow:${highlight ? `0 0 0 4px ${color}, ` : ''}0 3px 10px rgba(0,0,0,0.3);`,
    initial
  );
  col.appendChild(avatar);
  col.appendChild(
    make(
      'padding:3px 9px;border-radius:10px;background:#fff;color:#0C0E0B;font-size:12px;font-weight:700;white-space:nowrap;' +
        'font-family:Inter,system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,0.22);',
      label
    )
  );
  return col;
};

/** "10 min" on the edge of a ring. */
export const buildRingLabel = (text: string): HTMLElement =>
  make(
    `transform:translateY(50%);padding:2px 9px;border-radius:999px;background:#fff;border:1px solid ${RING_STROKE}80;` +
      'color:#3F6212;font-size:11px;font-weight:700;white-space:nowrap;font-family:Inter,system-ui,sans-serif;',
    text
  );
