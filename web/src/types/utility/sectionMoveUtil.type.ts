// Which way a section moves in the Settings order: one place up or one place down.
export const SectionMoveUtil = {
  UP: -1,
  DOWN: 1,
} as const;

export type SectionMoveUtil = (typeof SectionMoveUtil)[keyof typeof SectionMoveUtil];
