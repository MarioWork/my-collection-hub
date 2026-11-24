// What the viewer needs of an image: a stored entry image (with its medium size and dimensions), or an image picked
// but not uploaded yet (a local preview, nothing else known).
export type LightboxImage = {
  id: number | string;
  url: string;
  mediumUrl?: string;
  width?: number;
  height?: number;
};
