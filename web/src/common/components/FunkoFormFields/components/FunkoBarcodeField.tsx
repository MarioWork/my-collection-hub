import { useState } from 'react';
import { ScanBarcode } from 'lucide-react';
import { Controller, type Control } from 'react-hook-form';
import BarcodeScanner from '@components/BarcodeScanner';
import IconButton from '@components/IconButton';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@components/ui/field';
import { Input } from '@components/ui/input';
import type { FunkoFormValues } from '../funkoFormUtils';

type Props = {
  control: Control<FunkoFormValues>;
  id: string;
};

type ScanDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onDetected: (barcode: string) => void;
};

const SCAN_LABEL = 'Scan barcode';

// The camera opens only while the dialog is: closing it stops the stream.
function ScanDialog({ isOpen, onOpenChange, onDetected }: ScanDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{SCAN_LABEL}</DialogTitle>
          <DialogDescription>The code fills the Barcode field. Nothing is looked up.</DialogDescription>
        </DialogHeader>
        {isOpen ? <BarcodeScanner onDetected={onDetected} /> : null}
      </DialogContent>
    </Dialog>
  );
}

// The box's barcode: typed, or read with the camera button beside it.
function FunkoBarcodeField({ control, id }: Props) {
  const [isScanning, setIsScanning] = useState(false);

  return (
    <Controller
      control={control}
      name="barcode"
      render={({ field, fieldState }) => {
        const fillFromCamera = (barcode: string) => {
          field.onChange(barcode);
          setIsScanning(false);
        };

        return (
          <Field data-invalid={fieldState.invalid || undefined}>
            <FieldLabel htmlFor={id}>Barcode (optional)</FieldLabel>
            <div className="flex gap-2">
              <Input
                {...field}
                id={id}
                inputMode="numeric"
                autoComplete="off"
                placeholder="889698…"
                aria-invalid={fieldState.invalid || undefined}
                aria-describedby={fieldState.error ? `${id}-error` : undefined}
              />
              <IconButton variant="outline" aria-label={SCAN_LABEL} onClick={() => setIsScanning(true)}>
                <ScanBarcode aria-hidden="true" />
              </IconButton>
            </div>
            <FieldError id={`${id}-error`} errors={fieldState.error ? [fieldState.error] : undefined} />
            <ScanDialog isOpen={isScanning} onOpenChange={setIsScanning} onDetected={fillFromCamera} />
          </Field>
        );
      }}
    />
  );
}

export default FunkoBarcodeField;
