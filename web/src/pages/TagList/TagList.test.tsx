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
    expect(screen.getByRole('button', { name: `Rename ${name}` })).toBeVisible();
  }

  for (const name of funkoOnlyTags) {
    expect(screen.queryByRole('button', { name: `Rename ${name}` })).not.toBeInTheDocument();
  }
});

it('lists the new tag in the open section when it is added outside Funko', async () => {
  // The list, then its New form over it (the last entry opens): the form goes back to the list once saved.
  renderRoutes(liveSectionRoutes, {
    initialEntries: [STATUES_TAG_PATHS.BASE, `${STATUES_TAG_PATHS.BASE}/${STATUES_TAG_PATHS.ADD}`],
  });

  const dialog = await screen.findByRole('dialog', { name: 'New tag' });

  await userEvent.type(within(dialog).getByLabelText('Name'), NEW_TAG_NAME);
  await userEvent.click(within(dialog).getByRole('button', { name: 'Add tag' }));

  expect(await screen.findByRole('button', { name: `Rename ${NEW_TAG_NAME}` })).toBeVisible();
});
