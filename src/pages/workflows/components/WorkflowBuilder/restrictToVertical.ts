import type { Modifier } from '@dnd-kit/core';

/** Steps only move up and down. */
export const restrictToVertical: Modifier = ({ transform }) => ({ ...transform, x: 0 });
