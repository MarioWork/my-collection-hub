import { ArrowDown, ArrowUp } from 'lucide-react';
import { useRef, type RefObject } from 'react';
import { SectionMoveUtil, type SectionUtil } from '@app-types/utility';
import DisabledReason from '@components/DisabledReason';
import IconButton from '@components/IconButton';
import { Switch } from '@components/ui/switch';
import { reasonWhen } from '@utils/disabledReasonUtils';
import { SECTION_ICONS } from '@utils/navigationUtils';
import { SECTION_LABELS } from '@utils/sectionUtils';

type Props = {
  section: SectionUtil;
  isShown: boolean;
  isFirst: boolean;
  isLast: boolean;
  // The only section still shown: its switch stays on.
  isLastShown: boolean;
  onShowChange: (section: SectionUtil, isShown: boolean) => void;
  // Moves the row and renders the new order before returning, so focus can follow the row.
  onMove: (section: SectionUtil, direction: SectionMoveUtil) => void;
};

const LAST_SHOWN_REASON = 'At least one section stays shown.';
const FIRST_REASON = 'Already first.';
const LAST_REASON = 'Already last.';

// One section: its name, a switch to show or hide it, and buttons to move it up or down (clicks and keys, never a
// drag: WCAG 2.2 dragging movements). The pressed button keeps the focus as its row moves.
function SectionPreferenceRow({ section, isShown, isFirst, isLast, isLastShown, onShowChange, onMove }: Props) {
  const upButton = useRef<HTMLButtonElement>(null);
  const downButton = useRef<HTMLButtonElement>(null);
  const label = SECTION_LABELS[section];
  const Icon = SECTION_ICONS[section];
  const switchId = `section-shown-${section}`;

  const move = (direction: SectionMoveUtil, button: RefObject<HTMLButtonElement | null>) => {
    onMove(section, direction);
    button.current?.focus();
  };

  return (
    <li className="flex items-center gap-3 py-2">
      <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
      <label htmlFor={switchId} className="min-w-0 flex-1 text-sm font-medium">
        {label}
      </label>
      <DisabledReason reason={reasonWhen(isLastShown, LAST_SHOWN_REASON)} mode="wrapper">
        <Switch
          id={switchId}
          aria-label={`Show ${label}`}
          checked={isShown}
          disabled={isLastShown}
          onCheckedChange={(isChecked) => onShowChange(section, isChecked)}
        />
      </DisabledReason>
      <div className="flex gap-1">
        <IconButton
          ref={upButton}
          variant="ghost"
          size="sm"
          aria-label={`Move ${label} up`}
          disabled={isFirst}
          disabledReason={reasonWhen(isFirst, FIRST_REASON)}
          onClick={() => move(SectionMoveUtil.UP, upButton)}
        >
          <ArrowUp aria-hidden="true" />
        </IconButton>
        <IconButton
          ref={downButton}
          variant="ghost"
          size="sm"
          aria-label={`Move ${label} down`}
          disabled={isLast}
          disabledReason={reasonWhen(isLast, LAST_REASON)}
          onClick={() => move(SectionMoveUtil.DOWN, downButton)}
        >
          <ArrowDown aria-hidden="true" />
        </IconButton>
      </div>
    </li>
  );
}

export default SectionPreferenceRow;
