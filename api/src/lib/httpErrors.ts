import { AppError } from './errors.ts';

type HttpErrorOptions = { code: string; statusCode: number; cause?: unknown };

// An AppError the HTTP error handler can answer directly: its status and `{ code, message }` go to the client.
export class HttpError extends AppError {
  readonly statusCode: number;

  constructor(message: string, options: HttpErrorOptions) {
    super(message, { code: options.code, cause: options.cause });
    this.statusCode = options.statusCode;
  }
}

export class NotFoundError extends HttpError {
  constructor(entity: string, id: string | number) {
    super(`${entity} ${id} not found`, { code: 'NOT_FOUND', statusCode: 404 });
  }
}

// `existingId` points the client at the record that already holds the value (a duplicate record).
export class ConflictError extends HttpError {
  readonly existingId: number | undefined;

  constructor(message: string, existingId?: number) {
    super(message, { code: 'CONFLICT', statusCode: 409 });
    this.existingId = existingId;
  }
}

// Something still in use, such as an entry in collections: deleting it needs `force`.
export class InCollectionsError extends HttpError {
  constructor(message: string) {
    super(message, { code: 'IN_COLLECTIONS', statusCode: 409 });
  }
}

// Removing a copy that is its entry's last one (an entry only exists while it has a copy, ADR 0005). `entries` names
// the entries that would be left without one (their ids go out as `entryIds` too), so the client can offer to
// delete them instead without reading the message.
export class LastCopyError extends HttpError {
  readonly entries: { id: number; name: string }[];

  constructor(message: string, entries: { id: number; name: string }[]) {
    super(message, { code: 'LAST_COPY', statusCode: 409 });
    this.entries = entries;
  }
}

// Deleting a section's Owned or Wishlist: they are part of the app (ADR 0005).
export class BuiltInCollectionError extends HttpError {
  constructor(message: string) {
    super(message, { code: 'BUILT_IN_COLLECTION', statusCode: 409 });
  }
}

export class BadRequestError extends HttpError {
  constructor(message: string, options: { cause?: unknown } = {}) {
    super(message, { code: 'VALIDATION_ERROR', statusCode: 400, cause: options.cause });
  }
}

export class PayloadTooLargeError extends HttpError {
  constructor(message: string) {
    super(message, { code: 'PAYLOAD_TOO_LARGE', statusCode: 413 });
  }
}

export class ServiceUnavailableError extends HttpError {
  constructor(message: string, options: { code: string; cause?: unknown }) {
    super(message, { code: options.code, statusCode: 503, cause: options.cause });
  }
}

// Not signed in, or a sign-in attempt that failed. `code` tells the web app which one.
export class UnauthorizedError extends HttpError {
  constructor(message: string, code = 'UNAUTHORIZED') {
    super(message, { code, statusCode: 401 });
  }
}

// Signed in, but this request is not allowed (a cross-site write, a step that needs a fresh sign-in).
export class ForbiddenError extends HttpError {
  constructor(message: string, code = 'FORBIDDEN') {
    super(message, { code, statusCode: 403 });
  }
}
