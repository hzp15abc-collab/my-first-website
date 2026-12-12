# 鸡头霸王 3D · 广州老友版

[打开 3D 游戏](https://hzp15abc-collab.github.io/my-first-website/jitou-3d/) · [原版](https://hzp15abc-collab.github.io/my-first-website/kof95-guangzhou/)

八名老友、三处街场、四档人机。每局 60 秒，先赢两局。选择 1P 和 CPU 后点「开始对战」。手机竖屏会在战斗里旋转画面，也可以直接横放。3D 看台可拖拽、环绕和近看人物。

- 方向键或 WASD 移动、跳、蹲。后退或 L 防御，空格闪避，O 蓄气。
- J 拳，K 腿，U 必杀，满气按 I 超杀。坤、暴龙哥、猫神可用 1–4 即时选招。
- 面向右时 ↓↘→、↓↙←、→↓↘ 或 ↓↘→↓↘→ 后按拳或腿。换边镜像。按 P 暂停。
- 「☰」或「招式」可调音量、选曲、切换摇杆和十字键、减弱闪光。战斗右上可切歌。

## 实现

原版的战斗配置、招式、搓招和事件逻辑放在 src/core.js。渲染与判定分离，以每秒 60 次逻辑更新复现基准行为。src/main.js 处理触控、键盘、HUD 和声音。src/studio.js 负责实时透视相机、灯光及按需复用的三维场景。身体、衣服、头部、逆向运动学、道具和特效分文件实现。使用原版肖像投射到专门构建的三维头部，缺失角度由程序建模近似。场地使用立体近景、动态地面与原画投影。场地全景深处没有建成可自由行走的地图。

仓库内 index.html 是已构建可直接发布的网页，使用同站 ../kof95-guangzhou/index.html 的媒体数据，仅读取 JSON，不执行旧页面代码。保留旧目录和 51 项内嵌媒体。不要单独移动网页而丢失相邻目录。WebGL 2 浏览器与音频解码支持是运行条件。音轨及人物素材沿用原版，未额外取得外部分发或商业授权。Three.js、Barlow Condensed 和 Ma Shan Zheng 授权见 THIRD-PARTY.txt。

## 构建与测试

在当前目录使用 Node.js 22 或 24、Python 3、fonttools 和 brotli。

```sh
python -m pip install fonttools brotli
npm ci
npm run build
npm test
npm run mobile
npm run smoke
```

可通过 ORIGINAL 环境变量指定旧版 HTML 的绝对路径。存在旧版文件时构建还会生成 dist/standalone.html，内嵌原版媒体。PUBLISH=1 npm run build 将 dist/index.html 同步到本目录 index.html。用仓库根目录启动静态 HTTP 服务访问 /jitou-3d/。旧版入口保持独立，回退时可单独恢复本目录至上一稳定提交。

## 验证边界

- regression.cjs 比对固定输入、随机序列、初始状态和时间步的事件与状态摘要。256 场人机、17 项专属技能、8 个超杀与 960 个超杀样本。30、60、120 Hz 的渲染节奏均喂入 60 Hz 战斗时钟。
- matrix.mjs 从页面选择 768 个角色、场地和难度组合，检查开局、基本输入和三维矩阵。抽样 24 组实际 WebGL 绘制，另测完整比赛、再战与返回。没有把 768 组开局计为完整比赛。
- mobile.mjs 在 Chromium 触摸视口检查旋转、多指输入、切招、暂停和切歌。此项不覆盖 iOS 设备性能。手机真机持续帧率、发热及长时间运行待测。
