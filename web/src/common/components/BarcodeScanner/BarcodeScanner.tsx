import { Flashlight, FlashlightOff } from 'lucide-react';
import IconButton from '@components/IconButton';
import InlineAlert from '@components/InlineAlert';
import { Spinner } from '@components/ui/spinner';
import { ScannerStateUtil, useBarcodeScanner } from './hooks/useBarcodeScanner';

type Props = {
  onDetected: (barcode: string) => void;
};

type TorchButtonProps = {
  isTorchOn: boolean;
  onToggle: () => void;
};

const STATE_MESSAGES: Partial<Record<ScannerStateUtil, string>> = {
  [ScannerStateUtil.DENIED]:
    'Camera access was refused. Allow it in the browser settings (iPhone: Settings › Apps › Safari › Camera), or type the code.',
  [ScannerStateUtil.NO_CAMERA]: 'No camera found on this device. Type the code instead.',
  [ScannerStateUtil.INSECURE]:
    'The camera only works over HTTPS. Open the app through its https:// address, or type the code.',
  [ScannerStateUtil.FAILED]: 'The scanner could not start. Close it and try again, or type the code.',
};

// The read window and the line across it, over the video while it scans.
function ViewfinderFrame() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div className="absolute inset-x-[10%] top-[35%] h-[30%] rounded-lg border-2 border-media-foreground/90 shadow-viewfinder" />
      <div className="absolute inset-x-[12%] top-1/2 h-0.5 bg-primary/90 motion-safe:animate-pulse" />
    </div>
  );
}

function TorchButton({ isTorchOn, onToggle }: TorchButtonProps) {
  return (
    <IconButton
      variant="secondary"
      size="lg"
      aria-label={isTorchOn ? 'Turn torch off' : 'Turn torch on'}
      aria-pressed={isTorchOn}
      className="absolute right-3 bottom-3"
      onClick={onToggle}
    >
      {isTorchOn ? <FlashlightOff aria-hidden="true" /> : <Flashlight aria-hidden="true" />}
    </IconButton>
  );
}

// The camera, reading a box's barcode while it is shown; a torch when the phone has one. Reads are local only:
// the code goes to `onDetected`, nothing is looked up.
function BarcodeScanner({ onDetected }: Props) {
  const { videoRef, state, hasTorch, isTorchOn, toggleTorch } = useBarcodeScanner({ onDetected });
  const message = STATE_MESSAGES[state];
  const isScanning = state === ScannerStateUtil.SCANNING;
  const isStarting = state === ScannerStateUtil.STARTING;

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-3/4 w-full overflow-hidden rounded-2xl bg-media sm:aspect-video">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="size-full object-cover"
          aria-label="Camera preview"
        />
        {isScanning ? <ViewfinderFrame /> : null}
        {isStarting ? (
          <div className="absolute inset-0 flex items-center justify-center text-media-foreground">
            <Spinner className="size-8" />
          </div>
        ) : null}
        {hasTorch ? <TorchButton isTorchOn={isTorchOn} onToggle={() => void toggleTorch()} /> : null}
      </div>
      {isScanning ? (
        <p className="text-center text-sm text-muted-foreground">
          Hold the barcode about 20 cm away. If it looks blurry, move back a little.
        </p>
      ) : null}
      {message ? <InlineAlert tone="info">{message}</InlineAlert> : null}
    </div>
  );
}

export default BarcodeScanner;
