# Back to one user

Supersedes ADR 0001 and the multi-user parts of ADR 0002 (decided 2026-11-23, issue #54).

The app opened to a few users with roles, read-only accounts, submissions, review, merge and notifications. In use it is still one person's collection, and all of that machinery cost more than it gave. So the app has one user again: the catalogue, the collections, the items and the tags are simply the app's, with no owner column and no "is this yours?" checks.

What stays from ADR 0002: the user signs in with a passkey or a username and password (15+ characters, the common list refused, argon2id, rate limited, no lockout), and changing a passkey or the password needs a recent sign-in. What goes: admin-made users and temporary passwords. The setup link (first run and `yarn auth:reset`) is the only way a user row gets a way in.

The migrations were squashed into one fresh `init`: the old ones existed to move data between multi-user shapes, and nothing needs that history.

## Considered Options

- **Keep the user id on collections, items and tags**: rejected, it guards against a second user who will never exist, and every module carried it.
- **Revert the multi-user pull requests one by one**: rejected, the later split of the api into one folder per job (issue #51) moved every file they touched.
- **One new migration that drops the old tables and columns**: rejected for a fresh `init`, since the database could be reset; the old triggers and partial indexes are gone for good instead of dropped by hand.
