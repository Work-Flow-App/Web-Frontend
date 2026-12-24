
/**
 * Converts pixel to rem
 *
 * @param { number } px
 * @returns { string } `1rem`
 * @example rem(16);
 */
export const rem = (px: number): string => `${px / 16}rem`;

/**
 * Converts pixel to em
 *
 * @param { number } px
 * @returns { string } `1em`
 * @example em(16);
 */
export const em = (px: number): string => `${px / 16}em`;

/**
 * The Bold Values
 * @returns the bold value
 * @example Bold.400, Bold.600
 */
export const Bold = {
  _200: 200,
  _300: 300,
  _400: 400,
  _500: 500,
  _600: 600,
  _700: 700,
  _800: 800,
  _900: 900,
  _1000: 1000,
};

/**
 * The Border Values
 * @returns the bold value
 * @example Bold.400, Bold.600
 */
export const border = (width: number, style: string, color: string) => {
  return `${rem(width)} ${style} ${color}`;
};
