# 就到喇！ · 老广飞车

四个老友约好七点半食饭。七点廿九分，个个都话「就到喇！」。四部车仲未着火。

**[开波 · 手机直接玩](https://hzp15abc-collab.github.io/my-first-website/guangzhou-kart/)**

广州街坊主题的原创 WebGL 2 赛车游戏。选一位车手，揀一条街，自动给油跑三圈。单场赛和街坊杯对战三名电脑车手，计时赛挑战自己的本机纪录。

![海珠沿江](preview/haizhu.jpg)

## 玩法

- 横屏双拇指操作。竖屏进入比赛会自动旋转游戏舞台。
- 左边点按微调，长按持续转向。弯中按右侧漂移，外圈亮金后松手有短喷。
- 每圈两处岔路。内线抢位，沿金色提示跑外线可以拿虾饺、凤爪。一笼冲刺 0.7 秒，两笼一起用 1.65 秒。短喷与冲刺叠加延长时间。
- 街坊杯从选定的一站起跑，三站轮换发车位。每站前四名积 5、3、2、1 分。总分一样就比较最后一站的名次。包尾嗰个埋单。
- 键盘方向键或 A D 转向，空格漂移，Shift 冲刺，Esc 暂停。
- 计时赛每五米记录一次最佳跑法的通过时间。关掉网页后，纪录与偏好保存在当前浏览器。

| 市桥 · 趁墟抢位 | 西关 · 饮啖茶先 |
|---|---|
| ![市场](preview/shiqiao.jpg) | ![骑楼](preview/xiguan.jpg) |

## 车房

南沙仔开外卖车，两罐载凉茶，鸡霸带牛杂，灵魂卖荔枝。车房可拖动看车，点「睇样」检查每位车手的表情。头像卡和选单封面是插画。实际驾驶、转台和围台动画使用带有面部几何、独立发型和镜框的立体角色。侧背轮廓为美术推定。项目中只含二次创作的美术和程序模型。

![车手正侧背面](preview/drivers.jpg)

![围台结算](preview/dinner.jpg)

## 音乐与兼容性

三站的音乐和环境音由本地 Web Audio 合成。首次点击后启声。语音使用浏览器可用的本地粤语声线，缺少时显示字幕并保留音乐音效。设置可单独控制各声道、转向辅助和画质。切到后台时比赛暂停，回到游戏后按继续。

使用支持 WebGL 2 的移动 Safari 或 Chrome。手机画面异常时可在设置里选流畅。电脑上的 WebKit 移动视口不等同于真实 iPhone，持续帧率、温升、真人盲认和本地声线以实际设备为准。

## 维护与测试

本目录独立发布。网页只加载 index.html 和 assets 下的两张 WebP，三个文件保留相对位置即可静态托管。README 的截图与测试文件不会在运行时加载。

从此目录执行，构建依赖 Node.js、Python fonttools 的 pyftsubset 与 Brotli。

~~~sh
npm ci
npm run build
node tests/sim.mjs --stress
node tests/audio.mjs
node tests/layout.mjs
node tests/mobile.mjs
~~~

布局与流程测试使用 Playwright。Linux 下 Chromium 由 @sparticuz/chromium 提供。WebKit 可通过 playwright install webkit 安装，或设置 WEBKIT_EXECUTABLE。可设置 ENGINE=chromium 或 ENGINE=webkit 单独运行，设置 SHOTS 指定截图路径。移动流程测试在临时构建中推进仿真时钟，线上版不含该测试入口。

- src/race.js 与 track.js 负责固定步长、线路和电脑选路。sim.mjs 每站 400 局，轮换发车位，另有 165 局随机输入压力测试。
- src/world.js、road.js、district.js、landmarks.js 和 effects.js 负责相机、街景、动态水面与漂移效果。
- src/heads.js、karts.js 和 dinner.js 负责角色、车辆与赛后动作。驾驶时切换轻量头模。
- src/main.js、hud.js、viewport.js 和 sound.js 负责比赛流程、多指控制、可视窗口和音乐。THIRD-PARTY.txt 包含 Three.js 及字体许可。
