import type { ReactNode } from 'react';
import type { BookDetailApiModel } from '@app-types/models';
import { BOOK_FORMAT_LABELS } from '@app-types/utility';
import EntrySummary from '@components/EntrySummary';
import SpecRow from '@components/SpecRow';
import { bookSeriesLine } from '@utils/bookUtils';
import { formatDateTime } from '@utils/dateUtils';
import { labelOrDash, nameOrDash, NOT_SET } from '@utils/summaryUtils';

type Props = {
  book: BookDetailApiModel;
  // Beside the name: the Owned / Wishlist icons, Edit and Delete.
  actions: ReactNode;
};

const TITLE_ID = 'book-title';

// The book at a glance: its name and the actions, then its category, author, series and volume, format, ISBN and when
// it was added.
function BookSummary({ book, actions }: Props) {
  return (
    <EntrySummary titleId={TITLE_ID} name={book.name} actions={actions}>
      <SpecRow label="Category">{nameOrDash(book.category)}</SpecRow>
      <SpecRow label="Author">{nameOrDash(book.author)}</SpecRow>
      <SpecRow label="Series">{bookSeriesLine(book) ?? NOT_SET}</SpecRow>
      <SpecRow label="Book format">{labelOrDash(book.format, BOOK_FORMAT_LABELS)}</SpecRow>
      <SpecRow label="ISBN">{book.isbn ?? NOT_SET}</SpecRow>
      <SpecRow label="Added">{formatDateTime(book.createdAt)}</SpecRow>
    </EntrySummary>
  );
}

export default BookSummary;
