# Audio

The invitation ships with **original, synthesised music**: a music-box, strings and bells arrangement of
"Silent Night" (Franz Gruber, 1818 — public domain), generated live in the browser by
`src/utils/audio.ts`. No audio file is needed and nothing here has to be licensed.

To use a recorded track instead:

1. Put a **properly licensed** (royalty-free or purchased) instrumental here, e.g.
   `christmas-instrumental.mp3` (MP3 or M4A plays everywhere, including iOS Safari).
   Keep it short and seamlessly loopable; 128 kbps is plenty.
2. In `src/config/invitation.ts` set `audio.musicSrc: 'assets/audio/christmas-instrumental.mp3'`.

If the file is missing or fails to load, the built-in arrangement plays automatically.
Sound effects (wax seal, paper, flap, sparkles, doors) are always synthesised.
