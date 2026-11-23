import { http, HttpResponse } from 'msw/http';
import { renderRoutes, screen, userEvent, waitFor, within } from '@test-utils';
import { SectionUtil } from '@app-types/utility';
import { liveSectionRoutes } from '@application/routes/featureRoutes/sectionRoutes';
import { FUNKO_SECTION_PATHS, sectionRoutesPaths } from '@application/routes/routesUtils';
import { mockStore } from '@mocks/mockStore';
import { server, TEST_BASE_API_URL } from '@mocks/server';

// What the handler sees of a request, and the part of a create body the test reads.
type HandlerArgs = { request: Request };
type SectionBody = { section?: unknown };

afterEach(() => {
  server.events.removeAllListeners();
});

const renderPage = () => renderRoutes(liveSectionRoutes, { initialEntries: [FUNKO_SECTION_PATHS.configurations.BASE] });

it('holds the Funko categories and series, each in its own titled list', async () => {
  renderPage();

  expect(await screen.findByRole('heading', { level: 1, name: 'Configurations' })).toBeVisible();

  const categories = screen.getByRole('region', { name: 'Categories' });
  const series = screen.getByRole('region', { name: 'Series' });

  expect(within(categories).getByText('Pop! Marvel')).toBeVisible();
  expect(within(series).getByText('Stranger Things')).toBeVisible();
});

it('asks the API for the Funko section’s lists by name', async () => {
  const requestedSections: (string | null)[] = [];
  const recordSection = ({ request }: HandlerArgs) => {
    requestedSections.push(new URL(request.url).searchParams.get('section'));

    return HttpResponse.json({ data: [], currentPage: 1, totalResultNumber: 0 });
  };
  server.use(http.get(`${TEST_BASE_API_URL}/categories`, recordSection));
  server.use(http.get(`${TEST_BASE_API_URL}/series`, recordSection));
  renderPage();

  expect(await screen.findByText('No categories yet')).toBeVisible();
  expect(requestedSections).toEqual([SectionUtil.FUNKO, SectionUtil.FUNKO]);
});

it('adds a series through the New series form, in the Funko section', async () => {
  let sentSection: unknown;
  server.events.on('request:start', async ({ request }) => {
    const isSeriesCreate = request.method === 'POST' && request.url.endsWith('/series');

    if (isSeriesCreate) sentSection = ((await request.clone().json()) as SectionBody).section;
  });
  renderPage();

  const series = await screen.findByRole('region', { name: 'Series' });

  await userEvent.click(within(series).getByRole('link', { name: 'New series' }));

  const addForm = await screen.findByRole('dialog', { name: 'New series' });

  await userEvent.type(within(addForm).getByLabelText('Name'), 'Andor');
  await userEvent.click(within(addForm).getByRole('button', { name: 'Add series' }));

  expect(await within(series).findByText('Andor')).toBeVisible();
  expect(sentSection).toBe(SectionUtil.FUNKO);
});

it('lists the seeded categories and disables delete, with the reason, for the ones in use', async () => {
  renderPage();

  expect(await screen.findByText('Pop! Marvel')).toBeVisible();
  const deleteInUse = screen.getByRole('button', { name: /Delete Pop! Marvel/ });

  // Kept focusable so its tooltip can say why: disabled for assistive tech, with the reason as its description.
  expect(deleteInUse).toHaveAttribute('aria-disabled', 'true');
  expect(deleteInUse).toHaveAccessibleDescription(/in use, so it cannot be deleted/);
});

it('adds a category through the New category form and shows it in the list', async () => {
  renderPage();

  await userEvent.click(await screen.findByRole('link', { name: 'New category' }));

  const addForm = await screen.findByRole('dialog', { name: 'New category' });

  await userEvent.type(within(addForm).getByLabelText('Name'), 'Pop! Rocks');
  await userEvent.click(within(addForm).getByRole('button', { name: 'Add category' }));

  expect(await screen.findByText('Pop! Rocks')).toBeVisible();
  await waitFor(() => expect(screen.queryByRole('dialog', { name: 'New category' })).not.toBeInTheDocument());
  expect(screen.getByRole('button', { name: 'Delete Pop! Rocks' })).toBeEnabled();
});

it('renames a category inline', async () => {
  renderPage();

  await userEvent.click(await screen.findByRole('button', { name: 'Rename Pop! Star Wars' }));

  const nameField = screen.getByRole('textbox', { name: 'Name' });

  expect(nameField).toHaveValue('Pop! Star Wars');

  await userEvent.clear(nameField);
  await userEvent.type(nameField, 'Pop! Star Wars');
  await userEvent.click(screen.getByRole('button', { name: 'Save' }));

  expect(await screen.findByText('Pop! Star Wars')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument();
});

it('exports a category in use as a spreadsheet, CSV or JSON from its Export menu', async () => {
  renderPage();

  await userEvent.click(await screen.findByRole('button', { name: 'Export Pop! Marvel' }));

  const spreadsheet = await screen.findByRole('menuitem', { name: /Spreadsheet/ });

  expect(spreadsheet).toHaveAttribute('href', expect.stringMatching(/\/export\/funkos\.xlsx\?categoryId=\d+$/));
  expect(spreadsheet).toHaveAttribute('download');
  expect(screen.getByRole('menuitem', { name: /CSV/ })).toHaveAttribute('href', expect.stringContaining('funkos.csv'));
  expect(screen.getByRole('menuitem', { name: /JSON/ })).toHaveAttribute(
    'href',
    expect.stringContaining('funkos.json'),
  );
});

it('disables Export, with the reason, when the category has no funkos', async () => {
  renderPage();

  await userEvent.click(await screen.findByRole('link', { name: 'New category' }));
  const addForm = await screen.findByRole('dialog', { name: 'New category' });
  await userEvent.type(within(addForm).getByLabelText('Name'), 'Pop! Empty');
  await userEvent.click(within(addForm).getByRole('button', { name: 'Add category' }));

  const emptyExport = await screen.findByRole('button', { name: 'Export Pop! Empty' });

  expect(emptyExport).toHaveAttribute('aria-disabled', 'true');
  expect(emptyExport).toHaveAccessibleDescription('No funko is in Pop! Empty yet.');
});

it('exports every category from the header, with their funkos once the switch is on', async () => {
  renderPage();

  await userEvent.click(await screen.findByRole('button', { name: 'Export all categories' }));

  expect(await screen.findByRole('menuitem', { name: /Spreadsheet/ })).toHaveAttribute(
    'href',
    expect.stringMatching(/\/export\/categories\.xlsx\?includeFunkos=false$/),
  );

  await userEvent.click(screen.getByRole('menuitemcheckbox', { name: /Include their funkos/ }));

  expect(screen.getByRole('menuitemcheckbox', { name: /Include their funkos/ })).toBeChecked();
  expect(screen.getByRole('menuitem', { name: /JSON/ })).toHaveAttribute(
    'href',
    expect.stringMatching(/\/export\/categories\.json\?includeFunkos=true$/),
  );
});

describe('the Statues section', () => {
  const renderStatuesPage = () =>
    renderRoutes(liveSectionRoutes, {
      initialEntries: [sectionRoutesPaths(SectionUtil.STATUES).configurations.BASE],
    });

  it('holds its categories, makers and scales, and no export menus', async () => {
    renderStatuesPage();

    const makers = await screen.findByRole('region', { name: 'Makers' });
    const scales = screen.getByRole('region', { name: 'Scales' });
    const categories = screen.getByRole('region', { name: 'Categories' });

    expect(within(makers).getByText('Sideshow')).toBeVisible();
    expect(within(scales).getByText('1:4')).toBeVisible();
    expect(within(categories).getByText('Marvel')).toBeVisible();
    expect(within(categories).queryByText('Pop! Marvel')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Export/ })).not.toBeInTheDocument();
  });

  it('adds a maker through the New maker form, in the Statues section', async () => {
    let sentSection: unknown;
    server.events.on('request:start', async ({ request }) => {
      const isMakerCreate = request.method === 'POST' && request.url.endsWith('/makers');

      if (isMakerCreate) sentSection = ((await request.clone().json()) as SectionBody).section;
    });
    renderStatuesPage();

    const makers = await screen.findByRole('region', { name: 'Makers' });

    await userEvent.click(within(makers).getByRole('link', { name: 'New maker' }));

    const addForm = await screen.findByRole('dialog', { name: 'New maker' });

    await userEvent.type(within(addForm).getByRole('textbox', { name: 'Name' }), 'XM Studios');
    await userEvent.click(within(addForm).getByRole('button', { name: 'Add maker' }));

    expect(await within(makers).findByText('XM Studios')).toBeVisible();
    expect(sentSection).toBe(SectionUtil.STATUES);
  });

  it('renames a scale inline', async () => {
    renderStatuesPage();

    await userEvent.click(await screen.findByRole('button', { name: 'Rename 1:10' }));

    const nameField = screen.getByRole('textbox', { name: 'Name' });

    await userEvent.clear(nameField);
    await userEvent.type(nameField, '1:12');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('1:12')).toBeVisible();
  });

  it('disables delete for a maker a statue uses, with the reason', async () => {
    renderStatuesPage();

    const makers = await screen.findByRole('region', { name: 'Makers' });
    const deleteInUse = within(makers).getByRole('button', { name: /Delete Sideshow/ });

    expect(deleteInUse).toHaveAttribute('aria-disabled', 'true');
    expect(deleteInUse).toHaveAccessibleDescription(/in use, so it cannot be deleted/);
  });

  it('shows the API’s refusal in words when a value turned out to be in use', async () => {
    renderStatuesPage();

    const makers = await screen.findByRole('region', { name: 'Makers' });

    await userEvent.click(within(makers).getByRole('link', { name: 'New maker' }));
    const addForm = await screen.findByRole('dialog', { name: 'New maker' });
    await userEvent.type(within(addForm).getByRole('textbox', { name: 'Name' }), 'Hot Toys');
    await userEvent.click(within(addForm).getByRole('button', { name: 'Add maker' }));
    await within(makers).findByText('Hot Toys');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'New maker' })).not.toBeInTheDocument());

    // Another tab gives a statue this maker while the page still shows it unused.
    const hotToys = mockStore.makers.find((maker) => maker.name === 'Hot Toys');
    const groot = mockStore.statues.find((statue) => statue.name === 'Groot');

    if (groot && hotToys) groot.makerId = hotToys.id;

    await userEvent.click(within(makers).getByRole('button', { name: 'Delete Hot Toys' }));
    await userEvent.click(
      within(await screen.findByRole('alertdialog', { name: 'Delete Hot Toys?' })).getByRole('button', {
        name: 'Delete',
      }),
    );

    expect(
      await within(makers).findByText('Statues still use this maker. Move them to another maker first'),
    ).toBeVisible();
  });
});

describe('the Media section', () => {
  const renderMediaPage = () =>
    renderRoutes(liveSectionRoutes, {
      initialEntries: [sectionRoutesPaths(SectionUtil.MEDIA).configurations.BASE],
    });

  it('holds its categories and platforms, and no export menus', async () => {
    renderMediaPage();

    const platforms = await screen.findByRole('region', { name: 'Platforms' });
    const categories = screen.getByRole('region', { name: 'Categories' });

    expect(within(platforms).getByText('Switch')).toBeVisible();
    expect(within(categories).getByText('Sci-fi')).toBeVisible();
    expect(screen.queryByRole('region', { name: 'Makers' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Export/ })).not.toBeInTheDocument();
  });

  it('adds a platform through the New platform form, in the Media section', async () => {
    let sentSection: unknown;
    server.events.on('request:start', async ({ request }) => {
      const isPlatformCreate = request.method === 'POST' && request.url.endsWith('/platforms');

      if (isPlatformCreate) sentSection = ((await request.clone().json()) as SectionBody).section;
    });
    renderMediaPage();

    const platforms = await screen.findByRole('region', { name: 'Platforms' });

    await userEvent.click(within(platforms).getByRole('link', { name: 'New platform' }));

    const addForm = await screen.findByRole('dialog', { name: 'New platform' });

    await userEvent.type(within(addForm).getByRole('textbox', { name: 'Name' }), 'Xbox Series X');
    await userEvent.click(within(addForm).getByRole('button', { name: 'Add platform' }));

    expect(await within(platforms).findByText('Xbox Series X')).toBeVisible();
    expect(sentSection).toBe(SectionUtil.MEDIA);
  });

  it('disables delete for a platform a title uses, with the reason', async () => {
    renderMediaPage();

    const platforms = await screen.findByRole('region', { name: 'Platforms' });
    const deleteInUse = within(platforms).getByRole('button', { name: /Delete Switch/ });

    expect(deleteInUse).toHaveAttribute('aria-disabled', 'true');
    expect(deleteInUse).toHaveAccessibleDescription(/in use, so it cannot be deleted/);
  });

  it('shows the API’s refusal in words when a platform turned out to be in use', async () => {
    renderMediaPage();

    const platforms = await screen.findByRole('region', { name: 'Platforms' });
    const playStation = mockStore.platforms.find((platform) => platform.name === 'PlayStation 5');
    const alien = mockStore.mediaTitles.find((title) => title.name === 'Alien');

    // Another tab gives a title this platform while the page still shows it unused.
    if (!alien || !playStation) throw new Error('The seed’s Alien or PlayStation 5 is missing');

    alien.platformId = playStation.id;

    await userEvent.click(within(platforms).getByRole('button', { name: 'Delete PlayStation 5' }));
    await userEvent.click(
      within(await screen.findByRole('alertdialog', { name: 'Delete PlayStation 5?' })).getByRole('button', {
        name: 'Delete',
      }),
    );

    expect(
      await within(platforms).findByText('Titles still use this platform. Move them to another platform first'),
    ).toBeVisible();
  });
});

describe('the Lego section', () => {
  const renderLegoPage = () =>
    renderRoutes(liveSectionRoutes, {
      initialEntries: [sectionRoutesPaths(SectionUtil.LEGO).configurations.BASE],
    });

  it('holds only its categories, called themes, and no export menus', async () => {
    renderLegoPage();

    const themes = await screen.findByRole('region', { name: 'Themes' });

    expect(within(themes).getByText('Star Wars')).toBeVisible();
    expect(within(themes).queryByText('Marvel')).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Makers' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Export/ })).not.toBeInTheDocument();
  });

  it('adds a theme in the Lego section', async () => {
    let sentSection: unknown;
    server.events.on('request:start', async ({ request }) => {
      const isCategoryCreate = request.method === 'POST' && request.url.endsWith('/categories');

      if (isCategoryCreate) sentSection = ((await request.clone().json()) as SectionBody).section;
    });
    renderLegoPage();

    const themes = await screen.findByRole('region', { name: 'Themes' });

    await userEvent.click(within(themes).getByRole('link', { name: 'New theme' }));

    const addForm = await screen.findByRole('dialog', { name: 'New theme' });

    await userEvent.type(within(addForm).getByRole('textbox', { name: 'Name' }), 'Technic');
    await userEvent.click(within(addForm).getByRole('button', { name: 'Add theme' }));

    expect(await within(themes).findByText('Technic')).toBeVisible();
    expect(sentSection).toBe(SectionUtil.LEGO);
  });

  it('disables delete for a theme a set uses, with the reason', async () => {
    renderLegoPage();

    const themes = await screen.findByRole('region', { name: 'Themes' });
    const deleteInUse = within(themes).getByRole('button', { name: /Delete Star Wars/ });

    expect(deleteInUse).toHaveAttribute('aria-disabled', 'true');
    expect(deleteInUse).toHaveAccessibleDescription(/in use, so it cannot be deleted/);
  });
});

describe('the Books section', () => {
  const renderBooksPage = () =>
    renderRoutes(liveSectionRoutes, {
      initialEntries: [sectionRoutesPaths(SectionUtil.BOOKS).configurations.BASE],
    });

  it('holds its categories, authors and series, and no export menus', async () => {
    renderBooksPage();

    const authors = await screen.findByRole('region', { name: 'Authors' });
    const series = screen.getByRole('region', { name: 'Series' });
    const categories = screen.getByRole('region', { name: 'Categories' });

    expect(within(authors).getByText('Terry Pratchett')).toBeVisible();
    expect(within(series).getByText('Discworld')).toBeVisible();
    expect(within(series).queryByText('The Mandalorian')).not.toBeInTheDocument();
    expect(within(categories).getByText('Fantasy')).toBeVisible();
    expect(screen.queryByRole('button', { name: /^Export/ })).not.toBeInTheDocument();
  });

  it('adds an author through the New author form, in the Books section', async () => {
    let sentSection: unknown;
    server.events.on('request:start', async ({ request }) => {
      const isAuthorCreate = request.method === 'POST' && request.url.endsWith('/authors');

      if (isAuthorCreate) sentSection = ((await request.clone().json()) as SectionBody).section;
    });
    renderBooksPage();

    const authors = await screen.findByRole('region', { name: 'Authors' });

    await userEvent.click(within(authors).getByRole('link', { name: 'New author' }));

    const addForm = await screen.findByRole('dialog', { name: 'New author' });

    await userEvent.type(within(addForm).getByRole('textbox', { name: 'Name' }), 'Ursula K. Le Guin');
    await userEvent.click(within(addForm).getByRole('button', { name: 'Add author' }));

    expect(await within(authors).findByText('Ursula K. Le Guin')).toBeVisible();
    expect(sentSection).toBe(SectionUtil.BOOKS);
  });

  it('disables delete for an author and a series a book uses, with the reason', async () => {
    renderBooksPage();

    const authors = await screen.findByRole('region', { name: 'Authors' });
    const series = screen.getByRole('region', { name: 'Series' });
    const authorInUse = within(authors).getByRole('button', { name: /Delete Terry Pratchett/ });
    const seriesInUse = within(series).getByRole('button', { name: /Delete Discworld/ });

    expect(authorInUse).toHaveAttribute('aria-disabled', 'true');
    expect(seriesInUse).toHaveAccessibleDescription(/in use, so it cannot be deleted/);
  });

  it('shows the API’s refusal in words when an author turned out to be in use', async () => {
    renderBooksPage();

    const authors = await screen.findByRole('region', { name: 'Authors' });

    await userEvent.click(within(authors).getByRole('link', { name: 'New author' }));
    const addForm = await screen.findByRole('dialog', { name: 'New author' });
    await userEvent.type(within(addForm).getByRole('textbox', { name: 'Name' }), 'Neil Gaiman');
    await userEvent.click(within(addForm).getByRole('button', { name: 'Add author' }));
    await within(authors).findByText('Neil Gaiman');
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'New author' })).not.toBeInTheDocument());

    // Another tab gives a book this author while the page still shows it unused.
    const gaiman = mockStore.authors.find((author) => author.name === 'Neil Gaiman');
    const dune = mockStore.books.find((book) => book.name === 'Dune');

    if (!dune || !gaiman) throw new Error('The seed’s Dune or the new author is missing');

    dune.authorId = gaiman.id;

    await userEvent.click(within(authors).getByRole('button', { name: 'Delete Neil Gaiman' }));
    await userEvent.click(
      within(await screen.findByRole('alertdialog', { name: 'Delete Neil Gaiman?' })).getByRole('button', {
        name: 'Delete',
      }),
    );

    expect(
      await within(authors).findByText('Books still use this author. Move them to another author first'),
    ).toBeVisible();
  });
});
