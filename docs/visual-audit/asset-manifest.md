# Generated game assets

| Asset | Use | Dimensions | Transparency | Animation |
| --- | --- | --- | --- | --- |
| `public/assets/minigames/goalkeeper/kicker-crayon.webp` | Goalkeeper kicker | 192 × 192 | Alpha | Procedural tilt during wind-up and kick |
| `public/assets/minigames/paper-dojo/watchtower.webp` | Paper Dojo side towers | 192 × 256 | Alpha | Static scenery, mirrored for the right side |
| `public/assets/ui/button-yellow-crayon.webp` | Results action button background; label remains text | 300 × 100 | Alpha | CSS hover and focus, no image frames |

Both were generated through the “EyeToy Game Assets” ChatGPT conversation.
Original PNGs are preserved in this directory as `goalkeeper-kicker-original.png`
and `dojo-tower-original.png`.

The yellow button original is `button-yellow-original.png`. Its prompt requested
a single blank wide yellow wax-crayon sticker with an uneven black outline,
clear center for real dark text and a transparent background, without text,
icons, scenery, gradients or realistic shadows.

The footballer prompt asked for a cheerful young player in a red jersey and
blue shorts, poised to kick, drawn in imperfect wax crayon with a transparent
background and no ball, scenery or text. The tower prompt asked for a tall
wooden dojo watchtower with teal roofs and a flag, in the same rough crayon
style, isolated on transparency without people, scenery or text.

| Asset | Use | Dimensions | Transparency | Animation |
| --- | --- | --- | --- | --- |
| `docs/visual-audit/paper-dojo-legacy-poses.webp` | Paper Dojo target and hit reaction | 256 × 256 | Alpha | Four cells: running, ready, airborne and surprised hit; procedural rotation and tumble |

The ninja sheet was generated in the same ChatGPT conversation, requesting four
separate poses of a cheerful teal ninja with yellow scarf in rough wax crayon,
with uneven dark outlines and transparent background. ChatGPT's background
removal was applied after the first download contained a baked checkerboard.
The verified transparent source is `dojo-ninja-sheet-original.png`.
The recoverable pre-optimization tournament panel is `tournament-panel-original.webp`.

| Asset | Use | Dimensions | Transparency | Animation |
| --- | --- | --- | --- | --- |
| `docs/visual-audit/paper-dojo-legacy-attack.webp` | Paper Dojo airborne attack | 128 × 128 | Alpha | Determined attack pose, rotated along the simulated leap |

The attack image was generated in the same ChatGPT conversation: a full-body
teal ninja with yellow scarf, leaping in a punch with determined eyebrows and a
playful battle-cry face; rough crayon strokes, dark uneven outlines, transparent
background, and no scenery or text. The original is
`dojo-ninja-attack-original.png`. The existing leap frame remains the fallback
if this image cannot load.

| Asset | Use | Dimensions | Transparency | Animation |
| --- | --- | --- | --- | --- |
| `public/assets/minigames/goalkeeper/kicker-poses.webp` | Goalkeeper opponent | 256 × 256 | Alpha | Four cells: ready, wind-up, kick and follow-through, selected by the shot clock |

Generated in the same ChatGPT conversation as a consistent four-pose red-shirt
footballer, in rough wax crayon, on transparent background without ball or
scenery. The full prompt is in the Goalkeeper asset manifest; the unmodified
source is `goalkeeper-kicker-sheet-original.png`. The previous single image
remains available as a fallback.

| Asset | Use | Dimensions | Transparency | Animation |
| --- | --- | --- | --- | --- |
| `public/assets/minigames/kangaroo-race/kangaroo-poses.webp` | Kangaroo Race runner | 256 × 256 | Alpha | Four cells: running, jumping, landing and stumbling, selected by the race clock |

Generated through the same ChatGPT conversation as a tan kangaroo with a teal
running shirt in rough wax crayon; see the game asset manifest for the prompt.
The full-resolution source is `kangaroo-poses-original.png`. The original
procedural kangaroo remains the loading/error fallback.

| Asset | Use | Dimensions | Transparency | Animation |
| --- | --- | --- | --- | --- |
| `public/assets/minigames/cardboard-champ/boxer-poses.webp` | Cardboard Champ robot body | 512 × 512 | Alpha | Four cells: ready, attack, hit and knockout; arms and gloves remain procedural |

Generated in the same ChatGPT conversation as a friendly armless cardboard
robot in rough wax crayon. The full prompt is in the game asset manifest;
`cardboard-boxer-sheet-original.png` preserves the downloaded source.

| Asset | Use | Dimensions | Transparency | Animation |
| --- | --- | --- | --- | --- |
| `public/assets/minigames/ghost-catcher/bat-poses.webp` | Ghost Catcher bat | 256 × 256 | Alpha | Wings up, spread, down and touched; procedural fallback retained |
| `public/assets/ui/button-yellow-clean.webp` | Results action background | 450 × 150 | Alpha | Existing CSS interaction and accessible text labels |

Both were generated through the same ChatGPT conversation. Sources are
`ghost-bat-sheet-original.png` and `button-yellow-clean-original.png`. The
button prompt requested a blank, pale yellow crayon sticker with a clear center
and a gently uneven dark outline, transparent outside, no text or icons. The
previous generated button remains in `public/assets/ui/button-yellow-crayon.webp`.

| Assets | Use | Dimensions | Transparency | Animation |
| --- | --- | --- | --- | --- |
| `public/assets/ui/catalog-{yellow,blue,purple,green}.webp` | Catalog game tiles | 300 × 120 each | Alpha | CSS hover/focus |

Generated together in ChatGPT through Kimi WebBridge as four blank rounded
crayon stickers with pale centers and uneven dark outlines, in yellow, blue,
purple and green. Source: `catalog-buttons-original.png`; each tile was cropped
and optimized. Game names and illustrations remain separate accessible UI.

| Asset | Use | Dimensions | Transparency | Animation |
| --- | --- | --- | --- | --- |
| `public/assets/minigames/ghost-catcher/ghost-poses.webp` | Ghost Catcher ghost | 384 × 384 | Alpha | Idle, wave, touched, caught; original ghost remains the fallback |

Generated in the same ChatGPT conversation as the original white and blue
crayon ghost. The full prompt is in the game manifest and the unmodified
source is `ghost-poses-original.png`.

| Asset | Use | Dimensions | Transparency | Animation |
| --- | --- | --- | --- | --- |
| `public/assets/minigames/kangaroo-race/kangaroo-run.webp` | Automatically running kangaroo | 384 × 384 | Alpha | Four running poses, selected from the race clock; still frame for reduced motion |

Generated in the existing ChatGPT conversation. The source is
`kangaroo-run-sheet-original.png`; the original jump and stumble sheet remains
in use for those states and as a running fallback.

| Asset | Use | Dimensions | Transparency | Animation |
| --- | --- | --- | --- | --- |
| `public/assets/minigames/marble-bowling/pin-poses.webp` | Marble Bowling pins | 1086 × 362 | Alpha | Standing, wobbling, tipping, knocked down |

Generated through ChatGPT and Kimi WebBridge. The original download and the
exact prompt are recorded in the Marble Bowling asset manifest.

## Floor Is Lava

The original 1774 × 887 opaque crayon sheet was generated in the EyeToy Game Assets conversation through Kimi WebBridge. The left panel supplies the lava texture. The right panel supplies the flag island used on the catalog card, as the playable island and in the movement demo. Its outside white background was removed to preserve the irregular outline. At zero the painted texture flows edge to edge across the viewport with bubbling vents. The flag and rock disappear. The outline of the grassy top stays clear in mirrored camera coordinates. The round clock drives the movement, and reduced motion shows a still surface.

[Original sheet](floor-is-lava-original.png) · [Exact generation prompt, dimensions and transparency](../../public/assets/minigames/floor-is-lava/manifest.json)

The [four-player countdown](floor-is-lava-countdown.png) and [flood at zero](floor-is-lava-flood.png) show the same HOME cutout before and after the wave. Both captures use synthetic camera input.

## Paper Dojo ranks · 2026-11-23

ChatGPT Images generated the four-column atlas in the EyeToy Game Assets conversation through Kimi WebBridge. The downloaded PNG measures 1448 × 1086 and has real alpha. The ready and airborne rows supply eight right-facing poses. The bottom row supplies the bamboo pavilion, lantern gatehouse, frost lookout and crane pagoda. Each building frames the shared camera on both sides. The twelve trimmed WebPs retain transparency. The game uses the airborne pose for the simulated defeat tumble. The health meter and remaining-hit labels are accessible UI.

[Downloaded atlas](paper-dojo-ranks-original.png) · [Filenames, dimensions, generation prompt and source](../../public/assets/minigames/paper-dojo/manifest.json)

## Paper Dojo actions and Moon Gate

Kimi WebBridge generated two transparent PNGs in the EyeToy Game Assets conversation. The first contains five costumes in six poses. Each runtime strip has six 124 × 124 cells for running, crouching, jumping, recoiling, staggering and defeat. The second image supplies the crescent-topped Moon Gate. Its platforms face inward from both edges of the camera.

[Original action sheet](paper-dojo-actions-original.png) · [Original Moon Gate](paper-dojo-moon-gate-original.png) · [Runtime files, dimensions and exact prompts](../../public/assets/minigames/paper-dojo/manifest.json)

## Paper Dojo airborne sprites

The EyeToy Game Assets conversation produced a transparent 1024 × 1536 PNG through Kimi WebBridge. Each of its five costume rows supplies three poses for a single leap. The runtime strips use 124 × 124 cells. The tutorial uses the same Leaf Scout strip as the game.

[Downloaded sheet](paper-dojo-flight-original.png) · [Exact prompt and sprite dimensions](../../public/assets/minigames/paper-dojo/manifest.json)

## Paper Dojo attack expressions

All five airborne strips use the revised 971 × 1619 transparent costume sheet. Every push-off, tuck and reach frame has angled brows, narrowed eyes and a downturned mouth. Each of the five WebP strips contains three 124 × 124 cells. The movement tutorial uses the revised Leaf Scout strip.

[Revised artwork](paper-dojo-attack-scowls-original.png) · [Original flight artwork](paper-dojo-flight-original.png) · [Exact edit prompt and runtime files](../../public/assets/minigames/paper-dojo/manifest.json)

## Paper Dojo approach and attack sequence

Each 620 × 124 action strip now pairs the smiling approach and wind-up from the original flight artwork with the recoil, stagger and defeat frames. The separate scowling attack strip starts at takeoff. The game and movement tutorial share a small orange-and-gold burst drawing positioned behind the trailing foot.

[Smiling source](paper-dojo-flight-original.png) · [Attack source](paper-dojo-attack-scowls-original.png) · [Launch burst](../../src/minigames/ninja-training/launch-burst.svg)


## Thunder Oni

Kimi WebBridge generated the transparent 1774 × 887 Thunder Oni sheet. The game uses two strips of 136-pixel cells. The five action frames cover the smiling entrance and crouch, recoil, stagger and defeat. Three scowling frames animate the leap and slam. The boss fights at the Moon Gate after Violet Shadow.

[Original sheet](paper-dojo-oni-original.png) · [Exact prompt and runtime files](../../public/assets/minigames/paper-dojo/manifest.json)

## Moon Gate Run

Kimi WebBridge generated the four original transparent landscape and platform sprites in a single 1254 × 1254 sheet. Bamboo and waterfall cutouts scroll behind the runners. The top edges of the crate and wooden bridge meet their landing surfaces. The exact prompt, runtime dimensions and reuse of the Paper Dojo sprites are recorded in the game manifest. The movement lesson uses the crate and ninja art to demonstrate a jump followed by a swat.

[Downloaded source](moon-gate-run-scenery-original.png) · [Exact prompt and sprite dimensions](../../public/assets/minigames/moon-gate-run/manifest.json) · [Gameplay preview](moon-gate-run-trail.webp)

### Moon Gate Run animation sheets

Six Kimi WebBridge sheets provide 127 authored frames for Leaf Scout, the four ninja outfits, their hit reactions, Thunder Oni, scenery and effects. Four derived contact shadows bring the individual sprite export to 131 transparent PNGs. The opening lesson uses the actual player strip. The game selects poses from the same clock as its encounters and collisions. [Master sheets, prompts and individual sprites](moon-gate-sheets/README.md) · [Game manifest](../../public/assets/minigames/moon-gate-run/manifest.json)

### Frost Lookout repair

The 620 × 124 transparent Frost Guard strip has five padded cells for stride, wind-up, recoil, stagger and defeat. It combines the saved Kimi foe and reaction sprites with the smiling Paper Dojo wind-up. All five costumes’ towers and the fallback were trimmed to their painted bases. [Sheet, frame sources and tower dimensions](../../public/assets/minigames/paper-dojo/manifest.json) · [Source prompts for the stride and reactions](moon-gate-sheets/prompts.json)

### Puddle Crossing

Kimi WebBridge supplied the original 1254 × 1254 transparent duckling and traffic sheet. Two duck poses and two vehicles were cropped for the road, catalog and movement lesson. [Source PNG](puddle-crossing/source.png) · [Exact prompt, dimensions and uses](../../public/assets/minigames/puddle-crossing/manifest.md)
