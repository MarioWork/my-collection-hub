import type { SuggestApiModel } from '@app-types/models';
import EmptyState from '@components/EmptyState';
import { Spinner } from '@components/ui/spinner';
import { useVisibleSections } from '@hooks/useVisibleSections';
import NamedGroup from './components/NamedGroup';
import SectionGroup from './components/SectionGroup';
import { categoryPath, collectionPath, seriesPath, tagPath, type SearchGroup } from './searchResultsUtils';

type Props = {
  query: string;
  suggestions: SuggestApiModel | null;
  isLoading: boolean;
  // The palette closes itself when a result is chosen; the search page has nothing to close.
  onPick?: () => void;
};

const countHits = (suggestions: SuggestApiModel) =>
  suggestions.entries.length +
  suggestions.categories.length +
  suggestions.series.length +
  suggestions.collections.length +
  suggestions.tags.length;

// Hits from /suggest grouped by shown section, in the Settings order (each with "all results" into that section's
// list search), then Categories / Series / Collections / Tags. A group with no hit is left out.
function SearchResults({ query, suggestions, isLoading, onPick }: Props) {
  const visibleSections = useVisibleSections();

  if (!query) {
    return (
      <p className="px-2 py-6 text-center text-sm text-muted-foreground">Type a name, a number, a series, a box…</p>
    );
  }

  if (isLoading && !suggestions) {
    return (
      <p role="status" className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
        <Spinner /> Searching…
      </p>
    );
  }

  if (!suggestions || countHits(suggestions) === 0) {
    return (
      <div role="status">
        <EmptyState
          pose="notFound"
          title="Nothing found"
          description={
            <>
              Nothing matches “{query}”.
              <br />
              Try another word or a number.
            </>
          }
        />
      </div>
    );
  }

  const namedGroups: SearchGroup[] = [
    { heading: 'Categories', entries: suggestions.categories, toPath: categoryPath },
    { heading: 'Series', entries: suggestions.series, toPath: seriesPath },
    { heading: 'Collections', entries: suggestions.collections, toPath: collectionPath },
    { heading: 'Tags', entries: suggestions.tags, toPath: tagPath },
  ];

  return (
    <div className="flex flex-col gap-4" aria-busy={isLoading}>
      {visibleSections.map((section) => (
        <SectionGroup
          key={section}
          section={section}
          query={query}
          entries={suggestions.entries.filter((entry) => entry.section === section)}
          onPick={onPick}
        />
      ))}
      {namedGroups.map((group) => (
        <NamedGroup key={group.heading} group={group} onPick={onPick} />
      ))}
    </div>
  );
}

export default SearchResults;
