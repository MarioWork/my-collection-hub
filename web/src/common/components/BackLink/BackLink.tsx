import type { MouseEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router';
import LinkButton from '@components/LinkButton';

type Props = {
  // Where the link points: the list the page belongs to, used when nothing is behind it (a shared link, a fresh tab).
  fallbackTo: string;
};

const PREVIOUS_PAGE = -1;
// A fresh tab or an installed app opened straight on this page has nothing behind it.
const MIN_HISTORY_WITH_PREVIOUS = 2;

// The detail pages' Back, a tile like the sections below it. It is a real link to the list (middle-click and "open in
// new tab" work); a plain click goes back to wherever the page was opened from, like the browser's Back.
function BackLink({ fallbackTo }: Props) {
  const navigate = useNavigate();

  const goBack = (event: MouseEvent<HTMLElement>) => {
    const hasPrevious = window.history.length >= MIN_HISTORY_WITH_PREVIOUS;
    const isPlainClick = !event.metaKey && !event.ctrlKey && !event.shiftKey && event.button === 0;

    if (!hasPrevious || !isPlainClick) return;

    event.preventDefault();
    void navigate(PREVIOUS_PAGE);
  };

  return (
    <LinkButton to={fallbackTo} variant="outline" size="lg" className="self-start rounded-xl bg-card" onClick={goBack}>
      <ArrowLeft data-icon="inline-start" aria-hidden="true" />
      Back
    </LinkButton>
  );
}

export default BackLink;
