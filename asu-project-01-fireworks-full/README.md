# 江上花火 · 手机实时版 V2.1

[打开演出](https://hzp15abc-collab.github.io/my-first-website/asu-project-01-fireworks-full/) · [下载完整源码及离线资源](https://hzp15abc-collab.github.io/my-first-website/asu-project-01-fireworks-full/#source) · [浏览 GitHub 文件树](https://github.com/hzp15abc-collab/my-first-website/tree/main/asu-project-01-fireworks-full)

## 观看

全长 17 分 12.6 秒，含强光闪烁。使用支持 DecompressionStream 的现代浏览器。轻点播放开启现场原声，横屏可看大画面。

**弱网先点「轻量静音」**。画面由浏览器独立计时，原声断开也可以看，在线时仍需读取轨迹。点「接回原声」会停在当前画面等原声对齐，再从这里继续。弱网可能需要十几秒，随时可以再次点「轻量静音」。有声播放中原声断供，画面上会提示切换。移动数据紧张时可先用 Wi-Fi。点击时间按钮跳转，进度条可拖动。切到后台将暂停，返回后点继续。若网络中断，恢复网络后点重试。

## 下载和离线打开

页面底部的下载按钮会联网获取完整运行文件并在浏览器中打包，约 52 MB。建议在电脑上暂停演出后下载。完整解压，保留所有目录，在电脑浏览器打开 index.html。若出现文件选择框，进入已解压的 data 文件夹，全选其中的 104 个 .bin 文件并确认。参数仅读取到本机内存，不上传。手机文件管理器可能限制本地脚本和相邻文件，建议手机直接用在线页面。也可通过支持字节范围请求的本地静态服务器运行。无需安装依赖或编译。

## 画面从哪里来

- index.html、player.js 负责时间轴、18 个章节和交互。有声用原声时钟，轻量静音用单调时钟，同为 1×。低性能时自动减少每秒绘制次数，负载降低后再恢复。未改变声音速度或音高。
- engine.js 用 Canvas 2D 现场生成 960 × 540 的天空、火星、长尾、烟、江岸和水面。数据来自实拍测量，白核面积、细丝、星点及建筑轮廓有差异。可在浏览器开发者工具里看到画布和声音元素，页面没有视频和整帧图片。
- data/000.bin 至 103.bin 为 gzip 压缩的分块轨迹和光照。每块覆盖约 10 秒，末块覆盖 2.6 秒。数据保留位置、色彩、方向、亮度和寿命等观测值，按块逆差分、还原字段，再由代码计算每个时刻的运动与图像。网络版按需预取。
- river.m4a 仅有原声。完成首帧不需要音频，只有进入有声播放才赋予音频地址。浏览器自行决定后续音频缓冲量。
- download.js 只在点下载时加载，生成包含运行代码、参数、音轨和本说明的 ZIP。

## 旧版

[前一版实时工程](https://github.com/hzp15abc-collab/my-first-website/tree/0389564448d4db3350bcb6c19d77a8a3580703eb/asu-project-01-fireworks-full) 使用分钟脚本。[更早的历史 Release](https://github.com/hzp15abc-collab/my-first-website/releases/tag/asu-project-01-fireworks-full-v1) 包含离线重绘影片，仅供回退。当前实时源码包请从演出页下载。
