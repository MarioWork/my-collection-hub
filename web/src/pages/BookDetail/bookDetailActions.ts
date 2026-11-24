import type { ActionFunctionArgs } from 'react-router';
import { SectionUtil } from '@app-types/utility';
import { sectionRoutesPaths } from '@application/routes/routesUtils';
import bookService from '@services/bookService/bookService';
import { deleteEntry, entryImageAction, entryImagesAction, entryMembershipAction } from '@utils/entryRouteActions';

const BOOKS_PATHS = sectionRoutesPaths(SectionUtil.BOOKS);

// DELETE /books/:bookId, with `force` (out of its collections too). Success leaves the page, unless asked to stay.
export const deleteBookAction = (args: ActionFunctionArgs) =>
  deleteEntry(args, bookService.deleteBook, BOOKS_PATHS.entries.BASE);

// The actions every entry page shares: collection membership, adding and reordering images, rotating or removing one.
export const membershipAction = entryMembershipAction;
export const imagesAction = entryImagesAction;
export const imageAction = entryImageAction;
