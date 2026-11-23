import { Package } from 'lucide-react';
import { FUNKO_SECTION_PATHS } from '@application/routes/routesUtils';
import LinkButton from '@components/LinkButton';

// The thing done most: add a funko.
function QuickActions() {
  return (
    <section aria-label="Quick actions" className="flex flex-wrap gap-2">
      <LinkButton to={FUNKO_SECTION_PATHS.ADD}>
        <Package data-icon="inline-start" aria-hidden="true" />
        Add funko
      </LinkButton>
    </section>
  );
}

export default QuickActions;
