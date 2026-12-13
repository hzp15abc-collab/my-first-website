# 发围喇！广州大生意 · 3.0

[**打开广州大地图**](https://hzp15abc-collab.github.io/my-first-website/guangzhou-big-deal/?v=3.0.0)　·　[**看六段演出和新旧对照**](https://hzp15abc-collab.github.io/my-first-website/guangzhou-big-deal/studio.html?v=3.0.0)　·　[继续经典地图的旧局](https://hzp15abc-collab.github.io/my-first-website/guangzhou-big-deal/?classic=1&v=3.0.0)

五个老友从市桥出发，沿着珠江抢铺、开店、收租。全城 **12 个片区、96 格、61 家铺**。每条支街都有不同的生意。选 24 天熟悉新路，48 天经营一片街，或用 72 天长局争夺后期经营权。最后一天结算净资产。

<table>
<tr><td><img src="preview/grand-board.jpg" alt="3.0 市桥出发"></td><td><img src="preview/grand-buy.jpg" alt="递金钥匙交契"></td><td><img src="preview/grand-upgrade.jpg" alt="工人吊装新楼层"></td><td><img src="preview/grand-rent.jpg" alt="两罐交租给七仔"></td></tr>
<tr><td>市桥出发</td><td>78 万买茶楼</td><td>扩铺吊装</td><td>31 万进账</td></tr>
</table>

## 先试一笔生意

1. 选七星瓢虫，点「遥控骰」并指定 **6 点**，从市桥走进恩宁茶楼。确认买下前，看看花完 78 万还剩多少。别人的行动和夜间收入会在之后结算。
2. 轮到自己时进「生意 → 铺头」，升级茶楼。选**街坊老店**多赚固定日收，选**游客旺铺**押注路过的老板会停步。租金还受行情、热区和连铺影响。
3. 在「看落点」比较步行、单车、专车。经过岔口可以当场选路，也可点路牌预设。三条 8 格支路各自绕开 4 格主路，全走主路一圈 72 步，三条支路都去一圈 84 步。
4. 逛卡铺备护铺符。对手发施工告示时有一次行动机会加固。若暂拆一层，租金降两天。花 5 万可提前复业，产权不变。
5. 进「战报 → 收支」看每笔现金前后余额。第 2 天起每四天有一场暗拍。股票、借款和还款在「生意」里。

### 镜头、节奏和声音

街景用加减号或双指缩放。设置里有「舒展」「标准」「快进」三档。重要账单可设置为等你点继续。交易镜头能暂停、继续和跳过。完整演出需要 WebGL，设备若不支持会用平面地图，仍可完成一局。

切到其他 App 再回来时会尝试恢复音频。如仍听不到，点菜单里的「恢复声音」并「试听收租」，也可检查控制中心的 AirPods 输出。模拟中断已经过浏览器检查，实体耳机的听感仍待验证。和小朋友一起玩时，建议先关闭「老友鬼鬼」。

### 存档

同一个浏览器内，大地图、经典掷骰和经典选路各自保存一局。首页左下角能切图。旧图保留原来的 10、20、36 天局长。重新开始同一种局会提示确认。清理浏览器网站数据会删除存档。

## 制作流程

```mermaid
flowchart TD
 A["独立调研 · 5 款游戏"] --> B["30 张图看视野和布局"]
 A --> C["3 支视频看动作顺序"]
 B --> D["西关样板 · 买铺与扩建"]
 C --> D
 D --> E["扩至十二街区"]
 E --> F{"复查一笔租金"}
 F -->|看不清| D
 F -->|算错或走错| E
 F -->|回前台无声| G["恢复声音并重跑"]
 G --> F
 F -->|浏览器检查通过| H["发布并记录真机待测项"]
```

| 负责环节 | 取证和重跑方法 |
| --- | --- |
| 独立调研 | [五款游戏，逐图分析与视频时间点](docs/research3.md) |
| 路网、经济与对手 | [路径、围蔽和 9,000 局模拟](docs/rules3.md) |
| 楼宇、街区与镜头 | [广州十二街](docs/city3.md) · [工人与吊装](docs/crew3.md) |
| 收支与声音 | [收支演出](docs/cash3.md) · [声音中断与拟音](docs/audio3.md) |
| 手机交互与独立验收 | [双引擎触屏复查](docs/mobile3.md) · [发布检查](QA.md) |
| 经典图 | [掷骰局](docs/dice.md) · [2.0 设计](docs/04-2.0.md) |

## 五位老板

| 角色 | 经营优势 | 操作提示 |
| --- | --- | --- |
| 七星瓢虫 | 开局多一张手牌，第 7 的倍数日收 37 万 | 早点用牌，避免手牌满格 |
| 南沙仔 | 直购省 8%，每圈多收 12 万 | 算好行走里程，跳站不计圈 |
| 两罐 | 每铺每天多 1 万营业额 | 多做小铺，尽量连片 |
| 灵魂 | 开局多 30 万，只付六成租 | 有时交一次租也比放弃好位置划算 |
| 鸡霸 | 装修省 25% | 留现金，回店争取双重折扣 |

## 原版资料与工程

| 打开 | 内容 |
| --- | --- |
| [立项](docs/01-制作总纲.md) · [16 项验收卡](docs/02-研究与验收.md) · [研究依据](docs/03-研发架构与选型.md) | 范围、并行分工、决策和资料 |
| [经济系统](docs/economy.md) · [城市场景](docs/city.md) | 价格公式、电脑策略、九个街区 |
| [五人制作](docs/cast.md) · [声音](docs/voice.md) · [配乐](docs/music.md) | 角色建模、粤语模型、乐器与曲目 |
| [移动测试](docs/QA-mobile.md) · [整体验收](QA.md) | 真正跑过的测试、问题记录、设备限制 |

本作是独立原创、单人对四位电脑对手的 HTML5 经营游戏。角色以提供的照片为参考，头部和身体实时三维渲染，选角头像来自本作插画。城市场景和价钱经过游戏化处理。原始相片、真人声纹、商业游戏素材、电视剧音轨和商业唱片音频均不在发布包内。

## 运行与重建

发布入口为当前目录的 `index.html`，同目录保留 `assets/`。页面内置游戏逻辑、Three.js 和字体，插画、贴图、声音走同源相对路径。无数据库、第三方运行库请求或账号。手机存档使用当前浏览器的本地存储，不跨设备同步。通过 HTTP(S) 加载，直接打开文件可能无法读取单独的纹理和音频。

本地只试玩可在项目目录运行 `python3 -m http.server 8080 --bind 127.0.0.1` 后访问 [本地入口](http://127.0.0.1:8080/)。修改源码后，使用 Node.js、npm、Python fonttools 和 brotli 重新构建。

```sh
npm ci
python3 -m pip install fonttools brotli
npm run build
npm test
npm run test:city
npm run test:audio
npm run test:till
node tests/cast.mjs
npx playwright install webkit
npm run test:mobile
node tests/city.mjs
node tests/music.mjs --long
```

广州大地图完整模拟可运行 `CITY_SEEDS=100 npm run test:city`，两种经典模式的完整模拟可运行 `DICE_SEEDS=32 npm test`。浏览器自动化的可执行文件配置见上方各测试文档。工程依赖清单与版本由 `package-lock.json` 固定。第三方许可见 [THIRD-PARTY.txt](THIRD-PARTY.txt)。

