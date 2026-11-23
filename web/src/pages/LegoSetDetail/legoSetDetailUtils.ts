const PIECES_FORMAT = new Intl.NumberFormat('en');

// "7,541 pieces", or undefined when the count is not known.
export function formatPieceCount(pieceCount: number | null): string | undefined {
  if (pieceCount === null) return undefined;

  return `${PIECES_FORMAT.format(pieceCount)} pieces`;
}
