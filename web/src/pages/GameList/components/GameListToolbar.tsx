import { useLoaderData } from 'react-router';
import type { LoaderDataUtil } from '@app-types/utility';
import EntryPresenceFilters from '@components/EntryPresenceFilters';
import FilterPanel from '@components/FilterPanel';
import SearchInput from '@components/SearchInput';
import SectionLayoutMenu from '@components/SectionLayoutMenu';
import SelectFilter, { type FilterOption } from '@components/SelectFilter';
import SortSelect from '@components/SortSelect';
import { sortFieldsForQuery } from '@utils/entryListUtils';
import { toFilterOptions } from '@utils/filterOptionUtils';
import { GameApiSearchFields } from '@services/gameService/gameService';
import { GAME_FORMAT_OPTIONS } from '@utils/gameUtils';
import { useGameListParams } from '../hooks/useGameListParams';
import type { loader } from '../gameListLoader';
import { GAME_FILTER_FIELDS, GAME_SORT_FIELDS, type GameFilterField } from '../gameListUtils';

type FilterCopy = { label: string; anyLabel: string };

const FILTER_COPY: Record<GameFilterField, FilterCopy> = {
  [GameApiSearchFields.CATEGORY_ID]: { label: 'Genre', anyLabel: 'Any genre' },
  [GameApiSearchFields.COLLECTION_ID]: { label: 'Collection', anyLabel: 'Any collection' },
  [GameApiSearchFields.FORMAT]: { label: 'Format', anyLabel: 'Any format' },
  [GameApiSearchFields.PLATFORM_ID]: { label: 'Platform', anyLabel: 'Any platform' },
};

// The search box, the sort, the layout menu, and the filters drawer with a dropdown per filter (genre, collection, platform,
// format), then the tag and images filters every section shares.
function GameListToolbar() {
  const { options, sort, gamesResponse } = useLoaderData<LoaderDataUtil<typeof loader>>();
  const { query, filterValues, presenceValues, activeFilterCount, setQuery, setFilter, setPresence, setSort } =
    useGameListParams();
  const optionsByField: Record<GameFilterField, FilterOption[]> = {
    [GameApiSearchFields.CATEGORY_ID]: toFilterOptions(options.categories),
    [GameApiSearchFields.COLLECTION_ID]: toFilterOptions(options.collections),
    [GameApiSearchFields.FORMAT]: toFilterOptions(GAME_FORMAT_OPTIONS),
    [GameApiSearchFields.PLATFORM_ID]: toFilterOptions(options.platforms),
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <SearchInput
        label="Search games"
        placeholder="Name, platform, genre…"
        value={query}
        onChange={setQuery}
        className="min-w-56 flex-1"
      />
      <SortSelect
        fields={sortFieldsForQuery(GAME_SORT_FIELDS, query)}
        field={sort.field}
        direction={sort.direction}
        onChange={setSort}
      />
      <FilterPanel activeCount={activeFilterCount} resultCount={gamesResponse.totalResultNumber}>
        {GAME_FILTER_FIELDS.map((field) => (
          <SelectFilter
            key={field}
            id={`game-filter-${field}`}
            label={FILTER_COPY[field].label}
            anyLabel={FILTER_COPY[field].anyLabel}
            value={filterValues[field]}
            options={optionsByField[field]}
            onChange={(value) => setFilter(field, value)}
          />
        ))}
        <EntryPresenceFilters
          idPrefix="game-filter"
          tagOptions={toFilterOptions(options.tags)}
          values={presenceValues}
          onChange={setPresence}
        />
      </FilterPanel>
      <SectionLayoutMenu />
    </div>
  );
}

export default GameListToolbar;
