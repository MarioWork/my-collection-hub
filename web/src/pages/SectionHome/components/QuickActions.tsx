import type { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import LinkButton from '@components/LinkButton';
import { SECTION_ICONS } from '@utils/navigationUtils';
import { SECTION_ENTRY_NOUNS } from '@utils/sectionUtils';

type Props = {
  section: SectionUtil;
};

// The thing done most: add one of the section's entries.
function QuickActions({ section }: Props) {
  const Icon = SECTION_ICONS[section];

  return (
    <section aria-label="Quick actions" className="flex flex-wrap gap-2">
      <LinkButton to={sectionRoutesPaths(section).ADD}>
        <Icon data-icon="inline-start" aria-hidden="true" />
        Add {SECTION_ENTRY_NOUNS[section]}
      </LinkButton>
    </section>
  );
}

export default QuickActions;
