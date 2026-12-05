# Fonts

Cinzel Decorative, Cormorant Garamond and Great Vibes (SIL Open Font License) are bundled and
self-hosted through the `@fontsource/*` packages imported in `src/main.tsx`, so the invitation
needs no third-party font requests. To use different typefaces, place `.woff2` files here,
declare them with `@font-face` in `src/styles/index.css` and update the `--font-*` variables
in its `@theme` block.
