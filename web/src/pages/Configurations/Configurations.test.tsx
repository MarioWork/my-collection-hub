import { http, HttpResponse } from 'msw/http';
import type { createMemoryRouter } from 'react-router';
import { act, screen, userEvent, waitFor, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { FUNKO_SECTION_PATHS as FUNKO_PATHS, sectionRoutesPaths } from '@application/routes/routesUtils';
import { DUPLICATE_CONFLICT_MESSAGE } from '@mocks/mockResponses';
import { mockStore } from '@mocks/mockStore';
import { SECTION_QUERY_PARAM } from '@mocks/mockStoreUtils';
import { server, TEST_BASE_API_URL } from '@mocks/server';
import { renderSectionPage, rowNamed } from '@test-utils/sectionPage';

// What the handler sees of a request, and the part of a create body the test reads.
type HandlerArgs = { request: Request };
type Router = ReturnType<typeof createMemoryRouter>;
type SectionBody = { section?: unknown };

const STATUES_PATHS = sectionRoutesPaths(SectionUtil.STATUES);

afterEach(() => {
  server.events.removeAllListeners();
});

const renderConfigurations = (section: SectionUtil = SectionUtil.FUNKO) =>
  renderSectionPage(sectionRoutesPaths(section).configurations.BASE);

// Records the section the page names in its create request to `path` (`/series`, `/makers`...); read it once the
// value shows.
function recordCreatedSection(path: string): () => unknown {
  let sentSection: unknown;

  server.events.on('request:start', async ({ request }) => {
    const isCreate = request.method === 'POST' && request.url.endsWith(path);

    if (isCreate) sentSection = ((await request.clone().json()) as SectionBody).section;
  });

  return () => sentSection;
}

// A list's region, unfolded to every value: the page shows only the first few of a long list.
async function openList(name: string): Promise<HTMLElement> {
  const list = await screen.findByRole('region', { name });
  const showAll = within(list).queryByRole('button', { name: /^Show all/ });

  if (showAll) await userEvent.click(showAll);

  return list;
}

// Adds a value through a list's New form, and waits for the form to close.
async function addValue(list: HTMLElement, noun: string, name: string) {
  await userEvent.click(within(list).getByRole('link', { name: `New ${noun}` }));

  const addForm = await screen.findByRole('dialog', { name: `New ${noun}` });

  await userEvent.type(within(addForm).getByRole('textbox', { name: 'Name' }), name);
  await userEvent.click(within(addForm).getByRole('button', { name: `Add ${noun}` }));
  await within(list).findByText(name);
  await waitFor(() => expect(screen.queryByRole('dialog', { name: `New ${noun}` })).not.toBeInTheDocument());
}

// Renames a value inline and checks the list holds the new name instead of the old one.
async function renameValue(list: HTMLElement, name: string, newName: string) {
  await userEvent.click(await within(list).findByRole('button', { name: `Rename ${name}` }));

  const nameField = within(list).getByRole('textbox', { name: 'Name' });

  expect(nameField).toHaveValue(name);

  await userEvent.clear(nameField);
  await userEvent.type(nameField, newName);
  await userEvent.click(within(list).getByRole('button', { name: 'Save' }));

  expect(await within(list).findByText(newName)).toBeVisible();
  expect(within(list).queryByText(name)).not.toBeInTheDocument();
  expect(within(list).queryByRole('button', { name: 'Save' })).not.toBeInTheDocument();
}

// Deletes a value through its confirm dialog.
async function deleteValue(list: HTMLElement, name: string) {
  await userEvent.click(within(list).getByRole('button', { name: `Delete ${name}` }));
  await userEvent.click(
    within(await screen.findByRole('alertdialog', { name: `Delete ${name}?` })).getByRole('button', { name: 'Delete' }),
  );
}

it('holds the Funko categories and series, each in its own titled list', async () => {
  renderConfigurations();

  expect(await screen.findByRole('heading', { level: 1, name: 'Configurations' })).toBeVisible();

  const categories = await openList('Categories');
  const series = await openList('Series');

  expect(within(categories).getByText('Pop! Marvel')).toBeVisible();
  expect(within(series).getByText('Stranger Things')).toBeVisible();
});

it('asks the API for the Funko section’s lists by name', async () => {
  const requestedSections: (string | null)[] = [];
  const recordSection = ({ request }: HandlerArgs) => {
    requestedSections.push(new URL(request.url).searchParams.get(SECTION_QUERY_PARAM));

    return HttpResponse.json({ data: [], currentPage: 1, totalResultNumber: 0 });
  };
  server.use(http.get(`${TEST_BASE_API_URL}/categories`, recordSection));
  server.use(http.get(`${TEST_BASE_API_URL}/series`, recordSection));
  renderConfigurations();

  expect(await screen.findByText('No categories yet')).toBeVisible();
  expect(requestedSections).toEqual([SectionUtil.FUNKO, SectionUtil.FUNKO]);
});

it('adds a series through the New series form, in the Funko section', async () => {
  const sentSection = recordCreatedSection('/series');
  renderConfigurations();

  await addValue(await openList('Series'), 'series', 'Andor');

  expect(sentSection()).toBe(SectionUtil.FUNKO);
});

it('lists the seeded categories and disables delete, with the reason, for the ones in use', async () => {
  renderConfigurations();

  expect(await screen.findByText('Pop! Marvel')).toBeVisible();
  const deleteInUse = screen.getByRole('button', { name: /Delete Pop! Marvel/ });

  // Kept focusable so its tooltip can say why: disabled for assistive tech, with the reason as its description.
  expect(deleteInUse).toHaveAttribute('aria-disabled', 'true');
  expect(deleteInUse).toHaveAccessibleDescription(/in use, so it cannot be deleted/);
});

it('adds a category through the New category form and shows it in the list', async () => {
  renderConfigurations();

  await addValue(await openList('Categories'), 'category', 'Pop! Rocks');

  expect(screen.getByRole('button', { name: 'Delete Pop! Rocks' })).toBeEnabled();
});

it('says so, and keeps the form open, when the new name is already in the list', async () => {
  renderConfigurations();

  const categories = await openList('Categories');

  await userEvent.click(within(categories).getByRole('link', { name: 'New category' }));

  const addForm = await screen.findByRole('dialog', { name: 'New category' });

  await userEvent.type(within(addForm).getByRole('textbox', { name: 'Name' }), 'Pop! Marvel');
  await userEvent.click(within(addForm).getByRole('button', { name: 'Add category' }));

  expect(await within(addForm).findByText(DUPLICATE_CONFLICT_MESSAGE)).toBeVisible();
  expect(within(categories).getAllByText('Pop! Marvel')).toHaveLength(1);
});

it('renames a category inline', async () => {
  renderConfigurations();

  await renameValue(await openList('Categories'), 'Pop! Star Wars', 'Pop! Galaxy');
});

it('exports a category in use as a spreadsheet, CSV or JSON from its Export menu', async () => {
  renderConfigurations();

  await userEvent.click(await screen.findByRole('button', { name: 'Export Pop! Marvel' }));

  const spreadsheet = await screen.findByRole('menuitem', { name: /Spreadsheet/ });

  expect(spreadsheet).toHaveAttribute(
    'href',
    expect.stringMatching(/\/export\/entries\.xlsx\?section=FUNKO&categoryId=\d+$/),
  );
  expect(spreadsheet).toHaveAttribute('download');
  expect(screen.getByRole('menuitem', { name: /CSV/ })).toHaveAttribute('href', expect.stringContaining('entries.csv'));
  expect(screen.getByRole('menuitem', { name: /JSON/ })).toHaveAttribute(
    'href',
    expect.stringContaining('entries.json'),
  );
});

it('disables Export, with the reason, when the category has no funkos', async () => {
  renderConfigurations();

  await addValue(await openList('Categories'), 'category', 'Pop! Empty');

  const emptyExport = screen.getByRole('button', { name: 'Export Pop! Empty' });

  expect(emptyExport).toHaveAttribute('aria-disabled', 'true');
  expect(emptyExport).toHaveAccessibleDescription('No funko is in Pop! Empty yet.');
});

it('exports every category from the header, with their entries once the switch is on', async () => {
  renderConfigurations();

  await userEvent.click(await screen.findByRole('button', { name: 'Export all categories' }));

  expect(await screen.findByRole('menuitem', { name: /Spreadsheet/ })).toHaveAttribute(
    'href',
    expect.stringMatching(/\/export\/categories\.xlsx\?section=FUNKO&includeEntries=false$/),
  );

  await userEvent.click(screen.getByRole('menuitemcheckbox', { name: /Include their entries/ }));

  expect(screen.getByRole('menuitemcheckbox', { name: /Include their entries/ })).toBeChecked();
  expect(screen.getByRole('menuitem', { name: /JSON/ })).toHaveAttribute(
    'href',
    expect.stringMatching(/\/export\/categories\.json\?section=FUNKO&includeEntries=true$/),
  );
});

describe('a long list', () => {
  it('shows the first five makers, all of them on Show all, and five again on Show less', async () => {
    renderConfigurations(SectionUtil.STATUES);

    const makers = await screen.findByRole('region', { name: 'Makers' });
    const total = mockStore.makers.length;
    const showAll = within(makers).getByRole('button', { name: `Show all ${total} makers`, expanded: false });

    expect(within(makers).getAllByRole('listitem')).toHaveLength(5);

    await userEvent.click(showAll);

    expect(within(makers).getAllByRole('listitem')).toHaveLength(total);

    await userEvent.click(within(makers).getByRole('button', { name: 'Show less', expanded: true }));

    expect(within(makers).getAllByRole('listitem')).toHaveLength(5);
  });

  it('keeps a maker added past the first five in view while the list is folded', async () => {
    renderConfigurations(SectionUtil.STATUES);

    const makers = await screen.findByRole('region', { name: 'Makers' });

    await addValue(makers, 'maker', 'Zeta Studios');

    expect(within(makers).getByText('Zeta Studios')).toBeVisible();
    expect(within(makers).getAllByRole('listitem')).toHaveLength(6);
  });
});

describe('the Statues section', () => {
  it('holds its categories, makers and scales, each with its export menus', async () => {
    renderConfigurations(SectionUtil.STATUES);

    const makers = await openList('Makers');
    const scales = await openList('Scales');
    const categories = await openList('Categories');

    expect(within(makers).getByText('Sideshow')).toBeVisible();
    expect(within(scales).getByText('1:4')).toBeVisible();
    expect(within(categories).getByText('Marvel')).toBeVisible();
    expect(within(categories).queryByText('Pop! Marvel')).not.toBeInTheDocument();
    expect(within(makers).getByRole('button', { name: 'Export all makers' })).toBeInTheDocument();
    expect(within(scales).getByRole('button', { name: 'Export all scales' })).toBeInTheDocument();
  });

  it('exports a maker’s statues and every maker of the Statues section from their Export menus', async () => {
    renderConfigurations(SectionUtil.STATUES);
    const makers = await openList('Makers');

    await userEvent.click(within(makers).getByRole('button', { name: 'Export Sideshow' }));

    expect(await screen.findByRole('menuitem', { name: /Spreadsheet/ })).toHaveAttribute(
      'href',
      expect.stringMatching(/\/export\/entries\.xlsx\?section=STATUES&makerId=\d+$/),
    );

    await userEvent.keyboard('{Escape}');
    await userEvent.click(within(makers).getByRole('button', { name: 'Export all makers' }));

    expect(await screen.findByRole('menuitem', { name: /CSV/ })).toHaveAttribute(
      'href',
      expect.stringMatching(/\/export\/makers\.csv\?section=STATUES&includeEntries=false$/),
    );
  });

  it('adds a maker through the New maker form, in the Statues section', async () => {
    const sentSection = recordCreatedSection('/makers');
    renderConfigurations(SectionUtil.STATUES);

    await addValue(await openList('Makers'), 'maker', 'Queen Studios');

    expect(sentSection()).toBe(SectionUtil.STATUES);
  });

  it('says so, and keeps the form open, when the new maker is already in the list', async () => {
    renderConfigurations(SectionUtil.STATUES);

    const makers = await openList('Makers');

    await userEvent.click(within(makers).getByRole('link', { name: 'New maker' }));

    const addForm = await screen.findByRole('dialog', { name: 'New maker' });

    await userEvent.type(within(addForm).getByRole('textbox', { name: 'Name' }), 'Sideshow');
    await userEvent.click(within(addForm).getByRole('button', { name: 'Add maker' }));

    expect(await within(addForm).findByText(DUPLICATE_CONFLICT_MESSAGE)).toBeVisible();
    expect(within(makers).getAllByText('Sideshow')).toHaveLength(1);
  });

  it('renames a scale inline', async () => {
    renderConfigurations(SectionUtil.STATUES);

    await renameValue(await openList('Scales'), '1:10', '1:12');
  });

  it('disables delete for a maker a statue uses, with the reason', async () => {
    renderConfigurations(SectionUtil.STATUES);

    const makers = await openList('Makers');
    const deleteInUse = within(makers).getByRole('button', { name: /Delete Sideshow/ });

    expect(deleteInUse).toHaveAttribute('aria-disabled', 'true');
    expect(deleteInUse).toHaveAccessibleDescription(/in use, so it cannot be deleted/);
  });

  it('shows the API’s refusal in words when a value turned out to be in use', async () => {
    renderConfigurations(SectionUtil.STATUES);

    const makers = await openList('Makers');

    await addValue(makers, 'maker', 'Hot Toys');

    // Another tab gives a statue this maker while the page still shows it unused.
    rowNamed(mockStore.statues, 'Groot').makerId = rowNamed(mockStore.makers, 'Hot Toys').id;

    await deleteValue(makers, 'Hot Toys');

    expect(
      await within(makers).findByText('Statues still use this maker. Move them to another maker first'),
    ).toBeVisible();
  });
});

describe('the Media section', () => {
  it('holds only its categories, with their export menu', async () => {
    renderConfigurations(SectionUtil.MEDIA);

    const categories = await openList('Categories');

    expect(within(categories).getByText('Sci-fi')).toBeVisible();
    expect(screen.queryByRole('region', { name: 'Platforms' })).not.toBeInTheDocument();
    expect(within(categories).getByRole('button', { name: 'Export all categories' })).toBeInTheDocument();
  });
});

describe('the Games section', () => {
  it('holds its genres and platforms, each with its export menu', async () => {
    renderConfigurations(SectionUtil.GAMES);

    const genres = await openList('Genres');
    const platforms = await openList('Platforms');

    expect(within(genres).getByText('RPG')).toBeVisible();
    expect(within(platforms).getByText('Switch')).toBeVisible();
    expect(screen.queryByRole('region', { name: 'Makers' })).not.toBeInTheDocument();
    expect(within(genres).getByRole('button', { name: 'Export all genres' })).toBeInTheDocument();
    expect(within(platforms).getByRole('button', { name: 'Export all platforms' })).toBeInTheDocument();
  });

  it('adds a genre in the Games section', async () => {
    const sentSection = recordCreatedSection('/categories');
    renderConfigurations(SectionUtil.GAMES);

    await addValue(await openList('Genres'), 'genre', 'Rhythm');

    expect(sentSection()).toBe(SectionUtil.GAMES);
  });

  it('adds a platform through the New platform form, in the Games section', async () => {
    const sentSection = recordCreatedSection('/platforms');
    renderConfigurations(SectionUtil.GAMES);

    await addValue(await openList('Platforms'), 'platform', 'Sega Dreamcast');

    expect(sentSection()).toBe(SectionUtil.GAMES);
  });

  it('renames a platform inline', async () => {
    renderConfigurations(SectionUtil.GAMES);

    await renameValue(await openList('Platforms'), 'Switch', 'Nintendo Switch');
  });

  it('disables delete for a platform a game uses, with the reason', async () => {
    renderConfigurations(SectionUtil.GAMES);

    const platforms = await openList('Platforms');
    const deleteInUse = within(platforms).getByRole('button', { name: /Delete Switch/ });

    expect(deleteInUse).toHaveAttribute('aria-disabled', 'true');
    expect(deleteInUse).toHaveAccessibleDescription(/in use, so it cannot be deleted/);
  });

  it('shows the API’s refusal in words when a platform turned out to be in use', async () => {
    renderConfigurations(SectionUtil.GAMES);

    const platforms = await openList('Platforms');

    await addValue(platforms, 'platform', 'Sega Saturn');

    // Another tab gives a game this platform while the page still shows it unused.
    rowNamed(mockStore.games, 'Hades').platformId = rowNamed(mockStore.platforms, 'Sega Saturn').id;

    await deleteValue(platforms, 'Sega Saturn');

    expect(
      await within(platforms).findByText('Games still use this platform. Move them to another platform first'),
    ).toBeVisible();
  });
});

describe('the Lego section', () => {
  it('holds only its categories, called themes, with their export menu', async () => {
    renderConfigurations(SectionUtil.LEGO);

    const themes = await openList('Themes');

    expect(within(themes).getByText('Star Wars')).toBeVisible();
    expect(within(themes).queryByText('Marvel')).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Makers' })).not.toBeInTheDocument();
    expect(within(themes).getByRole('button', { name: 'Export all themes' })).toBeInTheDocument();
  });

  it('adds a theme in the Lego section', async () => {
    const sentSection = recordCreatedSection('/categories');
    renderConfigurations(SectionUtil.LEGO);

    await addValue(await openList('Themes'), 'theme', 'Creator Expert');

    expect(sentSection()).toBe(SectionUtil.LEGO);
  });

  it('renames a theme inline', async () => {
    renderConfigurations(SectionUtil.LEGO);

    await renameValue(await openList('Themes'), 'Icons', 'Icons & Creator Expert');
  });

  it('disables delete for a theme a set uses, with the reason', async () => {
    renderConfigurations(SectionUtil.LEGO);

    const themes = await openList('Themes');
    const deleteInUse = within(themes).getByRole('button', { name: /Delete Star Wars/ });

    expect(deleteInUse).toHaveAttribute('aria-disabled', 'true');
    expect(deleteInUse).toHaveAccessibleDescription(/in use, so it cannot be deleted/);
  });

  it('shows the API’s refusal in words when a theme turned out to be in use', async () => {
    renderConfigurations(SectionUtil.LEGO);

    const themes = await openList('Themes');

    await addValue(themes, 'theme', 'Creator Expert');

    // Another tab gives a set this theme while the page still shows it unused.
    rowNamed(mockStore.legoSets, 'Loose Bricks').categoryId = rowNamed(mockStore.categories, 'Creator Expert').id;

    await deleteValue(themes, 'Creator Expert');

    expect(
      await within(themes).findByText('Sets still use this theme. Move them to another theme first'),
    ).toBeVisible();
  });
});

describe('the Books section', () => {
  it('holds its categories, authors and series, each with its export menu', async () => {
    renderConfigurations(SectionUtil.BOOKS);

    const authors = await openList('Authors');
    const series = await openList('Series');
    const categories = await openList('Categories');

    expect(within(authors).getByText('Terry Pratchett')).toBeVisible();
    expect(within(series).getByText('Discworld')).toBeVisible();
    expect(within(series).queryByText('The Mandalorian')).not.toBeInTheDocument();
    expect(within(categories).getByText('Fantasy')).toBeVisible();
    expect(within(authors).getByRole('button', { name: 'Export all authors' })).toBeInTheDocument();
  });

  it('adds an author through the New author form, in the Books section', async () => {
    const sentSection = recordCreatedSection('/authors');
    renderConfigurations(SectionUtil.BOOKS);

    await addValue(await openList('Authors'), 'author', 'Octavia E. Butler');

    expect(sentSection()).toBe(SectionUtil.BOOKS);
  });

  it('renames an author inline', async () => {
    renderConfigurations(SectionUtil.BOOKS);

    await renameValue(await openList('Authors'), 'Frank Herbert', 'Frank P. Herbert');
  });

  it('disables delete for an author and a series a book uses, with the reason', async () => {
    renderConfigurations(SectionUtil.BOOKS);

    const authors = await openList('Authors');
    const series = await openList('Series');
    const authorInUse = within(authors).getByRole('button', { name: /Delete Terry Pratchett/ });
    const seriesInUse = within(series).getByRole('button', { name: /Delete Discworld/ });

    expect(authorInUse).toHaveAttribute('aria-disabled', 'true');
    expect(seriesInUse).toHaveAccessibleDescription(/in use, so it cannot be deleted/);
  });

  it('shows the API’s refusal in words when an author turned out to be in use', async () => {
    renderConfigurations(SectionUtil.BOOKS);

    const authors = await openList('Authors');

    await addValue(authors, 'author', 'Ann Leckie');

    // Another tab gives a book this author while the page still shows it unused.
    rowNamed(mockStore.books, 'Dune').authorId = rowNamed(mockStore.authors, 'Ann Leckie').id;

    await deleteValue(authors, 'Ann Leckie');

    expect(
      await within(authors).findByText('Books still use this author. Move them to another author first'),
    ).toBeVisible();
  });
});

describe('the section’s preferences', () => {
  // One layout row's choices on the Preferences card, by the row's name ("Statues", "Collections").
  const layoutRow = (rowName: string) =>
    within(within(screen.getByRole('region', { name: 'Preferences' })).getByRole('group', { name: rowName }));

  // Opens another page in the same app, as following a link would.
  const goTo = (router: Router, path: string) => act(() => router.navigate(path));

  it('moves the section’s default collection: its Add page ticks the new one, other sections keep theirs', async () => {
    const { router } = renderConfigurations(SectionUtil.STATUES);

    const preferences = await screen.findByRole('region', { name: 'Preferences' });
    const select = within(preferences).getByRole('combobox', { name: 'New entries go into' });

    expect(select).toHaveDisplayValue('Owned');
    expect(select).toHaveAccessibleDescription(/Ticked on the Add page to start with/);

    await userEvent.selectOptions(select, 'Wishlist');

    // The select is drawn again once the save settles, so it is found afresh.
    await waitFor(() =>
      expect(within(preferences).getByRole('combobox', { name: 'New entries go into' })).toHaveDisplayValue('Wishlist'),
    );

    await goTo(router, STATUES_PATHS.ADD);

    expect(await screen.findByRole('checkbox', { name: 'Wishlist' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Owned' })).not.toBeChecked();

    await goTo(router, FUNKO_PATHS.configurations.BASE);

    expect(await screen.findByRole('combobox', { name: 'New entries go into' })).toHaveDisplayValue('Owned');
  });

  it('keeps the field’s description while the change saves', async () => {
    renderConfigurations(SectionUtil.STATUES);

    const select = await screen.findByRole('combobox', { name: 'New entries go into' });

    await userEvent.selectOptions(select, 'Wishlist');

    const savingSelect = screen.getByRole('combobox', { name: 'New entries go into' });

    expect(savingSelect).toBeDisabled();
    expect(savingSelect).toHaveAccessibleDescription(/Ticked on the Add page to start with/);
  });

  it('offers only grids for a list with no table, and the list for Funko', async () => {
    const { router } = renderConfigurations(SectionUtil.STATUES);

    await screen.findByRole('region', { name: 'Preferences' });

    expect(layoutRow('Statues').getByRole('button', { name: 'Small grid' })).toBeVisible();
    expect(layoutRow('Statues').queryByRole('button', { name: 'List' })).not.toBeInTheDocument();

    await goTo(router, FUNKO_PATHS.configurations.BASE);
    await screen.findByRole('group', { name: 'Funkos' });

    expect(layoutRow('Funkos').getByRole('button', { name: 'List' })).toBeVisible();
  });

  it('opens the section’s lists in the layouts picked here, and leaves another section’s alone', async () => {
    const { router } = renderConfigurations(SectionUtil.STATUES);

    await screen.findByRole('region', { name: 'Preferences' });
    await userEvent.click(layoutRow('Statues').getByRole('button', { name: 'Small grid' }));
    await userEvent.click(layoutRow('Collections').getByRole('button', { name: 'List' }));

    await goTo(router, STATUES_PATHS.entries.BASE);

    expect(await screen.findByRole('button', { name: 'Layout: Small grid' })).toBeVisible();

    await goTo(router, STATUES_PATHS.collections.BASE);

    expect(await screen.findByRole('table')).toBeVisible();

    await goTo(router, FUNKO_PATHS.entries.BASE);

    expect(await screen.findByRole('button', { name: 'Layout: Large grid' })).toBeVisible();

    await goTo(router, FUNKO_PATHS.collections.BASE);

    await screen.findByRole('heading', { level: 1, name: 'Collections' });
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('counts the entries using a value in the section’s words, one or many', async () => {
    renderConfigurations(SectionUtil.STATUES);

    const makers = await openList('Makers');

    expect(within(makers).getByText('1 statue')).toBeVisible();
    expect(within(makers).getByText('8 statues')).toBeVisible();
  });
});
