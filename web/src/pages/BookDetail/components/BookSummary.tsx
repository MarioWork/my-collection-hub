import type { ReactNode } from 'react';
import type { BookDetailApiModel, NamedApiModel } from '@app-types/models';
import { BOOK_FORMAT_LABELS } from '@app-types/utility';
import { Separator } from '@components/ui/separator';
import { bookSeriesLine } from '@utils/bookUtils';
import { formatDateTime } from '@utils/dateUtils';

type Props = {
  book: BookDetailApiModel;
  // Beside the name: the Owned / Wishlist icons, Edit and Delete.
  actions: ReactNode;
};

type RowProps = {
  label: string;
  children: ReactNode;
};

const TITLE_ID = 'book-title';
// What an empty optional fact reads as.
const NOT_SET = '—';

function SpecRow({ label, children }: RowProps) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

function nameOrDash(row: NamedApiModel | null): string {
  return row?.name ?? NOT_SET;
}

// The book at a glance, in one tile: the page's one h1 and the actions, then its category, author, series and volume,
// format, ISBN and when it was added.
function BookSummary({ book, actions }: Props) {
  return (
    <section aria-labelledby={TITLE_ID} className="flex flex-col gap-4 rounded-xl border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <h1 id={TITLE_ID} className="text-2xl font-semibold tracking-tight text-balance lg:text-3xl">
          {book.name}
        </h1>
        <div className="flex shrink-0 items-center gap-1">{actions}</div>
      </div>
      <Separator />
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
        <SpecRow label="Category">{nameOrDash(book.category)}</SpecRow>
        <SpecRow label="Author">{nameOrDash(book.author)}</SpecRow>
        <SpecRow label="Series">{bookSeriesLine(book) ?? NOT_SET}</SpecRow>
        <SpecRow label="Format">{book.format ? BOOK_FORMAT_LABELS[book.format] : NOT_SET}</SpecRow>
        <SpecRow label="ISBN">{book.isbn ?? NOT_SET}</SpecRow>
        <SpecRow label="Added">{formatDateTime(book.createdAt)}</SpecRow>
      </dl>
    </section>
  );
}

export default BookSummary;
