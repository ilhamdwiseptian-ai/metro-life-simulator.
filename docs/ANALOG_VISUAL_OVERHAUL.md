# Analog and Visual Overhaul — 30 December 2026

Branch: `feature/analog-visual-overhaul`

## Touch analog fixes
- Corrected the late CSS override that changed the joystick from `touch-action:none` to `touch-action:manipulation`. The joystick now explicitly keeps `touch-action:none!important`.
- Pointer down/move now prevent browser gesture defaults while the joystick owns the pointer.
- The knob is clamped to the inner circular travel radius and uses a small radial dead zone to prevent drift.
- Input strength scales smoothly from the dead zone to the edge rather than jumping immediately to full movement.
- Keyboard forward/back now uses the same world-forward convention as the joystick.
- Pointer capture and pointer-up/cancel reset behavior are retained.

## Visual improvements
- Added deeper building facades with framed windows, side windows, ledges, balcony-like details, shop glazing, signage borders, roof parapets, and rooftop utility blocks.
- Added curb lips, sidewalk tile seams, and zebra crossing stripes.
- Reworked trees with raised planters, branching trunks, and layered foliage clusters.
- Refined the player/NPC blockout with hair, visible eyes, shoes, and limb animation metadata.
- Polished joystick materials, touch controls, buttons, HUD glass panels, and shadows through CSS.

## Limits and verification
- These are procedural Three.js improvements; no paid or external 3D model packs were added.
- The player/NPC models remain simple procedural characters, not production-quality rigged models.
- Building collision remains a simple footprint check.
- Needs and business systems are preserved.
- No APK or Pages deployment is claimed until GitHub Actions confirms a successful production build and the deployed page is tested on an Android device.
- Verify analog in landscape: hold the knob up/down/left/right and diagonals; character should move in the matching screen-relative direction, and stop immediately on release.
