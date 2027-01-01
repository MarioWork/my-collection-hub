# Manual testing checklist

Everything a tester should try before a release. Tick each box on every device in the matrix below. When a check
fails, note the device, the browser, the page address and the steps.

The automated tests (`yarn test` and `yarn test-e2e` in `web/`, `yarn test` in `api/`) cover the logic; this list
covers what only a person notices: how it looks, feels, reads and recovers.

## Before you start

- **Data.** Use a database with plenty in it: a few hundred entries across the sections, several images each, and every
  category, series, tag and managed list (makers, scales, platforms, authors) in use. Without a server, `yarn dev:big`
  in `web/` adds 300 sample entries to every section of the mock data in the browser.
- **Fresh start.** Keep one empty database too, for the first-run and empty states.
- **Devices.** Test on each of these:

  | Device              | Browser          | Why                                  |
  | ------------------- | ---------------- | ------------------------------------ |
  | iPhone              | Safari           | The main way in: one-handed use      |
  | Android phone       | Chrome           | The other phone stack                |
  | Tablet (portrait)   | Safari or Chrome | The in-between layout                |
  | Laptop              | Chrome, Firefox  | Desktop layout, keyboard, scrollbars |
  | Mac                 | Safari           | WebKit on desktop                    |
  | Installed app (PWA) | Home-screen icon | No browser bar, its own window       |

- **Settings to vary.** Light and dark mode, _Reduce motion_ on and off, text size larger (200% zoom on desktop,
  the largest Dynamic Type on iPhone), and a slow network (browser dev tools, "Slow 4G").

## 1. First run and the basics

- [ ] On an empty database, every section already has its Owned and Wishlist, and Owned is the default.
- [ ] Home on an empty database shows friendly empty states, each with a next step (add).
- [ ] The browser tab shows the logo face favicon; _Add to Home Screen_ uses the face icon.
- [ ] The first load shows the logo and a spinner (only if it is slow), never a blank page.
- [ ] Opening the bare address goes straight to Home.

### Signing in

- [ ] On an empty database the app asks for the setup link the server printed; without it, no one can set up.
- [ ] The setup link creates the first passkey (Face ID, Touch ID, Windows Hello, a phone, or a password manager
      like Bitwarden) and signs you in. It works once.
- [ ] Reloading, closing the browser and coming back keeps you signed in; after a week unused it asks again.
- [ ] Signed out, every page goes to the sign-in page, and after signing in you land on the page you asked for.
- [ ] _Settings → Security_ lists the passkeys; another one can be added (after confirming with an existing one),
      and one can be removed (never the last).
- [ ] _Settings → Security → Set a password_ saves a username and password (after confirming it's you if the sign-in
      is old). Under 15 characters, or a common one like `Password12345678`, is refused on the field.
- [ ] The login page signs in with that username (any case) and password; a password manager fills the form and
      offers to save the new password. A wrong username or password gets the same message; five wrong tries in a
      minute are slowed down, never locked.
- [ ] Changing the password signs out the other browsers that used the old one; passkey sign-ins stay.
- [ ] _Sign out_ ends this browser's session; _Sign out everywhere_ ends all of them.
- [ ] Locked out: `yarn auth:reset` (or the README's container command) removes every passkey and password
      and prints a new setup link; the collections are untouched, and the new passkey signs in to them.

## 2. Navigation

- [ ] **Desktop sidebar:** Home and Search; then one group per section (Funko, Statues, Media, Games...), each
      with Overview, its list (named after its entries: Funkos, Statues, Titles, Games, Sets, Books), Collections,
      Tags and Configurations; then Images; Settings at the bottom. There is no All items link.
      The current page is highlighted.
- [ ] The sidebar collapses to icons and expands again from its edge (the arrow on hover or keyboard focus), smoothly,
      with no bounce or jump in the page. Collapsed, it is wide enough not to be clicked by mistake.
- [ ] Collapsed, each icon still shows its name in a tooltip.
- [ ] _Settings → Sidebar starts_ (expanded or collapsed) is how it opens next time.
- [ ] **Phone bottom bar:** Home, the current section's list and Collections (Sets and Collections in Lego), Search;
      on Home, Search or Settings it keeps the last section visited (the first shown one before any). The current tab
      is highlighted.
- [ ] **Phone menu (☰):** reaches every page the sidebar does, every section included, and Settings.
- [ ] The bottom bar never covers the last row of a list or a form's Save button.
- [ ] Moving between pages cross-fades; the sidebar and page headers stay perfectly still.
- [ ] A thin teal bar shows at the top while a slow page loads (try "Slow 4G"), and disappears when it arrives.
- [ ] Browser Back and Forward go where you expect, and a list comes back with the same items and scroll position.
- [ ] The **Back** button on an entry's or a collection's page goes back to where you came from (a collection,
      Search, Home); opened from a shared link, it goes to its section's list (Funkos, Statues...) or Collections.
- [ ] Every page title has its page's icon on the left, as in the navigation.
- [ ] Copy any address (an entry of any section, a filtered list, a collection), open it in a new tab: the same
      view appears.
- [ ] Refresh on any page keeps you there.
- [ ] An address that does not exist shows the "This shelf is empty" page with Box 404, a link home and Search.
- [ ] Pages never shift sideways when a scrollbar appears or goes.

## 3. Home and each section's home

- [ ] **Home** shows one card per section with its totals, the newest entries of every section and a search box
      across all of them; it has no Add button. Each card opens that section's home.
- [ ] **A section's home** has the same parts in all six sections (open each from the sidebar's Overview), named
      after its entries, with its own totals only.
- [ ] The stats tiles show the right totals for that section's collections (the entries in them, items, money spent,
      their images and size); the entries tile (Funkos, Statues, Titles, Games, Sets, Books) opens the section's list.
- [ ] Each linked tile opens the matching page (the Images tile opens the Images page).
- [ ] The search box hints at what the section searches (Lego: "Name, set number, theme…") and opens its list
      searched.
- [ ] Recently added shows the section's newest entries; each opens its page.
- [ ] Collections overview and the category bars ("By theme" in Lego) match the real counts; their links open the
      filtered lists.
- [ ] **Add funko**, **Add statue**, **Add book**, **Add title**, **Add set** open that section's Add page.

## 4. A section's list

Funkos first; then what every other section's list (Statues, Titles, Games, Sets, Books) shares and adds.

- [ ] The header shows "N in your collections", or "N matching" while searching or filtering. The word
      "catalogue" appears nowhere, in any section.
- [ ] One card per entry, with no collection on it; the **Collection** filter narrows the list to one or more.
- [ ] **Search** narrows as you type (after a short pause); Enter searches at once; ✕ clears it.
- [ ] Search finds by name, box number (with or without #), barcode (any part of its digits), category, series,
      tag and collection name. A long number such as a barcode never errors.
- [ ] **Sort field:** Name, Number, Date added, Category, Series. Each starts in its natural order (newest first for
      dates). While searching, Best match appears and is the default.
- [ ] **Sort direction:** the arrow button flips the order, the arrow turns over smoothly, and its tooltip says the
      current order and what a press gives ("A–Z, switch to Z–A"). With Best match it is disabled with a reason.
- [ ] Results cross-fade when the sort or a filter changes; typing in search does not freeze the text.
- [ ] **Filters panel** (popover on desktop, bottom drawer on phones): Category, Series, Type, Chase, Collection,
      Tag, Images.
- [ ] Series, Collection and Tag each offer Any, None ("No series", "No collections", "No tags") and every value.
- [ ] Picking "None" then a value (and back) never leaves both applied.
- [ ] Every applied filter shows as a chip; ✕ on a chip removes it; _Clear all_ removes them all.
- [ ] The filters button shows how many are on.
- [ ] **Quick filters** (Owned, Wishlist, other collections, Chase, No images) toggle on and off, and do not
      repeat as chips.
- [ ] **Layouts:** large grid, small grid, list. The choice is remembered after a reload, and the starting layout
      follows the section's _Configurations → Preferences_.
- [ ] Grid cards: the whole card opens the entry; Chase and exclusive badges show; hover and keyboard focus
      outline the image.
- [ ] List view: columns appear as the window widens; an entry in many collections shows "+N" with the full list in
      its tooltip.
- [ ] **Infinite scroll:** scrolling near the end loads more, with placeholder cards (the dashed Pop! figure) or
      placeholder rows while loading.
- [ ] The footer says "Showing 60 of N funkos", then "All N funkos" at the end.
- [ ] _Load more_ works with the keyboard alone, and is disabled with a reason while loading.
- [ ] A new search, filter or sort starts again from the top.
- [ ] Open an entry far down, go Back: the same entries are loaded and the scroll position is restored.
- [ ] No results shows an empty state with a way to clear the search and filters.
- [ ] **New** opens the add page.

### Every other section's list

- [ ] **Statues**, **Books**, **Titles** (Media), **Games** and **Sets** (Lego) show "N in your collections" (or "N
      matching") in the header; their layouts are the two grids (no list view).
- [ ] They page instead of scrolling on: "1–60 of N" with previous and next under the grid, page numbers on
      desktop. A page link keeps the search, filters and sort; a new search, filter or sort goes back to page 1.
- [ ] Search finds each by its own fields too: a statue by maker or scale, a book by author, series or ISBN (with or
      without hyphens), a game by platform or genre, a set by set number or theme.
- [ ] Each panel starts with Category ("Theme" in Lego, "Genre" in Games) and Collection, then its own filters
      (Statues: maker, scale; Books: author, series, book format; Media: media type, format; Games: platform, format),
      then the same Tag ("No tags" first) and Images filters at the end.
- [ ] The same sorts everywhere: Best match while searching (the default then), Name, Date added, Category ("Theme"
      in Lego, "Genre" in Games, entries with none last either way), plus its own (year for titles, games and sets,
      set number for sets).
- [ ] Grid cards show the entry's own facts under its name (a statue's maker and scale, a book's author, a title's
      year and format, a game's platform and year, a set's number and year).

## 5. An entry's page

Every section's entry page has the same parts; Funko's ⋯ menu holds what the others show as header buttons.

- [ ] The title and the section's own facts show (a funko's number, category, series, type, variant; a statue's
      maker and scale; a book's author, series, volume, book format and ISBN; a title's media type, format and
      year; a game's genre, platform, format and year; a set's theme, set number, pieces and year).
- [ ] **Gallery:** the main image shows first and fits without stretching; thumbnails swap the big image with a
      fade; the selected thumbnail is marked.
- [ ] Clicking the big image opens the full-size viewer: arrows, keyboard arrows, swipe on touch, Escape and ✕ close.
- [ ] An entry with no images shows the placeholder, and the frame explains why it cannot open.
- [ ] **Download** (corner of the big image) saves the shown image as a JPEG named after the entry
      ("grogu-12-1.jpg"), and it opens in the phone's Photos app and on Windows.
- [ ] **Owned / Wishlist toggles** flip at once with a small bounce, show a toast, and survive a reload.
- [ ] If the save fails (stop the server), the toggle flips back and an error shows.
- [ ] **Funko's ⋯ menu:** Edit, Lists (add to or remove from any collection), Export (spreadsheet, CSV, JSON),
      Delete. The other sections: Edit, Export and Delete buttons in the header.
- [ ] A delete that fails (the server stopped) shows why inside the dialog.
- [ ] **Collections tile:** one accordion row per collection, all folded at first. Folded: the name and a quick look on
      the same row ("×1 · Out of box · 9,99 € · Box 3"). Unfolded, smoothly: quantity, condition, paid, bought on, tags and
      notes, each with its label, "Not set" when empty.
- [ ] With many collections the tile scrolls inside itself on desktop, and the page does not.
- [ ] A row's **⋯** offers Edit and Remove. Remove dims the row, shows a toast with **Undo**, and Undo puts it back
      with all its data.
- [ ] Edit opens that item's editor **over the entry's page** (not the collection page); closing it returns to the
      entry.
- [ ] Tag chips stay easy to see in dark mode.

## 6. Adding an entry

### The Funko form

- [ ] The Add page opens straight on the form, a page of its own on every screen (no dialog, no scan step), with
      the Funkos icon by the title.
- [ ] Three parts, each with its icon: **Images** first, then **Details** (open book), then **Collections**.
- [ ] Name, number, type, category, series and at least one image are required; each missing one says so under its
      field.
- [ ] Saving without an image says "Add at least one image".
- [ ] **New category / New series** buttons open a small box: type a name, Enter or Create saves it and selects it,
      without leaving the form. An empty name keeps Create disabled with a reason.
- [ ] **Tags:** typing a new name offers _Create "X"_, which creates and adds it.
- [ ] **Images:** choose several files; thumbnails appear; ✕ removes one; the most at once is enforced with a
      reason. A big phone picture (10 MB and more) is still accepted: it is shrunk before upload.
- [ ] **Use camera** (phone and computer, over https): the camera opens in a dialog; Take image shows the shot,
      Retake drops it, Use image adds it to the thumbnails and keeps the camera open for the next ("2 images
      added"); Done closes it and the camera light goes off. With the batch full, Take image is disabled with the
      reason. Refused camera access, no camera and an http address each say what to do.
- [ ] **Barcode (Funko):** typed with spaces or hyphens it is saved as digits only; fewer than 8 or more than 14
      digits says "A barcode is 8 to 14 digits" under the field. The scan button opens the camera; pointing it at a
      box, about 20 cm away, fills the field with the digits printed on it and closes it. It also reads a barcode
      that is off-centre or upright. Try it on a real phone. The funko's page shows the barcode; Edit can change or clear it.
- [ ] The first image is labelled **Main**; the star on another makes it main, and it glides to the front with
      focus following it. Clicking a thumbnail opens it big, with arrows through the rest.
- [ ] Adding or removing images (down to none) makes the part grow or shrink smoothly; the star and ✕ never
      overlap, also on a phone.
- [ ] **Collections:** each picked collection gets its own card with quantity, condition, paid, bought on, tags and
      notes. The section's default (Owned) is picked to start with. Picking another collection adds its card open
      and folds the others; ✕ on a card unpicks it; Save with none picked is refused, under the field ("Pick at least
      one collection"). Cards appear, fold and go smoothly.
- [ ] A folded card shows what it holds on its title row ("×2 · Mint in box · 14,99 €"). A folded card with a
      mistake (a price like "lots") opens on Save, with the error under the field.
- [ ] **Save column:** beside the form on desktop it stays in view and shows the first image (or the placeholder),
      "Saving to Owned, …" and Save. On phones Save sticks above the bottom bar.
- [ ] The same funko twice is refused with an **Open it** link to the existing one.
- [ ] All or nothing: the funko and its copies in the picked collections are saved together. If saving fails
      (stop the server mid-save), nothing is left half-saved and the form says why.
- [ ] After Save: the saved card shows the funko, where it went, and _Add another_. Each
      collection's item has the details typed in its card (check its page).
- [ ] _Add another_ opens a fresh form at the top, keeping the collections, tags and category just used (this
      visit only; reopening Add starts from the default collection again).
- [ ] The form starts with the section's default collection ticked (_Configurations → New entries go into_).

### The other sections' forms

- [ ] **Add statue**, **Add book**, **Add title** and **Add set** each open a page of their own with the section's
      icon and "Only the name is needed; the rest can wait."
- [ ] Each form has its own fields: Statues category, maker, scale; Books category, author, series, volume, book
      format, ISBN; Media category, media type, format, year; Games genre, platform, format (disc,
      cartridge, digital code), year; Lego theme, set number, pieces, year.
- [ ] Only the name is required ("Name is required" under it); every other field can stay empty.
- [ ] **Collections:** a checkbox per collection of the section, its default ticked to start with; Save with none
      ticked says "Pick at least one collection" under the boxes.
- [ ] Wrong values are refused under their field: a title's year outside 1870–2100 or a set's outside 1949–2100,
      pieces or a volume that is not a whole number, an ISBN that is not 10 or 13 digits.
- [ ] A set number another set has, or an ISBN another book has, is refused with an **Open it** link to that entry.
- [ ] Save opens the new entry's page, where images are added (Edit); it is in each ticked collection.

## 7. Editing an entry

- [ ] Every field comes filled in; Save with no changes just closes, with no request and no toast.
- [ ] Changing any field (a funko's category, series, name or number; a statue's maker; a book's ISBN...) saves and
      shows on the page; clearing an optional field (back to None) saves too.
- [ ] Editing into a twin is refused with an **Open it** link to the other entry: the same funko, a set number
      another set has, an ISBN another book has.
- [ ] **New images:** pick some and press Save, with or without other changes: they are added, with no separate
      upload step. When the upload fails, the panel stays open, says so and keeps them picked.
- [ ] **Images already there:** make one the main image, move left and right, rotate, delete; each acts at once.
- [ ] Menu items that cannot apply (move the first one left, make the main one main) are disabled with a reason.
- [ ] **Delete:** it asks first ("Delete <name>?", "It leaves every collection, and its images are deleted too");
      confirming removes it from all of them and deletes its images. The same in every section.

## 8. Collections

- [ ] The list shows each collection with counts and money spent, as cards or a table.
- [ ] **New** creates a collection; a duplicate name is refused.
- [ ] Edit renames it and changes its notes, in a dialog over the page you are on (it does not jump to the
      Collections page).
- [ ] _Make default_ moves the default mark; Home's counts follow.
- [ ] Owned and Wishlist (every section's) cannot be deleted, even renamed, with the reason in words.
- [ ] Deleting another collection removes its items; the entries with a copy elsewhere stay. When it holds some
      entries' only copy, it says so, names them and offers to delete them (and their images) too. The default cannot be
      deleted (with a reason).
- [ ] **A collection's page** (in every section): its items with search, filters (category, tag, condition), sort,
      layouts, page links at the bottom, and the same empty states. Each item shows its entry's own facts (a funko's
      number, a statue's maker...); sorting by Number is Funko's only.
- [ ] **Item menu:** Edit (quantity, condition, price, currency, date, tags, notes), Move to another collection
      (keeps everything), Remove (with Undo).
- [ ] **Conditions per section:** the condition filter, the Edit sheet and the Add page offer only the section's own:
      Funko and Statues mint in box / box damaged / out of box, Books new / like new / good / worn, Media sealed /
      like new / good / scratched, Games sealed / complete in box / disc or cartridge only, Lego sealed / complete /
      incomplete.
- [ ] **Last copy:** removing (or unticking on the entry's page) an entry's only copy asks "This is the last copy of
      <name>. Delete <name> and its images?"; Yes deletes the entry, No keeps the copy. Moving a copy to another
      collection never asks. The same in every section.

## 9. Categories, series and tags

- [ ] Each page lists its values with how many entries or items use them.
- [ ] **New** (the + button) adds one; a duplicate name is refused, also when renaming.
- [ ] The New category and New series buttons in the Funko form create one on the spot.
- [ ] The pencil switches the row to an edit form with a soft fade, and back on Save or Cancel.
- [ ] **Configurations** (each section's) holds its categories, series and other managed lists (makers and scales
      for Statues, genres and platforms for Games, authors for Books); a section only shows its own values.
- [ ] **Preferences** (each section's Configurations): _New entries go into_ changes the section's default collection
      on the server (one default per section; the Add page ticks it, the section's home counts it); the layouts
      of its entries list (grids only outside Funko), its Collections page and inside a collection change those
      pages, and only in that section. Layouts saved before carry over to every section once.
- [ ] **Category, series or managed value:** deleting one that entries still use is refused, with the reason in the
      section's words ("Sets still use this theme...").
- [ ] **Tag:** deleting it only removes the label from items.

## 10. Images page

- [ ] The header says "N images stored" ("1 image stored" for one); the footer "All N images" ("All 1 image") at the end.
- [ ] The list shows facts only (no pictures): entry, file name, dimensions, size, date, and labels Main,
      Not being used, "1 of 3 sizes".
- [ ] The default sort is Size, biggest first; Date added and Name work both ways.
- [ ] Each entry is titled with its section's code: "Spider-Man #03", "Titanic · Set 10294-1", "Dune · ISBN …"; a
      statue or a title by its name alone.
- [ ] Search finds by entry name, by that code and by file name.
- [ ] **Section filter:** Any section, or one (its images only, never the files nothing uses), with a chip.
- [ ] **Entry filter:** Any, Being used, Not being used.
- [ ] Clicking anywhere on a row opens the preview with the picture, a link to its entry and Download.
- [ ] **Group by entry:** one row per entry with image count, total size and newest date; files nothing uses form
      one group at the end; the arrow opens an entry's images underneath.
- [ ] Sorting by size while grouped puts the entries using the most space first.
- [ ] The view picked on the page is remembered on this device (a reload, or opening Images again, keeps it);
      infinite scroll works in both views.

## 11. Search

- [ ] **⌘K / Ctrl+K** opens the search box from any page; Escape closes it.
- [ ] Results appear as you type, grouped: one group per section (Funkos, Statues, Titles, Games, Sets, Books),
      then Categories, Series, Collections, Tags, each saying its section. A group with no hit is not shown.
- [ ] Each section is found by its own fields too: a statue by its maker, a book by its author or ISBN, a game by
      its platform, a set by its set number, a funko by its series or number.
- [ ] Each result opens the right page or filtered list; each section's _All … matching_ opens that section's list
      searched for the same words.
- [ ] The Search tab (phones) works the same.
- [ ] No match shows "Try another word or a number" with the not-found figure.

## 12. Settings

- [ ] **Appearance:** Light, Dark, System; System follows the device live; the switch fades colours smoothly. The
      sidebar's Theme menu closes as soon as one is picked.
- [ ] **Sidebar starts:** expanded or collapsed (computers).
- [ ] **Sections:** a switch per section shows or hides it, and up / down buttons reorder them (mouse, tap or
      keyboard; the focus stays on the pressed button). The last shown section can't be hidden and says why. The
      sidebar, phone menu, bottom bar, Home cards and recent adds, Search and ⌘K follow it; a hidden section's pages
      still open from their address.
- [ ] **Shortcuts:** lists the keyboard shortcuts (⌘K / Ctrl+K and the rest) and each one works.
- [ ] **Security:** see _Signing in_ above.
- [ ] **Configuration** links to each section's Tags and Configurations (phones).
- [ ] **Data:** _Export JSON_ downloads everything, a block per section; _Export CSV_ holds every section's items
      (a `section` column, each section's own columns) and opens in Excel, Numbers and Google Sheets with
      accents and € intact. (The other exports are in _19. Exports_.)
- [ ] **About** shows the version.

## 13. Feedback, errors and recovery

- [ ] Every save, move or delete shows a toast; removals offer Undo; toasts can be swiped away on phones.
- [ ] **Every disabled control explains why** in a tooltip, on hover, keyboard focus and tap.
- [ ] Field errors fade in under their field and are read out by screen readers.
- [ ] **Server stopped:** pages show a friendly error with _Try again_; nothing shows raw error text or request
      details.
- [ ] **Slow network:** buttons show a spinner while saving, and a second click does not save twice.
- [ ] Two tabs open: a change in one shows in the other after a reload, with no crash.
- [ ] Very long names, numbers and notes wrap or truncate cleanly everywhere (cards, rows, titles, chips).
- [ ] Accents, emoji and symbols in names (Pokémon, Ragnarök, ’) save, search and export correctly.

## 14. Motion

- [ ] New pages, Add steps, rows, chips, alerts and images fade or rise in; nothing jumps or bounces.
- [ ] Folding and unfolding (Add page cards, an entry page's collections) eases open and shut.
- [ ] Rows that come and go glide instead of jumping: an entry page's collection row (Owned / Wishlist, ⋯ → Lists),
      a collection's items on Remove and Undo (grid, table and phone list), Categories / Series / Tags on add and
      delete, and filter chips; the rows around them slide into place.
- [ ] Typing in a search box never animates or freezes what you type; the console shows no errors from any of it.
- [ ] Lists dim while new results load and come back when they arrive.
- [ ] With **Reduce motion** on, all of it is instant; nothing slides, pulses or spins except a loading spinner.

## 15. Accessibility

- [ ] Everything works with the keyboard alone, in a sensible order, with a visible focus ring on every control.
- [ ] Dialogs keep focus inside, return it on close, and close with Escape.
- [ ] With a screen reader (VoiceOver, TalkBack, NVDA): every button and link has a clear name, each page has one
      main heading, images have descriptions, and "Showing 60 of N" is announced as the list grows.
- [ ] Nothing relies on colour alone: chips, badges and states also have words.
- [ ] Text and controls stay readable at 200% zoom and the largest text size, with no clipped or overlapping text.
- [ ] Tap targets are at least about a fingertip (24 px) with space around them, including icon buttons in rows.
- [ ] Colour contrast is fine in light and dark mode (check muted text, placeholders and the demo banner).

## 16. Phones and screens

- [ ] Portrait and landscape both work; rotating mid-form keeps what you typed.
- [ ] Nothing is hidden under the notch, the home indicator or the on-screen keyboard.
- [ ] Forms on phones are their own page with Back; desktop shows them as dialogs over the page (Add is a page
      everywhere).
- [ ] Pull-to-refresh and swipe-back (iOS) behave and do not lose data.
- [ ] The installed app opens on Home, in its own window, with the right icon and name.

## 17. Data safety (server)

- [ ] Restart the containers: everything is still there.
- [ ] Back up with the README's commands, restore to a fresh folder: the app shows the same collection and images.
- [ ] `yarn images:prune` removes only files the Images page lists as "Not being used".
- [ ] Uploading a non-image file, or one over 5 MB after the browser has shrunk it, is refused with a clear message.

## 18. Public demo (GitHub Pages)

- [ ] The demo banner shows on every page and says changes reset on reload.
- [ ] Opening a deep link (an entry's address, in any section) directly, and refreshing on it, both work.
- [ ] Icons and favicon load from the sub-folder; nothing points at the site root.
- [ ] Adding, editing and deleting work, and a reload brings the original data back.

## 19. Exports

- [ ] In every section, **Header Export** (an icon with a tooltip) on each Configurations list (categories or
      themes, series, makers, scales, platforms, authors), Collections and Tags offers spreadsheet, CSV and JSON,
      and an **Include their entries** switch that looks and works like a switch. The files hold only that
      section's rows, with its own columns (a statue's maker and scale, a book's author and ISBN...).
- [ ] Each row's Export (a list value, a collection or a tag) exports just its entries.
- [ ] On phones the Export icon sits at the end of the title's row.
- [ ] Every entry page's Export button: the spreadsheet has its images on a second sheet; CSV and JSON link them.
- [ ] **Images page** Export lists the images' data with a link to each, not the files.
- [ ] Spreadsheets open in Excel, Numbers, LibreOffice and Google Sheets without a repair prompt: a teal header,
      filters, stripes, Chase rows marked, text wrapped (no overflowing Tags or Images), one "Open" link per image.
- [ ] With **Include their entries**, each row folds open (the + in the margin, also in LibreOffice) to show its
      entries underneath.
- [ ] Downloads work in the demo too.
