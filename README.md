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
