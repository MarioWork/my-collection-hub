import addGameHandler from './addGame.mock.handler';
import deleteGameHandler from './deleteGame.mock.handler';
import getGameHandler from './getGame.mock.handler';
import listGamesHandler from './listGames.mock.handler';
import updateGameHandler from './updateGame.mock.handler';

export const gameMockHandlers = (baseUrl: string) => [
  ...listGamesHandler(baseUrl),
  ...getGameHandler(baseUrl),
  ...addGameHandler(baseUrl),
  ...updateGameHandler(baseUrl),
  ...deleteGameHandler(baseUrl),
];
