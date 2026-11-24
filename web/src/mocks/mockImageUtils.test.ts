import { createMockImageUrls, fitPlaceholderLabel } from './mockImageUtils';

const SMALL_PX = 480;
// The inner box is 80% of the image wide; a sans-serif letter is at most about 0.6 of the font size wide.
const BOX_WIDTH = SMALL_PX * 0.8;
const WIDEST_LETTER = 0.6;

function decodedSvg(dataUri: string): string {
  return decodeURIComponent(dataUri.replace('data:image/svg+xml;utf8,', ''));
}

it('keeps a short name on one line at the full size', () => {
  const { lines, fontSize } = fitPlaceholderLabel('Smaug', SMALL_PX);

  expect(lines).toEqual(['Smaug']);
  expect(fontSize).toBe(SMALL_PX / 8);
});

it('wraps a long name so every line fits inside the box, word for word', () => {
  const name = 'Space Shuttle Discovery Random Access Memories';
  const { lines, fontSize } = fitPlaceholderLabel(name, SMALL_PX);

  expect(lines.join(' ')).toBe(name);
  expect(lines.length).toBeGreaterThan(1);

  for (const line of lines) {
    expect(line.length * fontSize * WIDEST_LETTER).toBeLessThanOrEqual(BOX_WIDTH);
  }
});

it('shrinks the text for a single word too long for one line', () => {
  const { lines, fontSize } = fitPlaceholderLabel('Supercalifragilisticexpialidocious', SMALL_PX);

  expect(lines).toEqual(['Supercalifragilisticexpialidocious']);
  expect(lines[0].length * fontSize * WIDEST_LETTER).toBeLessThanOrEqual(BOX_WIDTH);
});

it('writes each line into the picture, with the name’s special characters escaped', () => {
  const { smallUrl } = createMockImageUrls('Rick & Morty on the Spaceship', 1);
  const svg = decodedSvg(smallUrl);

  expect(svg).toContain('&amp;');
  expect(svg).not.toMatch(/&(?!amp;)/);
  expect(svg.match(/<tspan/g)?.length).toBeGreaterThan(1);
});
