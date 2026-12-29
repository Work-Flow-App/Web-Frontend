

// Quiet enough to sit in a list, dark enough for white letters
const COLORS = ['#2F5D73', '#2F6B4F', '#7A5A2E', '#6B4F7C', '#4F5B93', '#8A4B3C'];

/** A person's own colour, the same everywhere on the job page. */
export const faceColor = (id: number) => (id < 0 ? '#4A5560' : COLORS[id % COLORS.length]);
