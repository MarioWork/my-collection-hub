import { Package } from 'lucide-react';
import { ADD_ROUTES_PATHS } from '@application/routes/routesUtils';
import LinkButton from '@components/LinkButton';

// The thing done most: add a funko.
function QuickActions() {
  return (
    <section aria-label="Quick actions" className="flex flex-wrap gap-2">
      <LinkButton to={ADD_ROUTES_PATHS.BASE}>
        <Package data-icon="inline-start" aria-hidden="true" />
        Add funko
      </LinkButton>
    </section>
  );
}

export default QuickActions;
