# MyCollectionHub

A tracker for one person's collections, split into six sections of equal standing: Funko, Statues, Books, Media,
Games and Lego. What exists in each, which lists it is in, and where each copy is stored.

## Language

### Sections

**Section**:
One kind of thing collected: Funko, Statues, Books, Media, Games or Lego. There are exactly these six; the user cannot
add, rename or remove one. Every entry, category, series, collection and tag belongs to exactly one section.
_Avoid_: Category, type, area, hub

**Entry**:
One thing the user collects in a section: a funko, a statue, a book, a title (a film, series or album), a game, a Lego
set. It exists only while it has at least one item in a collection; owning two copies is still one entry. Every entry
has a name; the rest of its facts depend on its section. A section's list of its entries is named after them (Funkos,
Statues, Books, Titles, Games, Sets).
_Avoid_: Product, record, catalogue, catalog item, item

**Code**:
What tells an entry apart within its section, beside its name: a funko's number, a Lego set's set number, a book's
ISBN. Statues and titles have none. The Images page titles each entry with it ("Titanic · Set 10294-1").
_Avoid_: Identifier, entry number, SKU

### Shared by every section

**Category**:
A grouping of entries within one section, such as "Pop! Marvel" for funkos (Funko's own line printed on the box) or
"Fantasy" for books. Lego calls its categories themes. Every funko has exactly one; in the other sections it is
optional. Two sections can each have a category of the same name.
_Avoid_: Line, franchise, collection

**Series**:
In Funko, the show, film or game a funko comes from, such as "Spider-Man: No Way Home" (category "Pop! Marvel"); every
funko has exactly one, so a series funkos still use cannot be deleted. In Books, a run of books, such as "Discworld";
a book may have none. The other sections have no series. A series belongs to one section.
_Avoid_: Show, franchise, category

**Managed list**:
A section's own list of names its entries pick from (categories, series, makers, scales, platforms, authors), edited on
the section's Configurations page. Names are unique within the list; a value entries still use cannot be deleted.
_Avoid_: Lookup, dropdown values, taxonomy

**Image**:
A picture of an entry, of any section, taken by the user. An entry can have several, in a chosen order; the first is
its main image.
_Avoid_: Photo, picture

### The funko

**Funko**:
An entry of the Funko section: one figure as Funko made it. Owning two of them is still one funko. It needs a name,
a number, a category and a series; its type starts as a regular Pop.
_Avoid_: Pop, figure, product

**Number**:
The number printed on a funko's box, as text ("01", "1300", "SE"). It repeats across categories, so it does not name a
funko on its own.
_Avoid_: ID, box number

**Type**:
A funko's kind: a regular Pop, a Deluxe, a Ride, a Soda, a Bitty Pop, and so on. Only funkos have one.
_Avoid_: Format, style, media type (that is a title's)

**Variant**:
A special version of a funko, such as a chase, glow-in-the-dark or flocked one. A variant is its own funko.
_Avoid_: Edition, version. Never use it for the sizes an image is kept in.

**Chase**:
A rare variant, shipped in small numbers next to the regular funko.
_Avoid_: Rare, limited

**Exclusive**:
The store or event a funko was sold through only, such as "SDCC 2024" or "Hot Topic". None means a regular release.
_Avoid_: Sticker, retailer

**Barcode**:
The UPC or EAN code printed on a funko's box, kept as digits only. Typed, or read with the camera; never looked up.
Not unique: a chase often shares its regular funko's box.
_Avoid_: UPC, EAN, code

### The statue

**Statue**:
An entry of the Statues section: one statue as its maker sells it. Only its name is required.
_Avoid_: Figure, bust, model

**Maker**:
Who made a statue, such as "Sideshow" or "Prime 1 Studio". A managed list of the Statues section.
_Avoid_: Brand, manufacturer, studio

**Scale**:
How big a statue is next to the real thing, such as "1:4" or "1:6". A managed list of the Statues section.
_Avoid_: Size, ratio

### The book

**Book**:
An entry of the Books section: one edition of a book, comic or manga volume. Only its name is required.
_Avoid_: Title (that is a Media entry), publication, volume

**Author**:
Who wrote a book, such as "Terry Pratchett". A managed list of the Books section.
_Avoid_: Writer, creator

**ISBN**:
The number printed on a book that tells its edition apart. Two books never share one; typed with or without hyphens,
it is the same number.
_Avoid_: Barcode, EAN

**Book format**:
What kind of book it is: hardcover, paperback, comic or manga. A fixed choice, not a managed list.
_Avoid_: Format alone (that is a title's), binding, type

**Volume number**:
Where a book sits in its series: 1 for the first.
_Avoid_: Issue, number, tome

### The media

**Title**:
An entry of the Media section: one film, TV series or album as it was released. Only its name is required. Owning
two copies of it is still one title.
_Avoid_: Media item, item, movie (for any title), release

**Media type**:
What a title is: a movie, a TV series or music (a game is its own section's entry). A fixed choice, not a managed list.
_Avoid_: Type alone (that is a funko's kind), genre, kind

**Format**:
What a title comes on: DVD, Blu-ray, 4K, CD or vinyl. A fixed choice, not a managed list.
_Avoid_: Medium, edition, version

**Year**:
The year a title, a game or a Lego set was released.
_Avoid_: Date, release date

### The game

**Game**:
An entry of the Games section: one video game as it was released for one platform. Only its name is required. Owning
two copies of it is still one game.
_Avoid_: Title (that is a Media entry), item, release

**Genre**:
What the Games section calls its categories: the kind of game, such as "RPG" or "Platformer".
_Avoid_: Category (on screen in Games), type, kind

**Platform**:
What a game runs on, such as "PlayStation 5" or "Switch". A managed list of the Games section.
_Avoid_: Console, system, device

**Game format**:
What a game comes on: disc, cartridge or digital code. A fixed choice, not a managed list.
_Avoid_: Format alone (that is a title's), medium, edition

### The Lego set

**Set**:
An entry of the Lego section: one boxed LEGO set as LEGO sells it. Only its name is required; it may also have a
set number, a piece count and a year.
_Avoid_: Kit, model, build

**Set number**:
The number LEGO prints on a set's box, such as "75192" or "10294-1", kept as typed. Optional, but two sets never share
one.
_Avoid_: Set ID, item number, SKU

**Theme**:
What the Lego section calls its categories: LEGO's own product line, such as "Star Wars" or "Icons". In code and the
API it is the set's category.
_Avoid_: Line, series (a series is something else)

### The lists

**Collection**:
A list within one section, such as "Owned" or "Wishlist". It holds only that section's entries; every entry is in at
least one, and can be in many.
_Avoid_: List, shelf, category, catalogue

**Default collection**:
The collection a section's new entries go into unless the user picks another. "Owned" from the start; every section
has exactly one, chosen on its Configurations page ("New entries go into").
_Avoid_: Main list, primary

**Item**:
The user's copy of one entry inside one collection, with its quantity, condition, price, date, notes and tags.
_Avoid_: Entry, ownership

**Last copy**:
An entry's only item. It cannot be removed on its own: removing it means deleting the entry, with its images.
_Avoid_: Last item, orphan

**Quantity**:
How many of the same entry an item holds. Doubles raise the quantity; they never make a second item.
_Avoid_: Count, copies

**Condition**:
The state of what the user has, in its section's own words: Funko and Statues mint in box, box damaged or out of box;
Books new, like new, good or worn; Media sealed, like new, good or scratched; Games sealed, complete in box or disc or
cartridge only; Lego sealed, complete or incomplete.
An item only takes a condition of its entry's section. Empty on an item not bought yet.
_Avoid_: Grade, state

**Tag**:
A label on items of one section, mainly the storage box ("Box 3"). An item can have many.
_Avoid_: Label, box, location

### People and sign-in

**User**:
The one person who signs in. There is only ever one.
_Avoid_: Account, member, admin

**Username**:
The name a user signs in with.
_Avoid_: Login, email, handle

**Password**:
One way to sign in. At least 15 characters and not a common one.
_Avoid_: PIN, passphrase

**Passkey**:
The other way to sign in. Tied to the app's host name, so changing that name makes every passkey useless.
_Avoid_: Login, key

**Recent sign-in**:
The user proved it's them within the last 10 minutes, with a passkey or their password. Only risky actions need one: changing passkeys or the password.
_Avoid_: Reauth, fresh sign-in, re-login

**Setup link**:
A one-time link, printed by the server, that lets the user sign in for the first time, or after being locked out.
_Avoid_: Invite, reset link
