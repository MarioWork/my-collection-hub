import type { PrimaryImageApiModel } from '@app-types/models';

const HUE_STEP = 37;
const HUE_MAX = 360;
const LARGE_PX = 2000;
const MEDIUM_PX = 1200;
const SMALL_PX = 480;
const PLACEHOLDER_PX = 24;
const BOX_RATIO = 4 / 3;
// The file size every mock image reports (a typical 2000 px WebP).
export const MOCK_IMAGE_SIZE_BYTES = 350_000;

// The name's room: the inner box is 80% of the picture wide, less a margin either side.
const TEXT_WIDTH_RATIO = 0.7;
// A generous guess at a sans-serif letter's width, as a share of the font size, so a line never runs past the box.
const LETTER_WIDTH_RATIO = 0.6;
const LARGEST_FONT_RATIO = 1 / 8;
const SMALLEST_FONT_RATIO = 1 / 40;
const FONT_STEP_RATIO = 1 / 100;
const MOST_LINES = 4;
const LINE_HEIGHT_EM = 1.2;
const XML_ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };

type PlaceholderLabel = { lines: string[]; fontSize: number };

// The words, a line at a time, each line as full as `lineChars` letters allow (a longer word gets a line of its own).
function wrapWords(words: string[], lineChars: number): string[] {
  const lines: string[] = [];

  for (const word of words) {
    const current = lines.at(-1);
    const isRoomOnLine = current !== undefined && current.length + 1 + word.length <= lineChars;

    if (isRoomOnLine) lines[lines.length - 1] = `${current} ${word}`;
    else lines.push(word);
  }

  return lines;
}

// The largest font size at which the name fits the box in a few whole-word lines, and those lines.
export function fitPlaceholderLabel(label: string, px: number): PlaceholderLabel {
  const words = label.split(' ').filter((word) => word !== '');
  const textWidth = px * TEXT_WIDTH_RATIO;
  const smallestFont = Math.round(px * SMALLEST_FONT_RATIO);
  const fontStep = Math.max(1, Math.round(px * FONT_STEP_RATIO));
  let fontSize = Math.round(px * LARGEST_FONT_RATIO);

  while (fontSize > smallestFont) {
    const lineChars = Math.floor(textWidth / (fontSize * LETTER_WIDTH_RATIO));
    const lines = wrapWords(words, lineChars);
    const isFitting = lines.length <= MOST_LINES && lines.every((line) => line.length <= lineChars);

    if (isFitting) return { lines, fontSize };

    fontSize -= fontStep;
  }

  return { lines: wrapWords(words, Number.POSITIVE_INFINITY), fontSize: smallestFont };
}

function escapeXml(text: string): string {
  return text.replace(/[&<>"']/g, (character) => XML_ESCAPES[character] ?? character);
}

// The name as centred lines: the first moved up by half the block, each next one a line lower.
function labelText(label: string, px: number): string {
  const { lines, fontSize } = fitPlaceholderLabel(label, px);
  const firstLineShift = (-(lines.length - 1) * LINE_HEIGHT_EM) / 2;
  const tspans = lines.map((line, index) => {
    const shift = index === 0 ? firstLineShift : LINE_HEIGHT_EM;

    return `<tspan x="50%" dy="${shift}em">${escapeXml(line)}</tspan>`;
  });

  return `<text y="52%" font-family="sans-serif" font-size="${fontSize}" fill="white" text-anchor="middle">${tspans.join('')}</text>`;
}

function svgDataUri(label: string, hue: number, px: number): string {
  const height = Math.round(px * BOX_RATIO);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${height}" viewBox="0 0 ${px} ${height}"><rect width="100%" height="100%" fill="hsl(${hue} 60% 85%)"/><rect x="10%" y="8%" width="80%" height="84%" rx="6%" fill="hsl(${hue} 55% 55%)"/>${labelText(label, px)}</svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// Deterministic image stand-ins for mock mode: a coloured box with the entry's name, in the API's three sizes.
export function createMockImageUrls(label: string, seed: number) {
  const hue = (seed * HUE_STEP) % HUE_MAX;

  return {
    url: svgDataUri(label, hue, LARGE_PX),
    mediumUrl: svgDataUri(label, hue, MEDIUM_PX),
    smallUrl: svgDataUri(label, hue, SMALL_PX),
    placeholder: svgDataUri('', hue, PLACEHOLDER_PX),
    width: LARGE_PX,
    height: Math.round(LARGE_PX * BOX_RATIO),
  };
}

export function toPrimaryImage(image: PrimaryImageApiModel | undefined): PrimaryImageApiModel | null {
  if (!image) return null;

  const { smallUrl, mediumUrl, placeholder, width, height } = image;

  return { smallUrl, mediumUrl, placeholder, width, height };
}
