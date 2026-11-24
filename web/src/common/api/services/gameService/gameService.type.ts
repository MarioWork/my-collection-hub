import { object, type InferType } from 'yup';
import { gameFormatSchema, gameYearSchema } from '@utils/gameUtils';
import { entryNameSchema, newEntryCollectionIdsSchema, optionalIdSchema } from '@utils/entryUtils';

// The game's own fields: what its form sends, and what a patch may change. Only the name is required; the others are
// null when left empty (a patch clears them with null). The category is the game's genre.
export const GameFieldsSchema = object({
  name: entryNameSchema,
  categoryId: optionalIdSchema,
  platformId: optionalIdSchema,
  format: gameFormatSchema,
  year: gameYearSchema,
});

// A new game also names the collections its first copies go in (at least one), saved with it in one go.
export const CreateGameSchema = GameFieldsSchema.shape({
  collectionIds: newEntryCollectionIdsSchema,
});

export const UpdateGameSchema = GameFieldsSchema.partial();

export type GameFields = InferType<typeof GameFieldsSchema>;
export type CreateGame = InferType<typeof CreateGameSchema>;
export type UpdateGame = InferType<typeof UpdateGameSchema>;

export type DeleteGameOptions = {
  // Removes the game from every collection first; without it a game in a collection answers 409.
  force?: boolean;
};
