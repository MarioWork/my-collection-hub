import { yupResolver } from '@hookform/resolvers/yup';
import { useLoaderData } from 'react-router';
import { SectionUtil, type LoaderDataUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import EntryAddForm from '@components/EntryAddForm';
import GameFormFields from '@components/GameFormFields';
import { getInitialGameValues, gameFormSchema, toGamePayload } from '@components/GameFormFields/gameFormUtils';
import PageHeader from '@components/PageHeader';
import { useEntryAdd } from '@hooks/useEntryAdd';
import { useFormCompat } from '@hooks/useFormCompat';
import { SECTION_ICONS } from '@utils/navigationUtils';
import type { loader } from './gameAddLoader';

const FORM_ID = 'add-game';
const FORM_LABEL = 'New game';
const GAME_PATHS = sectionRoutesPaths(SectionUtil.GAMES);

// Add a game: its name (the one required field), genre, platform, format and year, and which collections it goes
// in. Saving opens its page, where images are added.
function GameAdd() {
  const { options, collections } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { collectionIds, setCollectionIds, submitEntry, isSubmitting, failure } = useEntryAdd(collections);
  const { control, handleSubmit } = useFormCompat({
    defaultValues: getInitialGameValues(null),
    resolver: yupResolver(gameFormSchema),
  });

  const onSubmit = handleSubmit((values) => submitEntry(toGamePayload(values)));

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        icon={SECTION_ICONS[SectionUtil.GAMES]}
        title="Add game"
        description="Only the name is needed; the rest can wait."
        backTo={GAME_PATHS.entries.BASE}
        backLabel="Games"
      />
      <EntryAddForm
        formId={FORM_ID}
        label={FORM_LABEL}
        fields={<GameFormFields control={control} idPrefix={FORM_ID} options={options} />}
        collections={collections}
        checkedCollectionIds={collectionIds}
        onCollectionsChange={setCollectionIds}
        failure={failure}
        existingEntryPath={GAME_PATHS.entries.detail}
        isSubmitting={isSubmitting}
        submitLabel="Save game"
        onSubmit={(event) => void onSubmit(event)}
      />
    </div>
  );
}

export default GameAdd;
