# 开源手势游戏精选

四个既有开源前端小游戏，原项目源码已导入并保留各自 MIT LICENSE。不是游戏原网址跳转。
- `snake/`: 手势贪吃蛇（完全本地视觉算法）
- `traceabc/`: 空中写字（字母、数字描绘）
- `animal-match/`: 动物翻翻乐（16张卡片、悬停配对）
- `air-piano/apps/air-piano/`: 空中小钢琴（键盘、滑音）

集成的改动限定在中文界面、投屏尺寸、相机生命周期、触屏试玩及依赖加载适配，未替换原有核心玩法。具体原仓、提交 SHA、源码 blob SHA、最终源码清单和改动记录见 source-manifest.json。每款原仓 MIT 许可文件在对应目录。

## 使用提示

iPad Safari 横屏、AirPlay 投屏，点击开启摄像头并授权。手势贪吃蛇只需本站文件；另外三个手部识别小游戏依赖本站已发布的 MediaPipe Tasks Vision JS/WASM，首用会按需下载公开的约 7.8MB 手部识别模型（仅模型下载，不传输相机帧）。若模型下载或摄像头不可用，三个都可以触屏试玩。返回大厅或切到后台会停止当前摄像头。没有账号、麦克风、录制、上传或网路统计请求。

请参考 shared/THIRD-PARTY-NOTICES.md 查看 Google MediaPipe 模型及运行时的 Apache 2.0 许可资料。
