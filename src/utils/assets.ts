/** Resolves a public/ asset path against Vite's base so it works on sub-path hosts. */
export function assetUrl(path: string): string {
  if (!path) return '';
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path;
  return `${import.meta.env.BASE_URL}${path.replace(/^\.?\//, '')}`;
}

/** Warms the browser cache for images used in later scenes. */
export function preloadImages(paths: string[]) {
  paths.filter(Boolean).forEach((p) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = assetUrl(p);
  });
}
