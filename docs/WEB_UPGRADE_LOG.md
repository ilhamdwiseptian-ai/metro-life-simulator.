# Web Prototype Upgrade Log

## 30 December 2026 — Android-first living city upgrade

Branch: `feature/web-living-city-upgrade`

The Three.js/Vite web prototype remains the practical development target while the user has Android-only access and no Unity Editor computer. Existing Unity scaffold is preserved separately; this work does not remove or overwrite it.

### Implemented in `src/main.js`
- Added local browser save/load using `localStorage`, with a versioned save payload containing game state, player position, facing, and camera yaw.
- Added automatic save every 15 seconds, on page hide, on visibility change to hidden, and after successful life/economy actions.
- Added basic building-footprint collision checks so the player cannot walk directly through the main building blocks.
- Added time-of-day lighting variation by updating sun position/intensity, sky background, and fog colour from the in-game clock.
- Added basic player arm swing alongside the existing leg swing while moving.
- Existing city, mobile joystick, camera, economy panels, business/property/banking/investment actions, and NPC/vehicle prototype loops are retained.

### Known limitations — not complete game features
- Browser localStorage is device/browser-local; it does not sync across devices and may be cleared by the user/browser.
- Collision is a simple rectangular footprint check against the listed building blocks; it is not a full physics/navigation system.
- NPCs still use simple waypoint-like wandering and idle pauses, not full daily schedules, jobs, or social AI.
- Vehicles still follow simple horizontal movement and do not yet use lane graphs, traffic lights, or collision avoidance.
- Lighting is a lightweight time-of-day approximation; no full physically based day/night system or emissive streetlight control yet.
- No new external 3D assets were added, so this remains a procedural prototype and is not equivalent to a high-end realistic simulator.
- Production build and real Android device testing must be confirmed through GitHub Actions and the deployed Pages app before declaring the upgrade verified.

### Next steps
1. Verify GitHub Actions production build.
2. Test landscape touch controls, building collision, save/load, and lighting on Android.
3. Add better character animation and more purposeful NPC routines.
4. Add interiors and proximity-based interactions.
5. Add performance presets and reduce draw calls before expanding the city.
