# 轻松动起来 · Camera Games 开源导入说明

本集合改编自 [a541ana-droid/camera-games](https://github.com/a541ana-droid/camera-games)，固定上游提交 [ca7fafc0c0c86c45c0a8ffc9d2a232d87b7707c5](https://github.com/a541ana-droid/camera-games/tree/ca7fafc0c0c86c45c0a8ffc9d2a232d87b7707c5)，MIT 许可。原版权及许可全文见 [LICENSE](LICENSE)。不表示原作者赞助或背书。

游戏来自上游的 `balloon-bop.js`、`bubble-mirror.js`、`mole-air.js`、`goalie.js`、`hopscotch.js`、`freeze.js`；`color-hunt.js` 为按需开启的备用游戏。保留各自的玩法、计分、动作判断、原生画布及合成提示音：编辑游戏的中文说明、可见文本，并使用原引擎已经提供的简单难度、短回合、减少动态效果选项。

原上游 `launcher.js`、`tracker.js`、`draw.js` 字节未变；`runtime.js` 仅调整公共中文文案、文本过长时换行和字宽估计；`engine.js` 保留相机分析、Worker 和绘制引擎，裁去无关菜单、外部计数器、诊断 POST、网络控制器、麦克风、脚本上传、Service Worker 等功能，限固定本地游戏文件，并补上退出/暂停/后台相机释放和异步相机请求取消。新增中文菜单与样式。没有依赖 CDN、外部模型、音频文件、图片或付费账号。

- 相机：只请求前置视频（`audio:false`）。帧差或颜色统计在本机计算，游戏只用派生的数值，不传输/保存/录制视频。个别游戏会显示本机镜头画面。
- 识别特性：这是轻量像素运动感应，不是骨骼 AI。固定 iPad、保持光照稳定，清空活动区。电视用 iPad 自带系统投屏。
- 暂停：关闭相机；由用户点击继续后重新请求相机。退出、回合结束、切到后台都会停止相机。不会清理同源其他游戏的数据。
- 状态：现成开源游戏导入试玩版；脚本和模拟相机/触控检查通过；实际 iPad Safari / 电视投屏及儿童实玩尚待用户试用。
