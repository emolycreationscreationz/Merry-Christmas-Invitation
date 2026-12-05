# Images

Every scene is fully illustrated in code (SVG), so **no image is required**. Optional photographs can be
layered over a scene by setting their paths in `src/config/invitation.ts` → `images`.

| Folder         | Config key             | Suggested content                                  |
| -------------- | ---------------------- | -------------------------------------------------- |
| `envelope/`    | `envelopeBackground`   | Burgundy velvet tablescape with pine & ornaments   |
| `wonderland/`  | `wonderlandExterior`   | Mansion entrance at night (doors drawn on top)     |
| `wonderland/`  | `wonderlandBallroom`   | Grand ballroom with tree and chandeliers           |
| `invitation/`  | `invitationBackground` | Soft bokeh / velvet                                |
| `rsvp/`        | `rsvpBackground`       | Velvet with candlelight                            |
| `dress-code/`  | `dressCodeBackground`  | Fabric / atelier mood                              |
| `finale/`      | `finaleRoom`           | Festive drawing room with tree, fireplace, window  |

Guidelines: original or properly licensed images only, no text or watermarks, WebP/AVIF,
about 1600–2400 px on the long edge, under ~300 KB each. Scene images use the 1.2:1 stage
(for example 2400 × 2000) and are cropped like `object-fit: cover`, so keep the subject
centred. A missing or broken image hides itself and the illustration shows instead.
