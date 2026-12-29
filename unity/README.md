# Metro Life Simulator — Unity foundation

This is a separate Unity 3D project scaffold. The existing Three.js/Vite app remains untouched and continues to be the web prototype/fallback.

## Open
1. Install a supported Unity LTS editor with Android Build Support (SDK/NDK + OpenJDK).
2. Open this `unity/` folder in Unity Hub.
3. Let Unity resolve packages, then use **Metro Life > Create Demo Scene** from the editor menu.
4. Open `Assets/Scenes/MetroLifeDemo.unity` and press Play.

## Current scaffold scope
- Third-person player controller with camera-relative movement.
- On-screen virtual joystick input component.
- Basic needs/economy data model and local JSON save.
- NPC waypoint routine foundation.
- Editor-generated greybox demo scene.

## Not yet included
No production character/building assets, final UI, full city streaming, traffic simulation, complete feature migration, Android APK, or verified device performance. These are later milestones.

## Android setup
Set orientation to Landscape Left/Right in Player Settings. Set Active Input Handling to Both (or Input Manager) for this initial scaffold. Choose Android architecture and graphics API after testing on the target device.

## Safety rule
Do not delete or rename the root web app. Unity work stays inside this folder until migration is accepted.
