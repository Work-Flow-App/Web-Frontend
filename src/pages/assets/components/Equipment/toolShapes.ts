/** Drawings of common tools on a 100 by 100 square: the outline, and the parts cut out of it. */
export const TOOL_SHAPES = {
  drill: {
    outline: 'M10 28h52a7 7 0 0 1 7 7v2h21v8H69v2a7 7 0 0 1-7 7H49l5 24h7v10H29V78l-5-24H10a4 4 0 0 1-4-4V32a4 4 0 0 1 4-4z',
    detail: 'M16 36h26v3H16zM16 43h26v3H16z',
  },
  grinder: {
    outline: 'M8 43h20l-7-22 10-3 8 25h10a23 23 0 1 1 0 14H8a4 4 0 0 1-4-4v-6a4 4 0 0 1 4-4z',
    detail: 'M71 45a5 5 0 1 0 .1 0z',
  },
  saw: {
    outline: 'M6 64h9a31 31 0 0 1 11-24l-6-9c10-14 36-18 48-2l8 14c5 5 8 12 9 21h9v9H6z',
    detail: 'M34 35c7-7 19-9 27-1l-5 6c-5-4-12-3-17 1zM46 52a8 8 0 1 0 .1 0z',
  },
  ladder: {
    outline: 'M28 6h9v12h26V6h9v88h-9V82H37v12h-9z',
    detail: 'M37 26h26v10H37zM37 44h26v10H37zM37 62h26v12H37z',
  },
  stepLadder: {
    outline: 'M44 8h12l26 84h-11l-5-16H34l-5 16H18z',
    detail: 'M47 31h6l3 10H44zM41 49h18l3 9H38zM36 64h28l0 4H35z',
  },
  laser: {
    outline: 'M32 10h36a5 5 0 0 1 5 5v26a5 5 0 0 1-5 5H56l22 46h-9L54 60v32h-8V60L31 92h-9l22-46H32a5 5 0 0 1-5-5V15a5 5 0 0 1 5-5z',
    detail: 'M40 23h20v9H40z',
  },
  dehumidifier: {
    outline: 'M36 6h28v8h9a6 6 0 0 1 6 6v60a6 6 0 0 1-6 6h-1a7 7 0 0 1-13 0H41a7 7 0 0 1-13 0h-1a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6h9z',
    detail: 'M32 26h36v4H32zM32 35h36v4H32zM32 44h36v4H32zM42 60h16v12H42z',
  },
  fan: {
    outline: 'M50 8a36 36 0 0 1 22 64l7 14v6H21v-6l7-14A36 36 0 0 1 50 8z',
    detail: 'M50 18a26 26 0 1 0 .1 0zM50 26c8 0 9 10 1 15 8-5 16 1 12 9-4 7-13 3-13-5 0 9-9 12-13 5s4-14 12-9c-8-5-7-15 1-15z',
  },
  generator: {
    outline: 'M14 18h72a6 6 0 0 1 6 6v56a6 6 0 0 1-6 6h-6v6H66v-6H34v6H20v-6h-6a6 6 0 0 1-6-6V24a6 6 0 0 1 6-6z',
    detail: 'M18 28h40v24H18zM66 28h16v5H66zM66 38h16v5H66zM18 62h64v5H18zM18 72h64v5H18z',
  },
  vacuum: {
    outline: 'M34 40a24 24 0 0 1 24-24h6V8h10v18H58a14 14 0 0 0-9 3 26 26 0 0 1 25 26v21a7 7 0 0 1-4 6 8 8 0 0 1-15 2H37a8 8 0 0 1-15-2 7 7 0 0 1-4-6V55a26 26 0 0 1 16-15z',
    detail: 'M26 56h40v5H26zM40 66h12v8H40z',
  },
  toolbox: {
    outline: 'M36 16h28a6 6 0 0 1 6 6v10h18a5 5 0 0 1 5 5v43a5 5 0 0 1-5 5H12a5 5 0 0 1-5-5V37a5 5 0 0 1 5-5h18V22a6 6 0 0 1 6-6z',
    detail: 'M38 24h24v8H38zM7 54h36v-5h14v5h36v4H57v5H43v-5H7z',
  },
  van: {
    outline: 'M9 70V31a6 6 0 0 1 6-6h44a6 6 0 0 1 4 1.500l17 19.500 10 3a6 6 0 0 1 4 6v15h-7a11 11 0 0 1-21 0H36a11 11 0 0 1-21 0z',
    detail: 'M58 32l12 14H56V32zM25.500 62a6 6 0 1 0 .1 0zM76.500 62a6 6 0 1 0 .1 0z',
  },
} as const;

export type ToolShape = keyof typeof TOOL_SHAPES;

// Longer words first: a step ladder is not a ladder, a circular saw's battery is still a saw
const WORDS: [RegExp, ToolShape][] = [
  [/step ?ladder|podium|hop.?up/, 'stepLadder'],
  [/ladder|scaffold|tower/, 'ladder'],
  [/dehumid|dryer|drier|boiler|heater/, 'dehumidifier'],
  [/laser|level|theodolite|tripod/, 'laser'],
  [/grinder|sander|polisher|cutter/, 'grinder'],
  [/saw|planer|router/, 'saw'],
  [/drill|driver|breaker|nail ?gun|sds/, 'drill'],
  [/vac|hoover|extractor/, 'vacuum'],
  [/\bfan\b|air ?mover|blower/, 'fan'],
  [/generator|compressor|washer|pump|welder/, 'generator'],
  [/\bvan\b|truck|\bcar\b|pickup|trailer|lorry/, 'van'],
];

/** The drawing that fits a tool's name, or a toolbox when nothing does. */
export const shapeOf = (name?: string | null): ToolShape => WORDS.find(([words]) => words.test((name ?? '').toLowerCase()))?.[1] ?? 'toolbox';

export const SHAPE_NAMES: Record<ToolShape, string> = {
  drill: 'Drill',
  saw: 'Saw',
  grinder: 'Grinder',
  laser: 'Laser level',
  ladder: 'Ladder',
  stepLadder: 'Step ladder',
  toolbox: 'Toolbox',
  vacuum: 'Vacuum',
  dehumidifier: 'Dehumidifier',
  fan: 'Fan',
  generator: 'Generator',
  van: 'Van',
};
export const SHAPES = Object.keys(SHAPE_NAMES) as ToolShape[];

/** The icon someone picked, read from the name of the file it's saved as. */
export const iconIn = (fileName?: string | null) => SHAPES.find((shape) => fileName === `tool-picture-${shape}.png`);

const ICON_SIZE = 256;

/** The icon as a picture file, so other apps that show the tool's files can show it as well. */
export const iconFile = async (shape: ToolShape) => {
  const canvas = document.createElement('canvas');
  canvas.width = ICON_SIZE;
  canvas.height = ICON_SIZE;
  const draw = canvas.getContext('2d');
  if (!draw) throw new Error('No drawing surface');
  draw.fillStyle = '#1F242A';
  draw.fillRect(0, 0, ICON_SIZE, ICON_SIZE);
  draw.translate(ICON_SIZE * 0.17, ICON_SIZE * 0.17);
  draw.scale((ICON_SIZE * 0.66) / 100, (ICON_SIZE * 0.66) / 100);
  draw.fillStyle = '#E8ECEF';
  draw.fill(new Path2D(TOOL_SHAPES[shape].outline));
  draw.fillStyle = '#1F242A';
  draw.fill(new Path2D(TOOL_SHAPES[shape].detail));
  const picture = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!picture) throw new Error('No picture');
  return new File([picture], `tool-picture-${shape}.png`, { type: 'image/png' });
};
