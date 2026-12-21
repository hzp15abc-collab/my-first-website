## 提示音与语音

开始动作时音高上行，休息时下行，最后三秒用短音提示，完成时响起四音和弦。切换动作、暂停、静音或离开页面时取消上一条提示，避免积压。所有提示音由网页即时生成。

Safari 可能要求用户先点击才能播放声音。锁屏、切换应用或来电都可能中断音频，回到前台后可点继续恢复。建议先试听，确认音量和输出设备。系统无匹配的本地粤语或普通话声音时，仅保留提示音。浏览器限制播放时，以画面为准。

参考资料：[MDN 音频启动](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices) · [iOS 音频中断](https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/state) · [系统语音列表](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis/getVoices) · [本地语音](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService)
