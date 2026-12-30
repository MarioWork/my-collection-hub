import { FUNKO_BARCODE_PATTERN, normalizeFunkoBarcode, toPrintedBarcode } from './funkoBarcodeUtils';

describe('normalizeFunkoBarcode', () => {
  it('drops spaces and hyphens when the code is typed in groups', () => {
    expect(normalizeFunkoBarcode('0 89698-12345 6')).toBe('089698123456');
  });

  it('keeps the code as it is when it is digits only', () => {
    expect(normalizeFunkoBarcode('889698000031')).toBe('889698000031');
  });
});

describe('toPrintedBarcode', () => {
  it('drops the 0 a reader puts in front of a 12-digit UPC', () => {
    expect(toPrintedBarcode('0889698123457')).toBe('889698123457');
  });

  it.each(['889698123457', '5901234123457', '96385074'])('keeps %s as it was read', (code) => {
    expect(toPrintedBarcode(code)).toBe(code);
  });
});

describe('FUNKO_BARCODE_PATTERN', () => {
  it.each(['12345678', '889698000031', '0889698000031', '10889698000038'])('accepts %s', (code) => {
    expect(FUNKO_BARCODE_PATTERN.test(code)).toBe(true);
  });

  it.each(['1234567', '123456789012345', '88969800003A'])('refuses %s', (code) => {
    expect(FUNKO_BARCODE_PATTERN.test(code)).toBe(false);
  });
});
