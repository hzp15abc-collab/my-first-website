# 就到喇！ · 老广飞车 2.0

四个老友约好七点半食饭。七点廿九分，个个都话「就到喇！」。四部车仲未着火。

**[手机直接玩](https://hzp15abc-collab.github.io/my-first-website/guangzhou-kart/)**　·　[北京路开波](https://hzp15abc-collab.github.io/my-first-website/guangzhou-kart/?route=3&mode=0)　·　[江南西道具赛](https://hzp15abc-collab.github.io/my-first-website/guangzhou-kart/?route=4&mode=3)　·　[打开 LMF 电台](https://hzp15abc-collab.github.io/my-first-website/guangzhou-kart/?radio=lmf)

![四个老友在北京路](preview/beijing.jpg)

## 先跑一圈

左手转向，自动给油。右下角按钮跟着时机变化。横屏操作最方便，竖屏时比赛画面会自行转为横向。三个圈跑完一场，设置里可切换「街坊」或「高手」难度。

| 机会 | 操作 | 效果 |
|---|---|---|
| 倒数 1 | 点右下角「起步」 | 发车加速 |
| 弯中 | 方向配合长按漂移，变金松手 | 短喷 |
| 短喷后 | 0.8 秒内再点同一个键 | 连续双喷 |
| 蓝色箭头跳台 | 看准左右，起跳再点「空喷」 | 落地再补一喷 |
| 跟车 | 保持在前车后约 3 至 17 米，跟稳一秒 | 借尾流加速 |
| 岔路 | 内线抢位，外线收虾饺和凤爪 | 点冲刺，一笼 0.7 秒，两笼 1.65 秒 |

![北京路空中喷射](preview/jump.jpg)

电脑用方向键或 A、D 转向，空格起步、漂移、双喷和空喷，Shift 冲刺，C 用道具，Esc 暂停。

## 五站和四种赛制

| 市桥 · 趁墟抢位 | 西关 · 饮啖茶先 |
|---|---|
| ![市桥](preview/shiqiao.jpg) | ![西关](preview/xiguan.jpg) |
| 海珠 · 宵夜未散 | 江南西 · 夜宵飞驰 |
| ![海珠](preview/haizhu.jpg) | ![江南西](preview/jiangnan.jpg) |

北京路有玻璃古道、金瓦寺楼和三连回头弯。江南西沿线穿过霓虹小店和宝业路大排档。两站各有四处分流，五站合计十三处跳台。路线采用广州街区意象，经过竞速设计。

- **单场赛** 和三位电脑老友跑三圈。
- **道具赛** 穿过问号箱，点右侧道具。蒸笼挡一次干扰，肠粉让后车打滑，凉茶提速，冻柠让前一名短暂减速。看到雪花提示及时开盾。
- **街坊杯** 从所选赛道出发，跑齐五站。每站积 5、3、2、1 分，同分看最后一站。包尾嗰个埋单。
- **计时赛** 每五米记录一次最佳跑法的通过时间。因加入新加速动作，2.0 单独记录新成绩，保留旧版纪录和选人偏好。

| 江南西道具赛 | 街坊杯结算 |
|---|---|
| ![江南西](preview/items.jpg) | ![街坊杯结算](preview/dinner.jpg) |

## 车载电台及车手对白

在首页或暂停面板打开电台。游戏自带两套按赛道变化的原创配乐，港式喜剧用锣鼓和滑音，街头说唱摇滚用贝斯和吉他。设置里可单独切换音乐、引擎音效、语音和语言。

- **LMF** 手动点播 [Apple Music 的 Intro to LMF](https://music.apple.com/hk/playlist/intro-to-lmf/pl.3732205ac0734cf587226cc8e5e9029b)，收起电台再开波。第三方播放器需要联网，完整播放取决于登录、订阅及地区，部分歌曲含成人用语。它有独立的播放和暂停控制，游戏静音会停止它，恢复后可从「暂停 → 车载电台」重新点播。加载失败可重载或在 Apple Music 打开。
- **本机** 从「文件」多选浏览器能播放的 MP3、M4A、WAV 等音频，自动轮播。仅在本页使用本地对象链接，无上传或持久存储。刷新网页后要重新选歌。
- **车手对白** 默认普通话，可切粤语。每种语言含 128 组双人对话、35 句单人独白。使用设备合成语音，缺少对应语音时仍有字幕。说话时，原创音乐与接入本地混音的音频自动减弱。外部播放器的音量由其自身控制。

## 车房与性能

南沙仔开外卖车，两罐载凉茶，鸡霸带牛杂，灵魂卖荔枝。车房可拖动看车，点「睇样」检查表情。头像卡和封面用插画，驾驶、转台和围台动画使用带独立五官、发型和镜框的立体模型。侧背轮廓由美术推定。

![车手正侧背面](preview/drivers.jpg)

支持 WebGL 2 的 Safari 或 Chrome。首次点击后启声。画质选自动会按帧率降低分辨率，切到后台比赛会暂停。真实手机持续帧率、发热、系统语音和流媒体登录体验需在对应设备上确认。

## 构建及回归

本目录独立发布。运行时的静态文件为 index.html 与 assets 目录。仅在点选 LMF 或打开该电台直达网址后加载 Apple 的播放器。README、preview 和测试文件不参与游戏加载。

构建使用 Node.js、Python fonttools 的 pyftsubset 与 Brotli。从本目录运行下列命令。Linux 的 Chromium 由 @sparticuz/chromium 提供。WebKit 用 playwright install webkit 安装，或设置 WEBKIT_EXECUTABLE。浏览器测试可以设置 ENGINE=chromium 或 ENGINE=webkit，SHOTS 指定输出目录。

~~~sh
npm ci
npm run build
node tests/sim.mjs --stress
node tests/items.mjs
node tests/dialogue.mjs
node tests/audio.mjs
node tests/layout.mjs
node tests/mobile.mjs
node tests/driving.mjs
node tests/radio.mjs
~~~

- race.js 和 track.js 共享曲线采样、固定物理步长和电脑选路。sim.mjs 检查五站共两千场竞技、275 场随机操作和跳台两种步长。snacks.js 单独管理道具状态、命中和渲染。
- world.js、road.js、district.js、landmarks.js、effects.js 负责相机、街景、赛道和动效。heads.js、karts.js 和 dinner.js 处理车手建模、车辆和赛后动画。
- main.js、hud.js、viewport.js 负责赛制、触摸及安全区。sound.js 合成音乐音效，dialogue.js 调度对白，radio.js 隔离不同来源的音乐。
- 浏览器测试在临时构建中推进模拟时钟，线上无该入口。电台回归使用测试音和模拟网页检查播放器生命周期，真实点播单独验证。THIRD-PARTY.txt 含 Three.js 和字体许可。
