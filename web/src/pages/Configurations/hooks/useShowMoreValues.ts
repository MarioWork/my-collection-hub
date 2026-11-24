import { useEffect, useState } from 'react';
import type { ManagedValueApiModel } from '@app-types/models';

// How many values a Configurations list shows before "Show all".
export const FOLDED_VALUE_COUNT = 5;

type ShowMoreValues = {
  visibleValues: ManagedValueApiModel[];
  isExpanded: boolean;
  toggle: () => void;
};

// What each list last showed, and which values it keeps in view, for this visit. On a phone the New form is its own
// page, so the list mounts again after an add: these let it still spot the value just added.
const lastSeenByList = new Map<string, ManagedValueApiModel[]>();
const pinnedByList = new Map<string, number[]>();

// A value added or renamed since the list last showed: new to it, or its name changed.
function touchedIdsOf(previous: ManagedValueApiModel[], current: ManagedValueApiModel[]): number[] {
  const previousNames = new Map(previous.map((value) => [value.id, value.name]));

  return current.filter((value) => previousNames.get(value.id) !== value.name).map((value) => value.id);
}

// The values a list keeps in view when it mounts: those it already kept, plus any added or renamed meanwhile.
function pinnedAtMount(listKey: string, values: ManagedValueApiModel[]): number[] {
  const kept = pinnedByList.get(listKey) ?? [];
  const lastSeen = lastSeenByList.get(listKey);

  if (!lastSeen) return kept;

  return [...kept, ...touchedIdsOf(lastSeen, values)];
}

// Shows the first few values of a long list, with a toggle for the rest. A value added or renamed while the list is
// folded stays in view even past the first few, so what was just done never disappears.
export function useShowMoreValues(listKey: string, values: ManagedValueApiModel[]): ShowMoreValues {
  const [isExpanded, setIsExpanded] = useState(false);
  const [previousValues, setPreviousValues] = useState(values);
  const [pinnedIds, setPinnedIds] = useState(() => pinnedAtMount(listKey, values));

  if (values !== previousValues) {
    setPreviousValues(values);
    setPinnedIds([...pinnedIds, ...touchedIdsOf(previousValues, values)]);
  }

  useEffect(() => {
    lastSeenByList.set(listKey, values);
    pinnedByList.set(listKey, pinnedIds);
  }, [listKey, values, pinnedIds]);

  const visibleValues = isExpanded
    ? values
    : values.filter((value, index) => index < FOLDED_VALUE_COUNT || pinnedIds.includes(value.id));

  return { visibleValues, isExpanded, toggle: () => setIsExpanded(!isExpanded) };
}
