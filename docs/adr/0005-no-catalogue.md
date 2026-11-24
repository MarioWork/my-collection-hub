# No catalogue: every entry lives in a collection

Decided 2026-11-24 by Mario (issue #91). Supersedes what is left of the catalogue in `0001-shared-catalogue-own-collections.md`
(already superseded by `0003-single-user.md` for the sharing part).

The catalogue existed so several users could share one funko each of them owned. With one user it only
left a second list to keep in step: entries "in no collection" that nobody owned or wanted, and a separate All items
page of copies next to it. Now an entry exists only while it has at least one item (copy) in a collection of its
section.

- **Create** takes the collections the new entry goes in (at least one, all of its section; the section's default,
  Owned, is ticked by default) and saves the entry and one item per collection together, or nothing, each item
  with the copy's facts (quantity, condition, price, tags...) typed on the Add page.
- **The last copy** cannot be removed or deleted with its collection: the API refuses with `409 LAST_COPY`, naming the
  entry, and the user deletes the entry itself (with its images) instead. Moving a copy to another collection keeps it.
  Deleting a collection that holds some entries' last copies needs `force=true`, which deletes those entries too.
- **Owned and Wishlist are built in**: every section's two collections from the migrations are part of the app and
  can never be deleted (409 `BUILT_IN_COLLECTION`), so a section always has somewhere for a new entry to go. They
  can still be renamed.
- **One list per section**, named after its entries (Funkos, Statues, Titles, Sets, Books): one card per entry, with
  a collection filter. There is no list of copies across collections.

The database does not enforce the rule (a check across rows would need a trigger); the API does, and every removal
locks the entry rows it checks first, so two removals of an entry's last two copies at once cannot both pass.

## Considered Options

- **Keep the catalogue, hide entries in no collection**: rejected. The orphans would still exist, still need a page to
  find them, and still need to be explained.
- **Delete the entry automatically with its last copy**: rejected. Removing a copy from a list should never silently
  delete the entry and its images; the user is asked instead.
- **A database trigger for the rule**: rejected for now. One user and one API make the service checks enough, and the
  example data is reset rather than migrated.
