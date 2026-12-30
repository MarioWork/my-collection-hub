// A funko box's barcode (UPC-A, EAN-13, EAN-8 or GTIN-14) is kept as digits only, so "0 89698 12345 6" and
// "089698123456" are the same box. Keep in step with api/src/modules/funkos/basics/basics.barcode.ts.
const SEPARATORS = /[\s-]/g;

export const FUNKO_BARCODE_PATTERN = /^\d{8,14}$/;

export function normalizeFunkoBarcode(value: string): string {
  return value.replace(SEPARATORS, '');
}

// A read barcode as the box prints it. Readers give a 12-digit UPC-A its EAN-13 form, with a 0 in front; without it, a
// scanned code and the same one typed from the box are equal.
export function toPrintedBarcode(readValue: string): string {
  const isUpcWithLeadingZero = /^0\d{12}$/.test(readValue);

  return isUpcWithLeadingZero ? readValue.slice(1) : readValue;
}

// The camera needs the API and a secure page (https, or localhost in dev).
export function isCameraAvailable(): boolean {
  const hasMediaDevices =
    typeof navigator !== 'undefined' && typeof navigator.mediaDevices?.getUserMedia === 'function';

  return hasMediaDevices && window.isSecureContext;
}
