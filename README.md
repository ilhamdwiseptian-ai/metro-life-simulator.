# Metro Life Simulator

Landscape-first Android life and business simulation built with Three.js and Vite.

## Run locally
```bash
npm install
npm run dev
``

## Build
```bash
npm run build
npm run preview
``

## Implemented foundation
- Landscape-first responsive game shell with portrait orientation warning
- Three.js scene, city blockout, lighting, shadows and third-person follow camera
- Keyboard and touch joystick movement
- HUD, needs indicators and in-game menu shell
- Vite build configuration

## Roadmap
1. Replace greybox buildings and primitive avatar with licensed GLB assets.
2. Add interaction system, interiors and life needs.
3. Add business, employees, customers and inventory simulation.
4. Add virtual banking, loans, investment and property.
5. Add NPC schedules, traffic, world streaming and Android profiling.

The current scene is a playable greybox foundation, not the final art quality.

## Upgrade direction (29 Dec 2026)
The approved next-generation target is **Unity 3D + URP**, **Balanced** graphics for mid-range Android devices, and an **open-world** city. The existing Three.js/Vite prototype must remain intact as a reference and web fallback while Unity is developed separately. See [Unity migration plan](docs/UNITY_MIGRATION_PLAN.md) for the feature-preservation checklist, architecture, phases, and master implementation prompt.


## Android-only development path (30 Dec 2026)
Because the current development device is Android-only, the web prototype is being upgraded directly through GitHub while preserving the separate Unity scaffold. Recent changes include browser save/load, basic building collision, time-of-day lighting, and improved player limb animation. See [Web upgrade log](docs/WEB_UPGRADE_LOG.md) for exact scope and limitations.


## Latest Android controls and visual pass (30 Dec 2026)
The latest improvement branch fixes joystick touch-action handling, adds a radial dead zone and smooth analog response, aligns keyboard forward direction, and improves procedural building facades, sidewalks, crossings, trees, and character details. See [Analog and Visual Overhaul](docs/ANALOG_VISUAL_OVERHAUL.md). The changes still require a successful production build and real-device validation.


## Stage 2 — animated character integration
- Added a CC0 GLB character-pack loader and AnimationMixer-based idle/walk/run crossfades for the player and pedestrians.
- The current low-poly procedural characters remain as a fallback if the asset host is unavailable or the archive cannot be parsed.
- The pack is fetched at runtime (about 2.22 MB compressed), not embedded in the HTML bundle. The first GLB in the archive is selected, preferring a filename containing mannequin/character/human.
- Device performance and the archive's internal GLB/clip layout still require validation on Android; no device test is claimed.

## Stage 3 — modular GLB city buildings
- Added three CC0 Kenney City Kit Commercial GLB building models (A, F, H) loaded through Three.js GLTFLoader.
- Buildings are fitted to the existing city block footprints and varied by model choice and the existing building palette.
- Existing procedural geometry remains as a fallback while GLB assets load or if the remote host is unavailable.
- Added warm emissive-style window panels that fade in at night; shop signs remain part of the existing scene.
- Source model license: CC0 1.0 (Kenney City Kit Commercial). Runtime models are fetched from Screenrove's GLB previews; for production, vendor these files into the repository to remove third-party hosting dependency.
- Android performance, CORS availability, model appearance/scale, and night-window alignment still require validation. No device test is claimed.

## Stage 4 — street and environment pass
- Added fine asphalt/sidewalk bump detail on top of existing procedural color textures.
- Refined cars with more body shaping, cabin glass, wheel hubs, headlights and tail lights.
- Added benches, street signs, two large city billboards, traffic lights and planted shrub beds.
- Existing road layout, movement, car paths, player controls, and save data are unchanged.
- Props are lightweight procedural geometry; they are not presented as imported final GLB assets. Repeated large-scale scenery still needs instancing/LOD and Android profiling.
- No Android device test or 30 FPS claim has been made.
