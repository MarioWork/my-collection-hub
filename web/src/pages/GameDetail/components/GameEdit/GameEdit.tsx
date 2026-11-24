import { yupResolver } from '@hookform/resolvers/yup';
import { useFetcher, useLoaderData, useNavigate } from 'react-router';
import type { GameApiModel } from '@app-types/models';
import { HttpVerbsUtil, type JSONResponseUtil, type LoaderDataUtil, SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EntryEditPanel from '@components/EntryEditPanel';
import GameFormFields from '@components/GameFormFields';
import { getInitialGameValues, gameFormSchema, toGamePayload } from '@components/GameFormFields/gameFormUtils';
import { useCloseOnSuccess } from '@hooks/useCloseOnSuccess';
import { useFormCompat } from '@hooks/useFormCompat';
import { createFormData, isSamePayload } from '@utils/formDataUtils';
import type { loader } from './gameEditLoader';

const FORM_ID = 'edit-game';
const BACK = -1;
const GAME_PATHS = sectionRoutesPaths(SectionUtil.GAMES);

// Routed under the game's page (`/games/games/:entryId/edit`): its fields, filled in, and its images. Images
// change right away; Save writes the fields and goes back to the game.
function GameEdit() {
  const { game, options } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const fetcher = useFetcher<JSONResponseUtil<GameApiModel>>();
  const navigate = useNavigate();
  const { control, handleSubmit } = useFormCompat({
    defaultValues: getInitialGameValues(game),
    resolver: yupResolver(gameFormSchema),
  });
  const isSubmitting = fetcher.state !== 'idle';
  const failure = fetcher.data?.success === false ? fetcher.data.error : undefined;

  const close = () => void navigate(BACK);

  useCloseOnSuccess(fetcher, close);

  const onSubmit = handleSubmit((values) => {
    const payload = toGamePayload(values);
    const isUnchanged = isSamePayload(toGamePayload(getInitialGameValues(game)), payload);

    if (isUnchanged) {
      close();

      return;
    }

    void fetcher.submit(createFormData({ game: payload }), { method: HttpVerbsUtil.PATCH });
  });

  return (
    <EntryEditPanel
      entry={game}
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
