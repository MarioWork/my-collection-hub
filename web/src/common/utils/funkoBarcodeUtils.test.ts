import { FUNKO_BARCODE_PATTERN, normalizeFunkoBarcode } from './funkoBarcodeUtils';

describe('normalizeFunkoBarcode', () => {
  it('drops spaces and hyphens when the code is typed in groups', () => {
    expect(normalizeFunkoBarcode('0 89698-12345 6')).toBe('089698123456');
  });

  it('keeps the code as it is when it is digits only', () => {
    expect(normalizeFunkoBarcode('889698000031')).toBe('889698000031');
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
