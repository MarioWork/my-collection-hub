import { Camera, Check, RotateCcw } from 'lucide-react';
import { Button } from '@components/ui/button';

type Props = {
  hasShot: boolean;
  canTake: boolean;
  // The batch holds as many images as it takes.
  isFull: boolean;
  usedCount: number;
  onTake: () => void;
  onRetake: () => void;
  onUse: () => void;
  onDone: () => void;
};

type ShotButtonsProps = Pick<Props, 'onRetake' | 'onUse'>;

type LiveButtonsProps = Pick<Props, 'canTake' | 'onTake' | 'onDone'>;

const FULL_MESSAGE = 'That is the most images at once. Upload these, or remove one to take another.';

function usedMessage(usedCount: number): string {
  return usedCount === 1 ? '1 image added' : `${usedCount} images added`;
}

function ShotButtons({ onRetake, onUse }: ShotButtonsProps) {
  return (
    <div className="flex justify-end gap-2">
      <Button type="button" variant="outline" onClick={onRetake}>
        <RotateCcw data-icon="inline-start" aria-hidden="true" />
        Retake
      </Button>
      <Button type="button" onClick={onUse}>
        <Check data-icon="inline-start" aria-hidden="true" />
        Use image
      </Button>
    </div>
  );
}

function LiveButtons({ canTake, onTake, onDone }: LiveButtonsProps) {
  return (
    <div className="flex justify-end gap-2">
      <Button type="button" variant="outline" onClick={onDone}>
        Done
      </Button>
      <Button type="button" disabled={!canTake} onClick={onTake}>
        <Camera data-icon="inline-start" aria-hidden="true" />
        Take image
      </Button>
    </div>
  );
}

// Under the camera: Take image and Done while it is live, Retake and Use image once a shot waits, and how many
// images were added so far (announced as they are).
function CameraControls({ hasShot, canTake, isFull, usedCount, onTake, onRetake, onUse, onDone }: Props) {
  const hasUsedAny = usedCount > 0;

  return (
    <div className="flex flex-col gap-2">
      <p role="status" className="text-sm text-muted-foreground">
        {hasUsedAny ? usedMessage(usedCount) : null}
        {isFull && !hasShot ? ` ${FULL_MESSAGE}` : null}
      </p>
      {hasShot ? (
        <ShotButtons onRetake={onRetake} onUse={onUse} />
      ) : (
        <LiveButtons canTake={canTake} onTake={onTake} onDone={onDone} />
      )}
    </div>
  );
}

export default CameraControls;
