# Six fixed sections, defined in code

Decided 2026-11-23 (issues #58 and #59). The app grows from a Funko tracker into MyCollectionHub: one person's
collections of Funko Pops, statues, books, media (films, games, music) and Lego. Each of these is a **section**, and
there were exactly five (six since issue #128, below), defined in code (a Postgres enum and one constant on each side).
The user cannot add, rename or remove one; a new section is a code change with its own migration.

How the data is shaped:

- **Entries: shared fields plus one details table per section.** Every thing collected is an entry, in one shared
  `entries` table with what all sections have (section, name, category, images). What only one section has (a funko's
  number, series, chase and exclusive; a book's author; a statue's maker and scale) lives in that section's details
  table. Funko keeps its required fields (series, number); in the new sections only the name is required.
- **Collections, categories, series and tags are per section.** Names are unique within a section, not app-wide (Funko
  and Statues can both have "Marvel"). Every section has its own "Owned" (its default) and "Wishlist", inserted by
  migration. An item only goes in a collection of its entry's section, and a tag only on an item of the same section.
  Items (the user's copies) stay as they are.
- **Managed lists live on each section's Configurations page.** Makers, scales, authors, platforms, series and
  categories are edited there, per section. Deleting a value that entries still use is refused (409, in words), as
  deleting a used series or category already is.
- **No barcode scanner and no barcodes** in any section: the Funko scanner and the funko barcode went with issue
  #65. Entry is by hand. Follow-up (issue #132): a funko has an optional barcode again, typed or read by a camera
  button beside its field. It only fills the field: no lookup, no scan-first add, and no other section has one.
- The global Home becomes an overview (a card per section, recent adds, search across everything) with no Add of its
  own; adding happens inside a section. Follow-up (issue #97): every section has its own home too (its totals, search,
  recent adds, collections and category bars, and its Add), the same parts in every section.

The API names a section with `section` (`FUNKO`, `STATUES`, `BOOKS`, `MEDIA`, `LEGO`) on list and create requests and
answered Funko when it was absent, so the existing Funko screens kept working while the rest was built. Follow-up
(issue #102): with every section live, that default is gone. `section` is required on every request that takes one
(lists, create bodies, `/stats`, `/suggest`, the per-section exports); without it the API answers 400 in words.

Follow-up (issue #128, decided 2026-11-24): **Games** became a sixth section, split out of Media. Games have a genre
(the section's categories), a platform (the managed list, moved from Media), a format (disc, cartridge or digital
code) and a year; Media keeps films, TV series and music, with no game type, game formats or platform. `GAMES` sits
after `MEDIA` in the enum, and the default section order is Funko, Statues, Media, Games, Lego, Books. The data was
example data, so the split moved no rows: the seeds put the games in their own section.

## Considered Options

- **Sections the user creates (a `sections` table)**: rejected. Each section has its own fields, forms and lists, so a
  new one needs code anyway; a table would only add rows the code must already know about.
- **One table per section with every field repeated**: rejected. Search, recent adds and images work on every entry the
  same way, and would have to be written five times.
- **One wide table, or a JSON column, for the per-section fields**: rejected. It loses the database's own checks
  (required fields, foreign keys to makers, series and authors) that the details tables keep.
- **App-wide collections, categories and tags**: rejected. "Owned" for books and "Owned" for funkos are different
  shelves, and a Funko category means nothing to a book.
