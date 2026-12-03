# 同屏真人动作 · 现成开源游戏移植（2026-12-03）

所有三个游戏只在用户点击“开始”后开启前置相机；真实镜像始终清楚显示在同一游戏舞台，透明 Canvas 叠游戏目标。没有录制、上传、麦克风、跟踪统计、外链模型下载、账号或 Service Worker。后台、暂停、返回、正常结束关闭所有 MediaStream tracks。模型与 WASM 使用站点既有同源 MediaPipe Tasks Vision 0.10.35 + PoseLandmarker Lite，已发布的 Apache-2.0 SDK/模型许可证位于 fruit-motion/assets/vision/LICENSE.txt。新游戏不复制模型或修改此前游戏资源。

## 来源及改编范围

- **追逐闪亮星** — Neelayaswanth/camera-touch-game @ 1b99ee3e3974a5d9eea210a1539108a82615a08e，README 明确说明 MIT License（没有单独 LICENSE 文件）。原游戏的五级速度配置、碰墙反弹、距离碰撞、十顶点星形绘制和五级过关逻辑；追逐点从鼻/肩最佳点改为腕部，更适合伸手触星；目标限制在舒适区域。许可声明和 MIT 文本在 star-chase/LICENSE.txt。
- **穿越动作墙** — David Choo, hole-in-the-wall-game @ 88c6a0c363d219d3f804457761347ba5723801b9，MIT。保留上游 samplePoses.js 真实离线姿态模板（只附加 ES export；无照片、视频）。原姿态墙增长、相似度验证和得分/失败轮次逻辑，改用本地肩/肘/腕方向余弦计算、舒适的上身姿势及时间阈值，原用于比较的远端库不复制。许可全文在 pose-wall/LICENSE.txt。
- **动物运动派对** — ikhsank6/animal-move-game @ 2c05575fd03e1e0d5ef0b74bea3a539671eb2349，MIT。真正移植上游 movements.js 运动识别函数和三种动物动作（走企鹅、举猴臂、展鸟翼；避开原有蛙跳模式）。中文界面、温和踏步门槛、连续短轮奖励机制。许可全文在 animal-move/LICENSE.txt。

开发状态：开源试玩移植，未进行实体 iPad / 电视投屏试验。所有适配 JS 进行语法检查、相对路径与游戏逻辑模拟验证；相机实际识别、加载性能及设备兼容性必须以设备试用为准。
