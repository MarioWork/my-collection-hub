import SelectFilter, { type FilterOption } from '@components/SelectFilter';
import { EntryPresenceFields, type EntryPresenceUpdates, type EntryPresenceValues } from '@utils/entryListUtils';
import { FALSE_VALUE, TRUE_VALUE } from '@utils/listParamsUtils';

type Props = {
  // Makes the selects' ids unique on the page: "statue-filter" gives "statue-filter-tag".
  idPrefix: string;
  tagOptions: FilterOption[];
  values: EntryPresenceValues;
  onChange: (updates: EntryPresenceUpdates) => void;
};

// The option for the entries none of whose copies carries a tag.
const NO_TAGS = 'none';

const IMAGE_OPTIONS: FilterOption[] = [
  { value: TRUE_VALUE, label: 'Has images' },
  { value: FALSE_VALUE, label: 'No images' },
];

// The filters every section's list shares for what an entry is missing: the tag (Any, No tags, then each tag) and
// the images. The tag id and the `hasTags` flag are two URL params; picking one clears the other so they never
// disagree.
function EntryPresenceFilters({ idPrefix, tagOptions, values, onChange }: Props) {
  const isUntagged = values[EntryPresenceFields.HAS_TAGS] === FALSE_VALUE;
  const tagValue = isUntagged ? NO_TAGS : values[EntryPresenceFields.TAG_ID];

  const changeTag = (picked: string | undefined) => {
    const isNonePicked = picked === NO_TAGS;

    onChange({
      [EntryPresenceFields.TAG_ID]: isNonePicked ? undefined : picked,
      [EntryPresenceFields.HAS_TAGS]: isNonePicked ? FALSE_VALUE : undefined,
    });
  };

  return (
    <>
      <SelectFilter
        id={`${idPrefix}-tag`}
        label="Tag"
        anyLabel="Any tag"
        value={tagValue}
        options={[{ value: NO_TAGS, label: 'No tags' }, ...tagOptions]}
        onChange={changeTag}
      />
      <SelectFilter
        id={`${idPrefix}-has-images`}
        label="Images"
        anyLabel="Any"
        value={values[EntryPresenceFields.HAS_IMAGES]}
        options={IMAGE_OPTIONS}
        onChange={(value) => onChange({ [EntryPresenceFields.HAS_IMAGES]: value })}
      />
    </>
  );
}

export default EntryPresenceFilters;
