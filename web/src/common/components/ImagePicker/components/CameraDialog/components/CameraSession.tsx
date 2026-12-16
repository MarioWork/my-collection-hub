import { useState } from 'react';
import InlineAlert from '@components/InlineAlert';
import { Spinner } from '@components/ui/spinner';
import { CameraStateUtil, useCamera } from '../../../hooks/useCamera';
import CameraControls from './CameraControls';

type Props = {
  remaining: number;
  onUse: (file: File) => void;
  onDone: () => void;
};

// A shot waiting for Retake or Use image, with the preview made from it.
type Shot = {
  file: File;
  previewUrl: string;
};

const STATE_MESSAGES: Partial<Record<CameraStateUtil, string>> = {
  [CameraStateUtil.DENIED]:
    'Camera access was refused. Allow it in the browser settings (iPhone: Settings › Apps › Safari › Camera), or choose images instead.',
  [CameraStateUtil.NO_CAMERA]: 'No camera found on this device. Choose images instead.',
  [CameraStateUtil.INSECURE]: 'The camera only works over HTTPS. Open the app through its https:// address.',
  [CameraStateUtil.FAILED]: 'The camera could not start. Close this and try again.',
};

const SHOT_ALT = 'The image just taken';

// The live camera, or the shot just taken over it (the stream keeps running, so Retake is instant).
function CameraSession({ remaining, onUse, onDone }: Props) {
  const { videoRef, state, capture } = useCamera();
  const [shot, setShot] = useState<Shot | null>(null);
  const [usedCount, setUsedCount] = useState(0);
  const message = STATE_MESSAGES[state];
  const isStarting = state === CameraStateUtil.STARTING;

  const take = async () => {
    const file = await capture();

    if (file) setShot({ file, previewUrl: URL.createObjectURL(file) });
  };

  const discardShot = () => {
    if (shot) URL.revokeObjectURL(shot.previewUrl);
    setShot(null);
  };

  const useShot = () => {
    if (!shot) return;

    onUse(shot.file);
    setUsedCount((count) => count + 1);
    discardShot();
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="relative flex max-h-[60dvh] min-h-48 items-center justify-center overflow-hidden rounded-2xl bg-media">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="max-h-[60dvh] w-full object-contain"
          aria-label="Camera preview"
        />
        {shot ? (
          <img src={shot.previewUrl} alt={SHOT_ALT} className="absolute inset-0 size-full bg-media object-contain" />
        ) : null}
        {isStarting ? (
          <div className="absolute inset-0 flex items-center justify-center text-media-foreground">
            <Spinner className="size-8" />
          </div>
        ) : null}
      </div>
      {message ? <InlineAlert tone="info">{message}</InlineAlert> : null}
      <CameraControls
        hasShot={shot !== null}
        canTake={state === CameraStateUtil.READY && remaining > 0}
        isFull={remaining === 0}
        usedCount={usedCount}
        onTake={() => void take()}
        onRetake={discardShot}
        onUse={useShot}
        onDone={onDone}
      />
    </div>
  );
}

export default CameraSession;
