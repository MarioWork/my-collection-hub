// A funko box's barcode (UPC-A, EAN-13, EAN-8 or GTIN-14) is kept as digits only, so "0 89698 12345 6" and
// "089698123456" are the same box. Keep in step with api/src/modules/funkos/basics/basics.barcode.ts.
const SEPARATORS = /[\s-]/g;

export const FUNKO_BARCODE_PATTERN = /^\d{8,14}$/;

export function normalizeFunkoBarcode(value: string): string {
  return value.replace(SEPARATORS, '');
}

// The camera needs the API and a secure page (https, or localhost in dev).
export function isCameraAvailable(): boolean {
  const hasMediaDevices =
    typeof navigator !== 'undefined' && typeof navigator.mediaDevices?.getUserMedia === 'function';

  return hasMediaDevices && window.isSecureContext;
}
