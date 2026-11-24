// What a game comes on. Mirrors GAME_FORMATS in api/src/modules/games/games.type.ts.
export const GameFormatUtil = {
  DISC: 'DISC',
  CARTRIDGE: 'CARTRIDGE',
  DIGITAL_CODE: 'DIGITAL_CODE',
} as const;
export type GameFormatUtil = (typeof GameFormatUtil)[keyof typeof GameFormatUtil];

export const GAME_FORMAT_LABELS: Record<GameFormatUtil, string> = {
  DISC: 'Disc',
  CARTRIDGE: 'Cartridge',
  DIGITAL_CODE: 'Digital code',
};
