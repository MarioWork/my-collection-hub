import { yupResolver } from '@hookform/resolvers/yup';
import { useLoaderData } from 'react-router';
import type { GameApiModel } from '@app-types/models';
import { type LoaderDataUtil, SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EntryEditPanel from '@components/EntryEditPanel';
import GameFormFields from '@components/GameFormFields';
import { getInitialGameValues, gameFormSchema, toGamePayload } from '@components/GameFormFields/gameFormUtils';
import { useEntryEdit } from '@hooks/useEntryEdit';
import { useFormCompat } from '@hooks/useFormCompat';
import { isSamePayload } from '@utils/formDataUtils';
import type { loader } from './gameEditLoader';

const FORM_ID = 'edit-game';
const GAME_PATHS = sectionRoutesPaths(SectionUtil.GAMES);

// Routed under the game's page (`/games/games/:entryId/edit`): its fields, filled in, and its images. Save
// writes the fields, adds the new images and goes back to the game.
function GameEdit() {
  const { game, options } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { pendingImages, isSubmitting, failure, close, save } = useEntryEdit<GameApiModel>();
  const { control, handleSubmit } = useFormCompat({
    defaultValues: getInitialGameValues(game),
    resolver: yupResolver(gameFormSchema),
  });

  const onSubmit = handleSubmit((values) => {
    const payload = toGamePayload(values);
    const isUnchanged = isSamePayload(toGamePayload(getInitialGameValues(game)), payload);

    void save({ game: payload }, { isUnchanged });
  });

  return (
    <EntryEditPanel
      entry={game}
      pendingImages={pendingImages}
      formId={FORM_ID}
      fields={<GameFormFields control={control} idPrefix={FORM_ID} options={options} />}
      failure={failure}
      existingEntryPath={GAME_PATHS.entries.detail}
      isSubmitting={isSubmitting}
      onSubmit={(event) => void onSubmit(event)}
      onClose={close}
    />
  );
}

export default GameEdit;
