# More camera-overlay game imports

Both selected games use the already deployed **same-origin** MediaPipe Tasks Vision 0.10.35 / PoseLandmarker Lite model. The user grants front camera only after an explicit Start button. No audio track, uploads, analytics, photos, recordings, user account, shared-origin storage wipe or service worker is used. Camera stream and model resources close on pause/end/pagehide/background; the main canvas draws the real mirrored camera frame in contain-fit (no crop) before the game objects.

## berad217/pose_detection (MIT)

- Commit: https://github.com/berad217/pose_detection/tree/e5a4953c327b2797bc6042f107493be6b6eb1230
- MIT LICENSE preserved in flight-pack/LICENSE.
- Original modules: client/flight-game.html; client/js/poseDetector.js; client/js/filterPipeline.js.
- The original game detection methods, banking, plane drawing, gate spawning/projection, scoring, flight physics are retained.
- Adaptations: extract the game modules into external script files; replace developer controls and original sky/ground with Chinese one-button front-camera mirrored UI and camera-background drawing; use pinned local model & WASM; GPU->CPU fallback; resource cancellation; friendly slower/wider gates, 45-second session, freeze when no pose, reduce result flash. No third-party media included.

## maiermic/face-ball (MIT)

- Commit: https://github.com/maiermic/face-ball/tree/88dd9f329ca615cc73e90579db00aa49ce3186e8
- MIT LICENSE preserved in face-ball/LICENSE.
- Original index.html Game, ClampedCoordinate and BallWithHeadCollision classes.
- Adaptations: preserve original ball acceleration, wall bounce, head-circle intersection and bounce-vector mechanics; replace original face-api CDNs and Victor vector math helpers with a local pose adapter and minimal required vector operations; mirrored same-coordinate nose/ear-derived head region, gentle physics and contact count, 40-second rounds, one-button camera start and cleanup. A virtual ball only; slow body sway, no deliberate neck impact or sudden head movement.

## Verification / limits

All distributed JS and MJS files pass Node syntax check. Node VM tests execute the real adapted game modules with mock MediaDevices/pose provider/canvas: the two selected pages explicitly request video only, continuously paint a mirrored camera source while playing (241+ drawImage calls in 240 mock frames), Face Ball registers virtual-ball collision, and backgrounding releases tracks, closes detector, and cancels animation. Static path checks resolve model/vision/WASM under fruit-motion/assets (the original deployed same-origin model path). This is not real model inference or a physical iPad Safari/TV test; real low-latency camera gesture performance remains unverified.
