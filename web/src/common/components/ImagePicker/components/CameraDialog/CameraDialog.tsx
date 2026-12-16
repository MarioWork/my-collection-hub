import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@components/ui/dialog';
import CameraSession from './components/CameraSession';

type Props = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  // How many more images the batch takes.
  remaining: number;
  onUse: (file: File) => void;
};

const TITLE = 'Take images';

// The in-app camera. The session (and with it the camera) exists only while the dialog is open.
function CameraDialog({ isOpen, onOpenChange, remaining, onUse }: Props) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{TITLE}</DialogTitle>
          <DialogDescription>
            Take one, then keep it or try again. Each one you keep joins the images.
          </DialogDescription>
        </DialogHeader>
        {isOpen ? <CameraSession remaining={remaining} onUse={onUse} onDone={() => onOpenChange(false)} /> : null}
      </DialogContent>
    </Dialog>
  );
}

export default CameraDialog;
