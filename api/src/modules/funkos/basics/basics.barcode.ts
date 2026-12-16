// A funko box's barcode (UPC-A, EAN-13, EAN-8 or GTIN-14) is stored and compared as digits only, so "0 89698 12345 6"
// and "089698123456" are the same box. Keep in step with web/src/common/utils/funkoBarcodeUtils.ts.
const SEPARATORS = /[\s-]/g;

export const BARCODE_PATTERN = /^\d{8,14}$/;

export function normalizeBarcode(value: string): string {
  return value.replace(SEPARATORS, '');
}
