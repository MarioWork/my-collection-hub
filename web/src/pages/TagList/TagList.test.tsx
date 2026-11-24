import { renderRoutes, screen, userEvent, within } from '@test-utils';
import { liveSectionRoutes } from '@application/routes/featureRoutes/sectionRoutes';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import { SectionUtil } from '@app-types/utility';
import { mockStore } from '@mocks/mockStore';

const LEGO_TAGS_PATH = sectionRoutesPaths(SectionUtil.LEGO).tags.BASE;
const STATUES_TAG_PATHS = sectionRoutesPaths(SectionUtil.STATUES).tags;

const NEW_TAG_NAME = 'Glass cabinet';

function tagNamesOf(section: SectionUtil): string[] {
  return mockStore.tags.filter((tag) => tag.section === section).map((tag) => tag.name);
}

it('lists only the open section’s own tags outside Funko', async () => {
  const legoTags = tagNamesOf(SectionUtil.LEGO);
  const funkoOnlyTags = tagNamesOf(SectionUtil.FUNKO).filter((name) => !legoTags.includes(name));

  renderRoutes(liveSectionRoutes, { initialEntries: [LEGO_TAGS_PATH] });

  expect(await screen.findByRole('heading', { level: 1, name: 'Tags' })).toBeVisible();
  expect(legoTags.length).toBeGreaterThan(0);

  for (const name of legoTags) {
    expect(screen.getByText(name)).toBeVisible();
  }

  for (const name of funkoOnlyTags) {
    expect(screen.queryByText(name)).not.toBeInTheDocument();
  }
});

it('adds a tag to the open section, not to Funko', async () => {
  // The list, then its New form over it (the last entry opens): the form goes back to the list once saved.
  renderRoutes(liveSectionRoutes, {
    initialEntries: [STATUES_TAG_PATHS.BASE, `${STATUES_TAG_PATHS.BASE}/${STATUES_TAG_PATHS.ADD}`],
  });

  const dialog = await screen.findByRole('dialog', { name: 'New tag' });

  await userEvent.type(within(dialog).getByLabelText('Name'), NEW_TAG_NAME);
  await userEvent.click(within(dialog).getByRole('button', { name: 'Add tag' }));

  expect(await screen.findByText(NEW_TAG_NAME)).toBeVisible();
  expect(tagNamesOf(SectionUtil.STATUES)).toContain(NEW_TAG_NAME);
  expect(tagNamesOf(SectionUtil.FUNKO)).not.toContain(NEW_TAG_NAME);
});
