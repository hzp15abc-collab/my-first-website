# MOVE 3 · 口令与节奏

首次进入默认粤语。点击「试听教练和音乐」或开始才触发播放。可切换普通话、纯伴奏或静音，可调整两路音量及强化鼓点。视频通话、静音开关、系统音量和蓝牙输出会影响实际听感。切后台自动暂停，返回后手动继续。

两套各 26 段合成口令随页面加载。粤语用 xiaomaiiwn 粤语 VITS 经 sherpa-onnx 生成，普通话用 Kokoro 82M v1.0 的 zf_xiaobei 生成。只包含输出音频，无模型文件。无需实时请求语音服务或下载系统声线。语音解码出错时以短音提示。

groove.js 在本机生成 112 BPM 的鼓组、低音与旋律。audio.js 负责在说话时降低音乐音量，并提供节奏时钟。kin.js 与屏幕拍号使用同一拍位。暂停时停止排程。两个浏览器引擎均测试了 52 个片段解码、试听、暂停、恢复和音量设置。实际扬声器表现仍需真机验证。

## 3D 示范

WebGL 2 可用时用 Three.js 0.170.0 绘制关节驱动人物，无法初始化时回退至二维示范。动作是程序编排的节奏参考，未使用真人动作捕捉。按舒适速度练习，无需强行追拍。

重建时将 studio-source.txt 复制为 studio-source.js，安装 three@0.170.0 和 esbuild，运行 npx esbuild studio-source.js --bundle --minify --outfile=studio.js。保留 THREE-LICENSE.txt。
