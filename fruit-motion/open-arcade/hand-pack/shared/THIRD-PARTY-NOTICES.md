# Third-party hand-tracking asset notices

MediaPipe Tasks Vision 0.10.35 (Google LLC, Apache License 2.0) uses the existing same-origin deployment at `fruit-motion/assets/vision/`; unchanged, including the existing LICENSE.txt.

The browser may retrieve Google’s official unmodified Hand Landmarker model, Apache License 2.0, from the versioned Google Storage URL or the byte-identical pinned MIT repository redistribution:
- https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task
- https://github.com/abouchedidxcode/open-source-hands/blob/dd79fb7b3a9d2e9868e433611e6b8737dfca3936/public/models/hand_landmarker.task
- Upstream notice: https://github.com/abouchedidxcode/open-source-hands/blob/dd79fb7b3a9d2e9868e433611e6b8737dfca3936/THIRD_PARTY_NOTICES.md
- Git blob SHA-1 0d53faf3786146e95c5bc010c48029ff16b7fa59; 7,819,105 bytes.
- Apache 2.0: https://www.apache.org/licenses/LICENSE-2.0

No model is bundled in this subfolder. On-device inference, front camera, camera frames are never used as network request data. Browser downloads only model bytes on request; first use requires a reachable model host. If neither model host is reachable, each adapted app offers touch play.
