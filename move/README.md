# MOVE · 动一动

[在线跟练](https://hzp15abc-collab.github.io/my-first-website/move/) · [设计调研和方案评分](research.md) · [运动科学依据](science.md) · [声音与降级](audio.md)

选场景、课程和主课分钟。点动作名可看示范，跟练时可暂停替换同类动作。默认粤语教练，点击试听或切换普通话、纯伴奏与静音。跟练时可拖动 3D 人物改变视角。训练中空格键暂停及继续。网页尝试请求屏幕常亮，设备可能拒绝。切后台会暂停，下次进入时手动继续。请用一个标签页训练。

记录在当前浏览器的本地存储中，未接入账户或统计服务。同一网站来源的其他脚本可能访问该存储。清理站点数据或关闭隐私窗口可能丢失记录。换设备可手动导出及导入 JSON。不要将备份提交到公开仓库。

## 开发与验收

- H01–04 产品与交互。对照四个方向的加权评分选用场景式跟练。设计复审发现移动端开始按钮遮挡选择、桌面按钮过低，改为时长下方固定顺序。
- H05 运动与示范。12 个原创关节动画，检查关键帧并修正并步、触膝和浅蹲。训练时长、休息与有氧动作时间分别统计。未做临床或运动实验室验证。
- H06–07 引擎及声效。使用单调时钟计算前台时间，后台暂停。修正退出入口隐藏失效及连续切段计时偏差。提示音、语音回退经过逻辑测试，真机发声及来电行为仍需实测。
- H08–10 独立 QA 与回归。Chromium 检查 8 套课程 × 6 种时长。Playwright Chromium 和 Linux WebKit 26.5 均通过 tests.py，覆盖 320、390、844、1440 像素宽度，暂停、继续、替换、刷新、提前保存与整课结束。模拟 74 秒活动只计入 14 秒有氧。浏览器引擎测试不等同于 iOS、macOS 真机测试。
- H11 发布核查。在公开地址验证页面和本地资源响应，按发布提交核对版本。仅发布 move 目录。回滚时撤销对应发布提交，避免重置整条分支。

## 复测

静态页面，无构建步骤。安装 Python Playwright 后执行以下命令。测试拦截网络并读取本目录，不写用户记录。每次修改后重跑。更新资源时保持相对路径。

```sh
python -m pip install playwright
python -m playwright install chromium webkit
python tests.py
BROWSER=webkit python tests.py
```

## MOVE 3

首页提供骑行单程、往返及慢跑参考。跟练时先看整身示范，进入「动作讲解」自动暂停训练，可切换视角、拖动时间轴或半速观看。锻炼记录只保存在浏览器本地。进度按活动时间估计，无法识别动作完成质量。

界面研究参考 [Keep 官网演示](https://www.gotokeep.com/)、[课程页](https://www.calorietech.com/training) 与公开历史版本截图。采用独立编写的界面和动画，未打包 Keep 的标识、课程、音频或视频。封面为合成图片，示范人物为独立的实时 3D 模型。

人体来自 [MakeHuman Community](https://github.com/makehumancommunity/makehuman/tree/master/makehuman/data) 的 CC0 base.obj、asian-male-young.target、universal-male-young-maxmuscle-averageweight.target 及 default_weights.mhw，经过形体调整、服装处理、骨骼合并及权重量化。原作者包括 Manuel Bastioni、Data Collection AB、Joel Palmius、Jonas Hauquier 及 MakeHuman contributors。模型只演示编排的运动路径，手指和衣物未做物理模拟。WebGL 2 不可用时使用简化二维动画。
