# 双手托球 · 上游开源导入
- 原代码：[ Cuong908/Webcam-Gesture-Controlled-Games ](https://github.com/Cuong908/Webcam-Gesture-Controlled-Games)（MIT，见 LICENSE 原文）。
- 固定提交：[`b0570ee6db9e8d0d316d4aa7528264716d203364`](https://github.com/Cuong908/Webcam-Gesture-Controlled-Games/tree/b0570ee6db9e8d0d316d4aa7528264716d203364)
- 原游戏文件：`games/airJuggler.js`，Git blob `c906056fd4009f850c996a338e8abe9f3a9ebe4d`
- 原许可证 Git blob：`3ffff8eeb49d44e19ab934ad7d6c191bfeca8933`
- 保留原游戏核心玩法和物理/计分代码。本站适配：将原 TensorFlow 手掌检测接至同源 pose 手腕/指节中心，保留球的重力、反弹与碰撞；相机镜像铺底；中文指引、安全短回合，幼儿较慢球速；退出/暂停释放相机。
- 共用识别：果果星球已经部署的 MediaPipe Tasks Vision 0.10.35 和 Pose Landmarker Lite（Apache-2.0，许可证和原资源保持在 fruit-motion/assets/vision）。仅同源资源，本地摄像头不上传。使用原版的许可与加注。
- 目前为开源导入试玩；不是实际 iPad 真机兼容性认证。
