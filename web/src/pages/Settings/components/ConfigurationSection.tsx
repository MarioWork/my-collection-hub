import LinkButton from '@components/LinkButton';
import { useIsDesktop } from '@hooks/useIsDesktop';
import { useSectionNavigation } from '@hooks/useSectionNavigation';
import SettingsSection from './SettingsSection';

// Each shown section's manage pages (its tags and Configurations). On desktop they sit in the sidebar, so this card
// only shows on phones.
function ConfigurationSection() {
  const isDesktop = useIsDesktop();
  const sectionNavigation = useSectionNavigation();

  if (isDesktop) return null;

  return (
    <SettingsSection title="Configuration" description="The lines on the boxes and the labels on your items.">
      <div className="flex flex-wrap gap-2">
        {sectionNavigation.flatMap(({ label: sectionLabel, managePages }) =>
          managePages.map(({ label, to, icon: Icon }) => (
            <LinkButton key={to} to={to} variant="outline">
              <Icon data-icon="inline-start" aria-hidden="true" />
              {sectionLabel} {label.toLowerCase()}
            </LinkButton>
          )),
        )}
      </div>
    </SettingsSection>
  );
}

export default ConfigurationSection;
