// 已有难度、回合、默认选择、键盘与搓招参数；没有新增玩法。
window.KofSettings = {
  width: 960,
  height: 540,
  floor: 442,
  roundTime: 60,
  roundsToWin: 2,
  defaultDifficulty: "easy",
  defaultPlayer: "linghun",
  defaultOpponent: "jiba",
  defaultStage: 0,
  defaultControlMode: "dpad",
  difficulty: {
    easy: {
      id: "easy",
      label: "入门",
      damage: 0.69,
      speed: 0.81,
      reaction: [0.46, 0.86],
      lag: 0.22,
      offense: [0.7, 1.13],
      special: [1.8, 3.2],
      guard: 0.19,
      jump: 0.045,
      combo: 0,
      super: 0.075,
      aggression: 0.49,
      telegraph: 0.055,
    },
    normal: {
      id: "normal",
      label: "普通",
      damage: 0.84,
      speed: 0.9,
      reaction: [0.29, 0.48],
      lag: 0.15,
      offense: [0.46, 0.76],
      special: [1.3, 2.2],
      guard: 0.43,
      jump: 0.09,
      combo: 0.13,
      super: 0.14,
      aggression: 0.66,
      telegraph: 0.035,
    },
    hard: {
      id: "hard",
      label: "困难",
      damage: 0.97,
      speed: 0.98,
      reaction: [0.18, 0.31],
      lag: 0.1,
      offense: [0.29, 0.5],
      special: [0.86, 1.5],
      guard: 0.64,
      jump: 0.13,
      combo: 0.34,
      super: 0.22,
      aggression: 0.77,
      telegraph: 0.012,
    },
    expert: {
      id: "expert",
      label: "高手",
      damage: 1.03,
      speed: 1.03,
      reaction: [0.13, 0.23],
      lag: 0.08,
      offense: [0.2, 0.39],
      special: [0.65, 1.12],
      guard: 0.77,
      jump: 0.17,
      combo: 0.51,
      super: 0.29,
      aggression: 0.83,
      telegraph: 0,
    },
  },
  difficultyLabels: {
    easy: "容易",
    normal: "普通",
    hard: "困难",
    expert: "高手",
  },
  difficultyNotes: {
    easy: "出手有空档，适合先熟悉招式。",
    normal: "主动进攻，也会看准时机防守。",
    hard: "反应更快，会防守、反击与接连招。",
    expert: "持续施压、衔接连招，出招仍有破绽。",
  },
  motionDefaults: {
    motionWindowMs: 750,
    superWindowMs: 1300,
    buttonWindowMs: 240,
    neutralGraceMs: 120,
    maxHistory: 40,
  },
  keyMap: {
    KeyA: "left",
    ArrowLeft: "left",
    KeyD: "right",
    ArrowRight: "right",
    KeyW: "jump",
    ArrowUp: "jump",
    KeyS: "down",
    ArrowDown: "down",
    KeyJ: "punch",
    KeyK: "kick",
    KeyU: "special",
    KeyI: "super",
    KeyL: "guard",
    KeyO: "charge",
    Space: "dodge",
  },
};

// 八名可选角色、超杀参数和碰撞尺寸。菜单与对战共用此处。
window.KofCharacters = {
  roster: [
    {
      id: "nansha",
      name: "南沙",
      short: "南沙",
      en: "NANSHA",
      team: "广州老友",
      color: "#eac56c",
      kind: "seeds",
      speed: 1.05,
      power: 0.98,
      specialType: "projectile",
      superType: "volley",
      specialName: "瓜子连射",
      superName: "天降瓜子雨",
      quote: "「瓜子都未嗑完，你就瞓低啦？」",
    },
    {
      id: "liangguan",
      name: "两罐",
      short: "两罐",
      en: "LIANGGUAN",
      team: "广州老友",
      color: "#ffd772",
      kind: "beer",
      speed: 0.99,
      power: 1.04,
      specialType: "spin",
      superType: "rushsuper",
      specialName: "酒神旋风",
      superName: "两罐干杯",
      quote: "「讲好两罐，点解你先倒？」",
    },
    {
      id: "linghun",
      name: "灵魂",
      short: "灵魂",
      en: "LINGHUN",
      team: "广州老友",
      color: "#78dcff",
      kind: "ghost",
      speed: 1.06,
      power: 0.98,
      specialType: "projectile",
      superType: "volley",
      specialName: "灵魂波",
      superName: "万魂归一",
      quote: "「人可以落败，灵魂唔可以下班。」",
    },
    {
      id: "jiba",
      name: "鸡霸",
      short: "鸡霸",
      en: "JIBA",
      team: "广州老友",
      color: "#ffad59",
      kind: "fire",
      speed: 0.97,
      power: 1.08,
      specialType: "flame",
      superType: "rushsuper",
      specialName: "劲酒喷射",
      superName: "劲酒爆发",
      quote: "「鸡霸一出手，宵夜你埋单。」",
    },
    {
      id: "chaoluoming",
      name: "炒螺明",
      short: "炒螺明",
      en: "CHAOLUOMING",
      team: "广州老友",
      color: "#ff9ed3",
      kind: "music",
      speed: 1.02,
      power: 1.01,
      specialType: "projectile",
      superType: "volley",
      specialName: "麦霸高歌",
      superName: "螺王大合唱",
      quote: "「我未唱完副歌，你就叫埋单？」",
    },
    {
      "id": "kun",
      "defaultSkill": 1,
      "skills": [
        {
          "id": "dribble",
          "name": "运球突破",
          "type": "rush",
          "description": "带球向前突破并连续撞击。",
          "sprite": "skill0",
          "damage": 3.8,
          "maxHits": 3,
          "reach": 115,
          "moveSpeed": 330
        },
        {
          "id": "three",
          "name": "后撤步三分",
          "type": "projectile",
          "description": "先后撤再投出篮球，可跳跃躲开或防御。",
          "sprite": "skill1",
          "damage": 10.2,
          "backstep": true,
          "projectileTimes": [
            0.3
          ]
        },
        {
          "id": "dance",
          "name": "坤式舞步",
          "type": "spin",
          "description": "带球舞步在身边形成连续旋转攻击。",
          "sprite": "skill2",
          "damage": 4.0,
          "maxHits": 3,
          "hitInterval": 0.2
        },
        {
          "id": "rap",
          "name": "RAP连击",
          "type": "projectile",
          "description": "向前连续发出三个YO节奏攻击。",
          "sprite": "skill3",
          "damage": 3.6,
          "projectileTimes": [
            0.16,
            0.3,
            0.44
          ],
          "prop": "words",
          "words": [
            "YO!",
            "YO!",
            "YO!"
          ]
        }
      ],
      "name": "篮球之神坤",
      "short": "坤",
      "en": "KUN",
      "team": "广州老友",
      "color": "#b58aff",
      "kind": "basketball",
      "speed": 1.04,
      "power": 0.99,
      "specialType": "projectile",
      "superType": "volley",
      "specialName": "后撤步三分",
      "superName": "坤之领域",
      "quote": "「球可以唔入，气势唔可以输！」"
    },
    {
      "id": "baolong",
      "defaultSkill": 0,
      "skills": [
        {
          "id": "donkey",
          "name": "驴仔突袭",
          "type": "projectile",
          "description": "戴红花的驴仔向前冲撞，跳跃可躲开。",
          "sprite": "skill0",
          "damage": 11.2,
          "projectileHeight": 48,
          "projectileSize": 42,
          "spriteWidth": 155,
          "prop": "prop0"
        },
        {
          "id": "food",
          "name": "牛欢喜投",
          "type": "projectile",
          "description": "投出牛欢喜菜碗，沿弧线飞向对手。",
          "sprite": "skill1",
          "damage": 10.8,
          "gravity": 220,
          "projectileVy": -90,
          "prop": "prop2",
          "spriteWidth": 64
        },
        {
          "id": "curse",
          "name": "粗口连发",
          "type": "projectile",
          "description": "向前连续发出三个漫画文字攻击。",
          "sprite": "skill2",
          "damage": 3.5,
          "projectileTimes": [
            0.16,
            0.31,
            0.46
          ],
          "prop": "words",
          "words": [
            "X你！",
            "仆街！",
            "食屎啦！"
          ]
        },
        {
          "id": "hoof",
          "name": "驴蹄飞踢",
          "type": "rush",
          "description": "人物飞踢配合驴仔踢腿，向前追击。",
          "sprite": "skill3",
          "damage": 6.3,
          "maxHits": 2,
          "reach": 160,
          "moveSpeed": 280,
          "hitInterval": 0.22
        }
      ],
      "name": "暴龙哥",
      "short": "暴龙哥",
      "en": "BAOLONG",
      "team": "广州老友",
      "color": "#ff934f",
      "kind": "donkey",
      "speed": 0.99,
      "power": 1.04,
      "specialType": "rush",
      "superType": "rushsuper",
      "specialName": "驴仔突袭",
      "superName": "驴王降临",
      "quote": "「打完先，牛欢喜仲热㗎！」"
    },
    {
      "id": "maoshen",
      "defaultSkill": 0,
      "skills": [
        {
          "id": "claw",
          "name": "猫爪连击",
          "type": "rush",
          "description": "向前靠近并连续抓击，留下粉色爪痕。",
          "sprite": "skill0",
          "damage": 3.8,
          "maxHits": 3,
          "moveSpeed": 240,
          "reach": 115
        },
        {
          "id": "pounce",
          "name": "猫咪飞扑",
          "type": "projectile",
          "description": "猫咪向前扑出并命中对手，可跳跃或防御。",
          "sprite": "skill1",
          "damage": 10.2,
          "projectileHeight": 66,
          "projectileSize": 34,
          "spriteWidth": 126,
          "prop": "prop0"
        },
        {
          "id": "spin",
          "name": "猫旋风",
          "type": "spin",
          "description": "低身旋转，粉色旋风连续打击周围。",
          "sprite": "skill2",
          "damage": 4.4,
          "maxHits": 3,
          "hitInterval": 0.2
        },
        {
          "id": "shop",
          "name": "便利店必杀",
          "type": "projectile",
          "description": "向前抛出购物袋、奶茶和零食，形成两次攻击。",
          "sprite": "skill3",
          "damage": 5.3,
          "projectileTimes": [
            0.2,
            0.39
          ],
          "spriteWidth": 92,
          "prop": "prop1",
          "gravity": 80,
          "projectileVy": -25
        }
      ],
      "name": "猫神",
      "short": "猫神",
      "en": "MAOSHEN",
      "team": "广州老友",
      "color": "#ff8ed3",
      "kind": "cat",
      "speed": 1.06,
      "power": 0.98,
      "specialType": "rush",
      "superType": "rushsuper",
      "specialName": "猫爪连击",
      "superName": "九命·猫之舞",
      "quote": "「奶茶未饮完，你就瞓低啦？」"
    },
  ],
  superSequences: {
    nansha: {
      hits: 10,
      interval: 0.125,
      damage: 3.7,
      finisher: 10.4,
      theme: "seeds",
    },
    liangguan: {
      hits: 8,
      interval: 0.145,
      damage: 4.6,
      finisher: 11.4,
      theme: "beer",
    },
    linghun: {
      hits: 9,
      interval: 0.135,
      damage: 4.1,
      finisher: 11.7,
      theme: "ghost",
    },
    jiba: {
      hits: 8,
      interval: 0.14,
      damage: 4.8,
      finisher: 12.2,
      theme: "fire",
    },
    chaoluoming: {
      hits: 10,
      interval: 0.12,
      damage: 3.6,
      finisher: 10.8,
      theme: "music",
    },
    "kun": {
      "hits": 9,
      "interval": 0.135,
      "damage": 4.1,
      "finisher": 11.7,
      "theme": "basketball"
    },
    "baolong": {
      "hits": 8,
      "interval": 0.145,
      "damage": 4.6,
      "finisher": 11.4,
      "theme": "donkey"
    },
    "maoshen": {
      "hits": 10,
      "interval": 0.12,
      "damage": 3.6,
      "finisher": 10.8,
      "theme": "cat"
    },
  },
  dimensions: {
    nansha: [206, 66],
    liangguan: [206, 70],
    linghun: [206, 66],
    jiba: [206, 70],
    chaoluoming: [206, 68],
    "kun": [206, 66],
    "baolong": [206, 70],
    "maoshen": [206, 64],

  },
};

// 2026-10-09用户确认八人样稿后接入。名称、台词、招式与战斗参数仍从运行配置读取。
// 03将本脚本登记在characters.js后、app.js前，并登记portrait_*素材键。
window.KofCharacterProfiles = {
  nansha: {
    portraitKey: "portrait_nansha",
    title: "瓜子在手，老友上场",
    background: "宵夜还未开席，南沙已经揣好一把瓜子。嗑两粒，热热身，再同老友过两招。",
    playstyle: "向前发射瓜子主题攻击；对手可以跳跃躲开或防御。",
    motif: "瓜子 / 金色",
    sources: ["当前角色配置", "南沙完整原图7FE24474-A616-4977-B8DC-B4896DF4C5F7.PNG与瓜子主题"],
    copyStatus: "身份标题与背景为待确认创作草稿",
  },
  liangguan: {
    portraitKey: "portrait_liangguan",
    title: "讲好两罐，今晚尽兴",
    background: "两罐把碰杯的气势带上了街场。先同老友打个招呼，再转个圈，让今晚热闹起来。",
    playstyle: "招牌必杀旋转攻击周围范围；满能量可释放连续大招。",
    motif: "啤酒 / 琥珀色",
    sources: ["当前角色配置", "两罐完整原图EA8E694D-002B-4BAD-9BCA-1F7628D71464.PNG与啤酒主题"],
    copyStatus: "身份标题与背景为待确认创作草稿",
  },
  linghun: {
    portraitKey: "portrait_linghun",
    title: "人可落败，灵魂在线",
    background: "饭局可以散，灵魂唔下班。老友约战一声响，他就带住灵魂波返场。",
    playstyle: "向前释放灵魂波；可跳跃躲开或防御。",
    motif: "灵魂波 / 冰蓝色",
    sources: ["当前角色配置与既有台词", "灵魂完整原图F4883E21-C10B-4BD6-8F1E-269FCAEBC7CF.PNG"],
    copyStatus: "身份标题与背景为待确认创作草稿",
  },
  jiba: {
    portraitKey: "portrait_jiba",
    title: "劲酒上头，宵夜埋单",
    background: "鸡霸落场，今晚的饭局就多了一道热菜。至于最后谁埋单，先问过他的拳头。",
    playstyle: "招牌必杀在近距离喷出火焰；满能量可释放连续大招。",
    motif: "劲酒 / 火焰",
    sources: ["当前角色配置与既有台词", "鸡霸完整原图5223CBBA-7FA6-47DB-A26A-012D188DCF97.PNG"],
    copyStatus: "身份标题与背景为待确认创作草稿",
  },
  chaoluoming: {
    portraitKey: "portrait_chaoluoming",
    title: "螺未炒好，副歌先到",
    background: "炒螺明一开嗓，街场就变成宵夜档的舞台。副歌未唱完，边个都唔准叫埋单。",
    playstyle: "向前发射音乐主题攻击；对手可以跳跃或防御。",
    motif: "音乐 / 粉紫色",
    sources: ["当前角色配置与既有台词", "炒螺明完整原图6AC4B08B-A679-4B49-A965-AEA497ADE239.PNG（用户本轮补充）"],
    copyStatus: "完整原图主题已核对；身份标题与背景故事仍为待确认创作草稿",
  },
  kun: {
    portraitKey: "portrait_kun",
    title: "球场，也是我的舞台",
    background: "抱住篮球站上街场，运球、舞步和RAP都要到位。球可唔入，出场气势要够。",
    playstyle: "四招包含突进、后撤投球、身边旋转与三段节奏攻击；U释放当前选中招式。",
    motif: "篮球 / 舞步 / RAP",
    sources: ["当前四招配置", "原图9509d13c8fcfd32b98083c94cf531092.jpg中的篮球、舞步、RAP主题"],
    copyStatus: "身份标题改写自原图主题，背景为待确认创作草稿",
  },
  baolong: {
    portraitKey: "portrait_baolong",
    title: "驴仔出场，牛欢喜仲热",
    background: "暴龙哥带住红花驴仔赴约，桌上仲有碗热辣牛欢喜。老友话要比划？笑住奉陪。",
    playstyle: "驴仔冲撞、菜碗弧线投掷、漫画文字连发与向前飞踢；骑驴是大招动作。",
    motif: "红花驴仔 / 牛欢喜",
    sources: ["当前四招配置", "原图b48c6ec60bef5713bdb3a1bf95ae2f3c.jpg", "原图招式返工记录"],
    copyStatus: "身份标题与背景为待确认创作草稿；没有独立伙伴电脑或第三名对战角色",
  },
  maoshen: {
    portraitKey: "portrait_maoshen",
    title: "奶茶在手，猫咪撑场",
    background: "便利店的袋子仲未放低，猫咪已经等住开场。猫神扶一扶眼镜，今晚打完再饮奶茶。",
    playstyle: "近身猫爪、猫咪飞扑、身边旋风与购物袋投掷；九命是招式名称，不提供复活。",
    motif: "猫咪 / 奶茶 / 便利店",
    sources: ["当前四招配置", "猫神原图（已粘贴2026-10-09下午5.52.48.tiff）及已有预览", "原图招式返工记录"],
    copyStatus: "身份标题与背景为待确认创作草稿",
  },
};

// 原版引擎备用角色资料，当前菜单未开放；保留兼容行为，不代表新增角色。
window.KofEngineFallbacks = {
  profiles: {
    kyo: ["ground", "eruption", "闇払い", "裏百八式・大蛇薙"],
    benimaru: ["electric", "storm", "雷靱拳", "雷光拳"],
    daimon: ["grapple", "grandthrow", "天地返し", "地獄極楽落とし"],
    goro: ["grapple", "grandthrow", "天地返し", "地獄極楽落とし"],
    terry: ["ground", "geyser", "能量波", "能量喷泉"],
    andy: ["projectile", "rushsuper", "飞翔拳", "超裂破弹"],
    joe: ["tornado", "storm", "飓风上勾拳", "双重飓风"],
    ryo: ["projectile", "rushsuper", "虎煌拳", "龙虎乱舞"],
    robert: ["projectile", "rushsuper", "龙击拳", "龙虎乱舞"],
    takuma: ["projectile", "rushsuper", "虎煌拳", "龙虎乱舞"],
    iori: ["ground", "rushsuper", "闇払い", "禁千弐百拾壱式・八稚女"],
    eiji: ["slash", "rushsuper", "斩铁波", "斩铁螳螂拳"],
    billy: ["spin", "storm", "旋风棍", "超火炎旋风棍"],
    heidern: ["projectile", "rushsuper", "十字斩", "终结处刑"],
    ralf: ["rush", "rushsuper", "格林机关炮", "超级机炮拳"],
    clark: ["grapple", "grandthrow", "超级阿根廷背摔", "终结阿根廷攻击"],
    athena: ["orb", "orbit", "精神力球", "闪光水晶波"],
    kensou: ["orb", "rushsuper", "超球弹", "神龙凄煌裂脚"],
    chin: ["flame", "flamethrower", "瓢箪击", "轰烂炎炮"],
    kim: ["uppercut", "rushsuper", "飞燕斩", "凤凰脚"],
    chang: ["spin", "storm", "铁球大回转", "铁球大暴走"],
    choi: ["uppercut", "storm", "龙卷疾风斩", "真！超绝龙卷疾风斩"],
    mai: ["fan", "rushsuper", "花蝶扇", "超必杀忍蜂"],
    yuri: ["projectile", "rushsuper", "虎煌拳", "飞燕凤凰脚"],
    king: ["projectile", "rushsuper", "毒蛇击", "幻影之舞"],
    saisyu: ["ground", "eruption", "闇払い", "裏百八式・大蛇薙"],
    saishu: ["ground", "eruption", "闇払い", "裏百八式・大蛇薙"],
    rugal: ["ground", "rushsuper", "烈风拳", "帝王压杀"],
    omegarugal: ["ground", "rushsuper", "烈风拳", "帝王压杀"],
  },
  dimensions: {
    kyo: [206, 64],
    benimaru: [216, 60],
    daimon: [242, 82],
    goro: [242, 82],
    terry: [200, 66],
    andy: [200, 60],
    joe: [212, 64],
    ryo: [202, 70],
    robert: [204, 66],
    takuma: [206, 72],
    iori: [184, 66],
    eiji: [188, 66],
    billy: [182, 62],
    heidern: [228, 68],
    ralf: [206, 72],
    clark: [210, 76],
    athena: [182, 58],
    kensou: [188, 60],
    chin: [172, 70],
    kim: [212, 66],
    chang: [250, 102],
    choi: [144, 60],
    mai: [184, 60],
    yuri: [184, 60],
    king: [198, 62],
    saisyu: [204, 70],
    saishu: [204, 70],
    rugal: [224, 78],
    omegarugal: [224, 78],
  },
  kinds: {
    fire: ["ground", "eruption", "火焰波", "究极爆炎"],
    electric: ["electric", "storm", "雷光击", "雷电风暴"],
    grapple: ["grapple", "grandthrow", "指令投", "究极连环投"],
    rush: ["rush", "rushsuper", "突进连击", "究极乱舞"],
    wave: ["projectile", "volley", "气功波", "究极气功波"],
    slash: ["slash", "rushsuper", "斩击波", "究极连斩"],
  },
};

// 对战规则与电脑逻辑，配置见 data/；算法保留原版。
!(function (e) {
  "use strict";
  const t = window.KofSettings.floor,
    i = (e, t, i) => Math.max(t, Math.min(i, e)),
    s = (e, t) => (Number.isFinite(e) ? e : t),
    a = [
      "super",
      "uppercut",
      "specialBack",
      "special",
      "dodge",
      "jump",
      "kick",
      "punch",
    ],
    n = ["special", "specialBack", "uppercut"],
    r = Object.freeze(window.KofSettings.difficulty),
    o = Object.freeze(window.KofCharacters.superSequences),
    c = Object.freeze({}),
    h = Object.assign(
      {},
      window.KofEngineFallbacks.profiles,
      Object.fromEntries(
        window.KofCharacters.roster.map((c) => [
          c.id,
          [c.specialType, c.superType, c.specialName, c.superName],
        ]),
      ),
    ),
    u = window.KofEngineFallbacks.kinds,
    p = Object.assign(
      {},
      window.KofEngineFallbacks.dimensions,
      window.KofCharacters.dimensions,
    );
  class d {
    constructor(e, a = {}) {
      ((this.roster = Array.isArray(e)
        ? e.filter((e) => e && null != e.id)
        : []),
        (this.options = a || {}),
        (this.onEvent = "function" == typeof a.onEvent ? a.onEvent : () => {}),
        (this.random = "function" == typeof a.random ? a.random : Math.random),
        (this.roundTime = i(
          s(a.roundTime, window.KofSettings.roundTime),
          20,
          180,
        )),
        (this.roundsToWin = i(
          Math.round(s(a.roundsToWin, window.KofSettings.roundsToWin)),
          1,
          3,
        )),
        (this.difficulty = r[a.difficulty]
          ? a.difficulty
          : window.KofSettings.defaultDifficulty),
        (this.cpuPreset = r[this.difficulty]),
        (this.cpuDamage = i(s(a.cpuDamage, this.cpuPreset.damage), 0.35, 1.4)),
        (this.cpuSpeed = i(s(a.cpuSpeed, this.cpuPreset.speed), 0.45, 1.3)),
        (this.W = window.KofSettings.width),
        (this.H = window.KofSettings.height),
        (this.floor = t),
        (this.phase = "result"),
        (this.phaseTime = 0),
        (this.round = 1),
        (this.roundWins = [0, 0]),
        (this.winner = -1),
        (this.roundWinner = -1),
        (this.timeLeft = this.roundTime),
        (this.fighters = []),
        (this.projectiles = []),
        (this.effects = []),
        (this.hitstop = 0),
        (this.shake = 0),
        (this.flash = 0),
        (this.elapsed = 0),
        (this.lastEvent = null),
        (this._projectileId = 0),
        (this._prevInput = {}),
        (this._ai = null),
        (this.superScene = null),
        (this.lastSuper = null),
        (this._superSequenceId = 0));
    }
    setDifficulty(e) {
      ((this.difficulty = r[e] ? e : window.KofSettings.defaultDifficulty),
        (this.cpuPreset = r[this.difficulty]),
        (this.cpuDamage = this.cpuPreset.damage),
        (this.cpuSpeed = this.cpuPreset.speed));
      const t = this.fighters[1];
      return (
        t &&
          ((t.speed =
            186 * this._rating(t.character.speed, 186) * this.cpuSpeed),
          (t.damageMultiplier =
            this._rating(t.character.power, 1) * this.cpuDamage)),
        this._ai &&
          ((this._ai.timer = 0.35),
          (this._ai.current = {}),
          (this._ai.observations = [])),
        this.difficulty
      );
    }
    _rand() {
      return i(s(this.random(), 0.5), 0, 0.999999);
    }
    _key(e) {
      let t = String((e && (e.id || e.en)) || "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
      if (h[t]) return t;
      const i = String((e && e.en) || "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
      return (
        Object.keys(h)
          .sort((e, t) => t.length - e.length)
          .find((e) => t.startsWith(e) || i.startsWith(e) || i.endsWith(e)) || t
      );
    }
    _profile(e) {
      const t = this._key(e),
        i = h[t] || u[e && e.kind] || u.wave,
        selected = e?.skills?.[this.skillChoices?.[e.id] ?? e.defaultSkill ?? 0],
        s = selected?.type || (e && e.specialType) || i[0],
        a = (e && e.superType) || i[1];
      return {
        key: t,
        specialType: "wave" === s ? "projectile" : s,
        superType: "pillar" === a ? "geyser" : a,
        specialName: selected?.name || (e && e.specialName) || i[2],
        superName: (e && e.superName) || i[3],
      };
    }
    getMoveList(e) {
      const t =
          "object" == typeof e
            ? e
            : this.roster.find((t) => String(t.id) === String(e)) ||
              this.roster[0] ||
              {},
        i = this._profile(t),
        s = {
          ground: "贴地飞行的能量波，可以跳跃躲开。",
          electric: "身前爆发雷电，适合近距离迎击。",
          grapple: "贴近对手后投掷，能够突破防御。",
          rush: "向前突进连续攻击，距离过远会落空。",
          uppercut: "跃起向上攻击，可以拦截跳跃。",
          spin: "旋转攻击周围较大的范围。",
          fan: "掷出花蝶扇，适合中距离牵制。",
          tornado: "向前释放旋风，封锁地面空间。",
          slash: "向前释放斩击波。",
          orb: "发射精神力球，可以跳跃或防御。",
          flame: "近距离喷出火焰。",
          projectile: "向前发射能量波，可以跳跃或防御。",
        };
      const chosen = t.skills?.[this.skillChoices?.[t.id] ?? t.defaultSkill ?? 0];
      if (chosen) { i.specialName=chosen.name;i.specialType=chosen.type; }
      return {
        special: i.specialName,
        super: i.superName,
        specialName: i.specialName,
        superName: i.superName,
        kind: i.specialType,
        superKind: i.superType,
        description: chosen?.description || ({
          kun: "先后撤一步，再向前投出篮球；可跳跃躲开或防御。",
          baolong: "向前冲撞并连续攻击，距离过远会落空。",
          maoshen: "近身猫爪连击，配合前进靠近对手，可以防御。",
        })[t.id] || s[i.specialType] || s.projectile,
        superDescription:
          "能量 MAX 后发动特写蓄势，命中后连续追击，最后一击强力击飞。",
        commands: [
          {
            motion: "236",
            action: "special",
            label: "↓↘→ + 拳 / 重击",
            name: i.specialName,
          },
          {
            motion: "214",
            action: "specialBack",
            label: "↓↙← + 拳 / 重击",
            name: t.skills?.[1]?.name || "回身反击",
          },
          {
            motion: "623",
            action: "uppercut",
            label: "→↓↘ + 拳 / 重击",
            name: t.skills?.[2]?.name || "升龙迎击",
          },
          {
            motion: "236236",
            action: "super",
            label: "↓↘→↓↘→ + 拳 / 重击",
            name: i.superName,
          },
        ],
      };
    }
    chooseSkill(id, index) {
      const character=this.roster.find(c=>c.id===id);
      if(!character?.skills?.[index])return false;
      (this.skillChoices ||= {})[id]=index;
      return true;
    }
    getSkills(id) {
      return this.roster.find(c=>c.id===id)?.skills || [];
    }
    start(e, t) {
      if (!this.roster.length)
        throw new Error("KofEngine requires at least one character.");
      return (
        (this._playerCharacter =
          this.roster.find((t) => String(t.id) === String(e)) ||
          this.roster[0]),
        (this._cpuCharacter =
          this.roster.find((e) => String(e.id) === String(t)) ||
          this.roster.find((e) => e.id !== this._playerCharacter.id) ||
          this.roster[0]),
        (this.round = 1),
        (this.roundWins = [0, 0]),
        (this.winner = -1),
        (this.roundWinner = -1),
        (this.elapsed = 0),
        (this._projectileId = 0),
        (this._prevInput = {}),
        this._beginRound(!0),
        this
      );
    }
    _rating(e, t) {
      return Number.isFinite(e)
        ? e > 0.4 && e <= 1.6
          ? i(e, 0.82, 1.18)
          : e >= 1 && e <= 10
            ? 0.88 + 0.022 * e
            : i(e / t, 0.82, 1.18)
        : 1;
    }
    _newFighter(e, a, n) {
      const r = p[this._key(e)] || [196, 64],
        o = i(s(e.hitHeight, r[0]), 120, 270),
        c = i(s(e.hitWidth, r[1]), 48, 112);
      return {
        id: e.id,
        index: a,
        character: e,
        profile: this._profile(e),
        x: 0 === a ? 265 : 695,
        y: t,
        vx: 0,
        vy: 0,
        facing: 0 === a ? 1 : -1,
        hp: 100,
        maxHp: 100,
        power: n || 0,
        state: "idle",
        stateTime: 0,
        attack: null,
        width: c,
        height: o,
        crouchHeight: Math.round(0.62 * o),
        onGround: !0,
        crouching: !1,
        guarding: !1,
        guardIntent: !1,
        explicitGuard: !1,
        stun: 0,
        invuln: 0,
        recovery: 0,
        dodgeCooldown: 0,
        combo: 0,
        comboTimer: 0,
        maxCombo: 0,
        damageDealt: 0,
        hitsLanded: 0,
        damageTaken: 0,
        speed: 186 * this._rating(e.speed, 186) * (1 === a ? this.cpuSpeed : 1),
        damageMultiplier:
          this._rating(e.power, 1) * (1 === a ? this.cpuDamage : 1),
        inputBuffer: null,
        input: {},
        _lastInput: {},
        _lastCommandId: null,
        _dodgeDirection: 0,
        _airAttacks: 0,
        _juggles: 0,
        _chargeAnnounced: !1,
        _superArmor: !1,
        _timeSinceHit: 10,
      };
    }
    _beginRound(e) {
      const t = e ? [0, 0] : this.fighters.map((e) => Math.min(65, e.power));
      ((this.fighters = [
        this._newFighter(this._playerCharacter, 0, t[0]),
        this._newFighter(this._cpuCharacter, 1, t[1]),
      ]),
        (this.phase = "intro"),
        (this.phaseTime = 0),
        (this.timeLeft = this.roundTime),
        (this.roundWinner = -1),
        (this.projectiles = []),
        (this.effects = []),
        (this.hitstop = 0),
        (this.shake = 0),
        (this.flash = 0),
        (this.superScene = null),
        (this.lastSuper = null),
        (this._ai = {
          timer: 0.7,
          current: {},
          actionTime: 0,
          offenseCooldown: 0,
          specialCooldown: 0,
          observations: [],
        }),
        this._emit({
          type: "round",
          round: this.round,
          number: this.round,
          who: -1,
          wins: this.roundWins.slice(),
          x: 480,
          y: 200,
        }));
    }
    _setState(e, t) {
      e.state !== t && ((e.state = t), (e.stateTime = 0));
    }
    _emit(e) {
      this.lastEvent = e;
      try {
        this.onEvent(e);
      } catch (e) {}
    }
    _effect(e, t, i, s, a, n) {
      (this.effects.push(
        Object.assign(
          { type: e, x: t, y: i, color: s, life: a, maxLife: a, t: 0 },
          n || {},
        ),
      ),
        this.effects.length > 80 &&
          this.effects.splice(0, this.effects.length - 80));
    }
    _decayPresentation(e) {
      (this.lastSuper &&
        this.elapsed >= this.lastSuper.expiresAt &&
        (this.lastSuper = null),
        (this.shake = Math.max(0, this.shake - 42 * e)),
        (this.flash = Math.max(0, this.flash - 3.5 * e)));
      for (const t of this.effects) ((t.life -= e), (t.t += e));
      this.effects = this.effects.filter((e) => e.life > 0);
    }
    update(e, t = c) {
      if (!(e = i(s(e, 0), 0, 0.05)) || !this.fighters.length) return;
      if (
        ((t = t && "object" == typeof t ? t : c),
        (this.elapsed += e),
        this._decayPresentation(e),
        "fight" !== this.phase)
      )
        return (
          (this.phaseTime += e),
          this._updateIntermission(e),
          (this._prevInput = Object.assign({}, t)),
          void (this.fighters[0]._lastInput = Object.assign({}, t))
        );
      if (
        (this._prepareInput(
          this.fighters[0],
          t,
          e,
          this.hitstop > 0 ||
            !(!this.superScene || "prelude" !== this.superScene.phase),
        ),
        (this._prevInput = Object.assign({}, t)),
        this.superScene && "prelude" === this.superScene.phase)
      )
        return void this._tickSuperScene(e);
      if (this.hitstop > 0)
        return void (this.hitstop = Math.max(0, this.hitstop - e));
      ((this.phaseTime += e), (this.timeLeft = Math.max(0, this.timeLeft - e)));
      const a = this._decideCPU(e);
      this._prepareInput(this.fighters[1], a, e, !1);
      for (const e of this.fighters) {
        const t = this.fighters[1 - e.index];
        !e.attack &&
          e.stun <= 0 &&
          "dodge" !== e.state &&
          (e.facing = t.x >= e.x ? 1 : -1);
        const i = e.input,
          s = 1 === e.facing ? i.left : i.right;
        ((e.explicitGuard = !!i.guard), (e.guardIntent = !(!i.guard && !s)));
      }
      for (const t of this.fighters)
        if (
          (this._stepFighter(t, e),
          this.superScene && "prelude" === this.superScene.phase)
        )
          return;
      this._separateBodies();
      for (const e of this.fighters) this._processAttack(e);
      this._updateProjectiles(e);
      for (const e of this.fighters) this._finishAttack(e);
      this._tickSuperScene(e);
      const [n, r] = this.fighters;
      if (n.hp <= 0 || r.hp <= 0)
        this._endRound(n.hp <= 0 && r.hp <= 0 ? -1 : n.hp > 0 ? 0 : 1, "ko");
      else if (this.timeLeft <= 0) {
        const e = n.hp - r.hp;
        this._endRound(Math.abs(e) < 0.01 ? -1 : e > 0 ? 0 : 1, "time");
      }
    }
    _updateIntermission(e) {
      for (const s of this.fighters)
        ((s.stateTime += e),
          "ko" === this.phase &&
            ((s.vx *= Math.exp(-6 * e)),
            (s.x = i(s.x + s.vx * e, 45, 915)),
            (s.y < t || s.vy < 0) &&
              ((s.vy += 1820 * e),
              (s.y += s.vy * e),
              s.y >= t && ((s.y = t), (s.vy = 0), (s.onGround = !0)))));
      "intro" === this.phase && this.phaseTime >= 2.45
        ? ((this.phase = "fight"),
          (this.phaseTime = 0),
          (this._ai.timer = 0.48),
          this._emit({
            type: "fight",
            round: this.round,
            who: -1,
            x: 480,
            y: 235,
          }))
        : "ko" === this.phase &&
          this.phaseTime >= 3 &&
          (this.roundWins[0] >= this.roundsToWin ||
          this.roundWins[1] >= this.roundsToWin
            ? ((this.phase = "result"),
              (this.phaseTime = 0),
              (this.winner = this.roundWins[0] >= this.roundsToWin ? 0 : 1),
              this._emit({
                type: "result",
                winner: this.winner,
                who: this.winner,
                wins: this.roundWins.slice(),
                x: 480,
                y: 230,
              }))
            : ((this.round += 1), this._beginRound(!1)));
    }
    _tickSuperScene(e) {
      const t = this.superScene;
      if (!t) return;
      const i =
        "prelude" === t.phase
          ? Math.min(e, Math.max(0, t.prelude - t.phaseTime))
          : e;
      ((t.t += i), (t.phaseTime += i));
      const s = this.fighters[t.owner];
      if ("prelude" === t.phase)
        return (
          (s.stateTime += e),
          void (
            t.phaseTime >= t.prelude &&
            ((t.phase = "release"),
            (t.phaseTime = 0),
            (s.stateTime = 0),
            (this.flash = 0.55),
            (this.shake = 7),
            this._emit({
              type: "superrelease",
              who: t.owner,
              owner: t.owner,
              target: t.target,
              sequenceId: t.sequenceId,
              characterId: t.characterId,
              moveName: t.name,
              totalHits: t.totalHits,
              color: t.color,
              x: s.x,
              y: s.y - 0.57 * s.height,
            }))
          )
        );
      const a = s.attack && s.attack.sequenceId === t.sequenceId,
        n = this.projectiles.some(
          (e) => e.sourceAttack && e.sourceAttack.sequenceId === t.sequenceId,
        );
      ((!a && !n) || t.t > 8) &&
        ((this.lastSuper = Object.assign({}, t, {
          expiresAt: this.elapsed + 0.45,
        })),
        (this.superScene = null));
    }
    _superImpact(e, t, i, s, a) {
      if (!i.cinematic) return;
      const n = this.superScene;
      if (n && n.sequenceId === i.sequenceId) {
        ((n.sequenceIndex = i.sequenceIndex),
          a || ((n.hitIndex += 1), (n.connected = !0)),
          (n.blocked = a),
          (n.lastHitTime = n.t));
        const e = i.finisher ? "finisher" : "combo";
        n.phase !== e && ((n.phase = e), (n.phaseTime = 0));
      }
      const r = {
        type: "superhit",
        who: e.index,
        owner: e.index,
        target: t.index,
        sequenceId: i.sequenceId,
        sequenceIndex: i.sequenceIndex,
        totalHits: i.totalHits,
        characterId: e.id,
        moveName: i.name,
        color: e.character.color,
        damage: s,
        blocked: a,
        finisher: !!i.finisher,
        combo: a ? 0 : e.combo,
        x: i.x,
        y: i.y,
        facing: i.facing || e.facing,
        hp: t.hp,
      };
      (this._emit(r),
        i.finisher &&
          (a ||
            ((this.hitstop = Math.max(this.hitstop, 0.18)),
            (this.shake = Math.max(this.shake, 17)),
            (this.flash = Math.max(this.flash, 0.65)),
            this._effect("finisher", i.x, i.y, e.character.color, 0.55, {
              size: 140,
            })),
          this._emit(Object.assign({}, r, { type: "superfinisher" }))));
    }
    _prepareInput(e, t, i, s) {
      ((e.input = t),
        e.inputBuffer &&
          !s &&
          ((e.inputBuffer.life -= i),
          e.inputBuffer.life <= 0 && (e.inputBuffer = null)));
      const n = t.command,
        r = n && (null == n.id ? n : n.id);
      if (n && a.includes(n.action) && r !== e._lastCommandId)
        return (
          (e._lastCommandId = r),
          (e.inputBuffer = {
            action: n.action,
            life: "super" === n.action ? 0.38 : 0.28,
            command: n,
          }),
          void (e._lastInput = Object.assign({}, t))
        );
      for (const i of a)
        if (t[i] && !e._lastInput[i]) {
          e.inputBuffer = { action: i, life: "super" === i ? 0.32 : 0.22 };
          break;
        }
      e._lastInput = Object.assign({}, t);
    }
    _stepFighter(e, s) {
      ((e.stateTime += s),
        (e.stun = Math.max(0, e.stun - s)),
        (e.invuln = Math.max(0, e.invuln - s)),
        (e.recovery = Math.max(0, e.recovery - s)),
        (e.dodgeCooldown = Math.max(0, e.dodgeCooldown - s)),
        (e.comboTimer = Math.max(0, e.comboTimer - s)),
        (e._timeSinceHit += s),
        e.comboTimer || (e.combo = 0),
        (e.onGround = e.y >= 441.9 && e.vy >= 0));
      const a = e.input,
        r = (a.right ? 1 : 0) - (a.left ? 1 : 0);
      if (e.stun > 0)
        ((e.guarding = "block" === e.state), (e.vx *= Math.exp(-8.3 * s)));
      else {
        if (
          (("hurt" !== e.state && "block" !== e.state) ||
            (this._setState(e, e.onGround ? "idle" : "jump"),
            e.onGround && (e.vx = 0)),
          e.attack && e.inputBuffer && e.attack.connected)
        ) {
          const t = e.inputBuffer.action,
            i = "punch" === e.attack.key || "kick" === e.attack.key,
            s = e.attack.projectileTimes.length > 0,
            a = s ? e.attack.projectileTimes[0] : e.attack.activeStart,
            r = s ? e.attack.duration - 0.08 : e.attack.activeEnd + 0.16;
          e.onGround &&
            ("super" === t || (n.includes(t) && i)) &&
            e.attack.t > a + 0.025 &&
            e.attack.t < r &&
            ("super" !== t || e.power >= 99.9) &&
            ((e.attack = null), (e.recovery = 0), this._startAction(e, t));
        }
        if (!e.attack && "dodge" !== e.state && e.recovery <= 0) {
          let t = e.inputBuffer && e.inputBuffer.action;
          (!t && a.punch && (t = "punch"),
            !t && a.kick && (t = "kick"),
            t && this._startAction(e, t));
        }
        if ("dodge" === e.state)
          ((e.guarding = !1),
            (e.crouching = !1),
            (e.vx =
              e.stateTime < 0.25
                ? 255 * e._dodgeDirection
                : e.vx * Math.exp(-18 * s)),
            e.stateTime >= 0.06 &&
              e.stateTime < 0.36 &&
              (e.invuln = Math.max(e.invuln, 0.04)),
            e.stateTime >= 0.51 &&
              (this._setState(e, e.onGround ? "idle" : "jump"),
              (e.vx *= 0.15),
              (e.recovery = 0.075)));
        else if (e.attack) {
          const t = e.attack;
          if (
            ((e.guarding = !1),
            (e.crouching = "crouch" === t.stance && e.onGround),
            t.cinematic && "rushsuper" === t.kind && t.connected)
          ) {
            const i = (this.fighters[1 - e.index].x - e.x) * e.facing;
            e.vx =
              t.hits < t.maxHits
                ? e.facing * Math.min(180, 7 * Math.max(0, i - 102))
                : 0;
          } else
            t.moveSpeed && t.t >= t.moveStart && t.t < t.moveEnd
              ? (e.vx = e.facing * t.moveSpeed)
              : e.onGround && (e.vx *= Math.exp(-24 * s));
          null != t.jumpAt &&
            !t.jumped &&
            t.t >= t.jumpAt &&
            ((t.jumped = !0),
            (e.y = Math.min(440, e.y)),
            (e.vy = t.jumpVelocity || -570),
            (e.onGround = !1));
        } else if (e.onGround)
          if (
            ((e.crouching = !!a.down),
            (e.guarding = e.guardIntent && !a.charge),
            !a.charge || r || a.down)
          )
            if (a.down) ((e.vx = 0), this._setState(e, "crouch"));
            else if (r) {
              const t = r !== e.facing;
              ((e.vx = r * e.speed * (t ? 0.77 : a.guard ? 0.53 : 1)),
                this._setState(e, "walk"));
            } else ((e.vx = 0), this._setState(e, "idle"));
          else
            ((e.vx = 0),
              "charge" !== e.state &&
                (this._setState(e, "charge"),
                this._emit({
                  type: "charge",
                  who: e.index,
                  x: e.x,
                  y: e.y - 55,
                  color: e.character.color,
                })),
              (e.power = Math.min(100, e.power + 27 * s)));
        else
          ((e.guarding = !1),
            (e.crouching = !1),
            (e.vx +=
              (r * e.speed * 0.77 - e.vx) * Math.min(1, s * (r ? 8 : 2))),
            this._setState(e, "jump"));
      }
      if (
        (e.attack && ((e.attack._lastT = e.attack.t), (e.attack.t += s)),
        (e.x = i(e.x + e.vx * s, 45, 915)),
        e.y < t || e.vy < 0)
      )
        if (((e.vy += 1820 * s), (e.y += e.vy * s), e.y >= t)) {
          const i = e.vy;
          ((e.y = t),
            (e.vy = 0),
            (e.onGround = !0),
            (e._airAttacks = 0),
            (e._juggles = 0),
            "jump" === e.state && this._setState(e, "idle"),
            i > 180 &&
              (this._effect("dust", e.x, t, "#e7d9bb", 0.32, { size: 30 }),
              this._emit({
                type: "land",
                who: e.index,
                x: e.x,
                y: t,
                heavy: i > 610,
              })));
        } else e.onGround = !1;
      else ((e.y = t), (e.onGround = !0));
    }
    _startAction(e, i) {
      if (e.stun > 0 || e.hp <= 0) return !1;
      const s = !e.onGround;
      if ("super" === i && (e.power < 99.9 || s))
        return ((e.inputBuffer = null), !1);
      if ("jump" === i)
        return (
          !!e.onGround &&
          ((e.inputBuffer = null),
          (e.attack = null),
          (e.crouching = !1),
          (e.guarding = !1),
          (e.y = 440),
          (e.vy = -750),
          (e.onGround = !1),
          (e.vx =
            ((e.input.right ? 1 : 0) - (e.input.left ? 1 : 0)) * e.speed * 0.9),
          (e._airAttacks = 0),
          this._setState(e, "jump"),
          this._effect("dust", e.x, t, "#ddc7a7", 0.28, { size: 24 }),
          this._emit({ type: "jump", who: e.index, x: e.x, y: e.y }),
          !0)
        );
      if ("dodge" === i)
        return !(
          !e.onGround ||
          e.dodgeCooldown > 0 ||
          ((e.inputBuffer = null),
          (e.dodgeCooldown = 0.94),
          (e._dodgeDirection =
            (e.input.right ? 1 : 0) - (e.input.left ? 1 : 0) || -e.facing),
          this._setState(e, "dodge"),
          (e.stateTime = 0),
          this._emit({
            type: "dodge",
            who: e.index,
            x: e.x,
            y: e.y - 55,
            color: e.character.color,
          }),
          0)
        );
      const a = n.includes(i);
      if ("punch" !== i && "kick" !== i && !a && "super" !== i) return !1;
      if (s && (a || "super" === i || e._airAttacks >= 1)) return !1;
      const r = this._makeAttack(e, i);
      return (
        !!r &&
        ((r.command = (e.inputBuffer && e.inputBuffer.command) || null),
        (e.inputBuffer = null),
        (e.attack = r),
        (e.guarding = !1),
        this._setState(e, a ? "special" : i),
        (e.stateTime = 0),
        s && (e._airAttacks += 1),
        "super" === i
          ? ((e.power = 0),
            (e.vx = 0),
            (e.invuln = Math.max(e.invuln, 0.36)),
            (this.hitstop = 0),
            (this.flash = 0.9),
            (this.shake = Math.max(this.shake, 6)),
            (r.sequenceId = ++this._superSequenceId),
            (this.superScene = {
              id: r.sequenceId,
              sequenceId: r.sequenceId,
              owner: e.index,
              target: 1 - e.index,
              characterId: e.id,
              name: r.name,
              color: e.character.color,
              theme: r.theme || e.profile.key,
              phase: "prelude",
              t: 0,
              phaseTime: 0,
              prelude: 0.92,
              totalHits: r.totalHits || r.maxHits,
              hitIndex: 0,
              sequenceIndex: 0,
              connected: !1,
              blocked: !1,
            }),
            this._effect("super", e.x, e.y - 75, e.character.color, 0.95, {
              size: 145,
            }),
            this._emit({
              type: "super",
              who: e.index,
              owner: e.index,
              target: 1 - e.index,
              x: e.x,
              y: e.y - 75,
              color: e.character.color,
              kind: e.profile.superType,
              moveName: r.name,
              characterId: e.id,
              sequenceId: r.sequenceId,
              totalHits: this.superScene.totalHits,
              prelude: 0.92,
            }))
          : a
            ? this._emit({
                type: "special",
                who: e.index,
                x: e.x,
                y: e.y - 72,
                color: e.character.color,
                kind: r.kind,
                moveName: r.name,
                variant: r.variant,
                command: r.command,
              })
            : this._emit({
                type: "swing",
                who: e.index,
                kind: i,
                x: e.x,
                y: e.y - 70,
              }),
        !0)
      );
    }
    _makeAttack(e, t) {
      const i = t;
      n.includes(t) && (t = "special");
      const s = !!e.input.down && e.onGround,
        a = !e.onGround,
        r = Math.round(0.57 * e.height),
        c = {
          key: t,
          variant: i,
          name:
            "punch" === t
              ? "轻拳"
              : "kick" === t
                ? s
                  ? "下段扫踢"
                  : "重脚"
                : "",
          kind: "melee",
          t: 0,
          _lastT: 0,
          duration: 0.32,
          activeStart: 0.105,
          activeEnd: 0.175,
          reach: 98,
          height: s
            ? 0.55 * e.crouchHeight
            : a
              ? 0.39 * e.height
              : 0.63 * e.height,
          radius: 33,
          damage: 4.8,
          chip: 0,
          hitstun: 0.245,
          blockstun: 0.14,
          knockback: 152,
          launch: 0,
          level: a ? "overhead" : "mid",
          stance: s ? "crouch" : a ? "air" : "stand",
          connected: !1,
          hits: 0,
          maxHits: 1,
          hitInterval: 0.16,
          lastHit: -100,
          targetHits: {},
          projectileTimes: [],
          spawned: 0,
          moveSpeed: 0,
          moveStart: 0,
          moveEnd: 0,
          unblockable: !1,
        };
      if ("special" === t && e.character.skills) {
        const list=e.character.skills;
        const index=i==='specialBack'?1:i==='uppercut'?2:e.index===1?Math.floor(this._rand()*list.length):this.skillChoices?.[e.id]??e.character.defaultSkill??0;
        const skill=list[index];
        Object.assign(c,{name:skill.name,kind:skill.type,skill:skill.id,spriteAction:skill.sprite,prop:skill.prop||'prop0',spriteWidth:skill.spriteWidth||50,words:skill.words,
          duration:.78,activeStart:.17,activeEnd:.62,damage:skill.damage,chip:.7,hitstun:.28,blockstun:.2,knockback:75,reach:skill.reach||145,radius:50,height:r,stance:'stand'});
        if(skill.type==='projectile')Object.assign(c,{activeEnd:-1,projectileTimes:skill.projectileTimes||[.24],projectileKind:'projectile',projectileSpeed:skill.id==='food'?430:520,projectileSize:skill.projectileSize||25,projectileHeight:skill.projectileHeight,gravity:skill.gravity||0,projectileVy:skill.projectileVy||0,knockback:skill.projectileTimes?55:180});
        if(skill.type==='rush')Object.assign(c,{maxHits:skill.maxHits||3,hitInterval:skill.hitInterval||.16,moveSpeed:skill.moveSpeed||280,moveStart:.09,moveEnd:.56,duration:.86});
        if(skill.type==='spin')Object.assign(c,{maxHits:skill.maxHits||3,hitInterval:skill.hitInterval||.2,activeEnd:.76,duration:1.0,reach:165});
        if(skill.backstep)Object.assign(c,{moveSpeed:-160,moveStart:.01,moveEnd:.19});
        if(e.index===1){const delay=this.cpuPreset.telegraph;c.activeStart+=delay;if(c.activeEnd>=0)c.activeEnd+=delay;c.duration+=delay;c.projectileTimes=c.projectileTimes.map(time=>time+delay);c.moveStart+=delay;c.moveEnd+=delay;}
        return c;
      }
      if ("punch" === t)
        (s && ((c.reach = 92), (c.damage = 4.4), (c.duration = 0.3)),
          a && ((c.damage = 5.5), (c.duration = 0.35), (c.reach = 102)));
      else if ("kick" === t)
        (Object.assign(c, {
          duration: 0.51,
          activeStart: 0.2,
          activeEnd: 0.3,
          reach: s ? 130 : 145,
          radius: s ? 28 : 40,
          damage: s ? 7.6 : 8.6,
          hitstun: 0.33,
          blockstun: 0.19,
          knockback: 245,
          height: s ? 29 : a ? 0.4 * e.height : 0.52 * e.height,
          level: s ? "low" : a ? "overhead" : "mid",
        }),
          s && (c.launch = -185),
          a &&
            ((c.activeStart = 0.13),
            (c.activeEnd = 0.25),
            (c.duration = 0.43)));
      else if ("special" === t) {
        const t =
          "uppercut" === i
            ? "uppercut"
            : "specialBack" === i
              ? "spin"
              : e.profile.specialType;
        (Object.assign(c, {
          name: e.profile.specialName,
          kind: t,
          duration: 0.7,
          activeStart: 0.21,
          activeEnd: 0.34,
          damage: 11,
          chip: 1.1,
          hitstun: 0.36,
          blockstun: 0.22,
          knockback: 230,
          reach: 146,
          radius: 46,
          height: r,
          stance: "stand",
        }),
          ["projectile", "ground", "orb", "fan", "tornado", "slash"].includes(t)
            ? ((c.projectileTimes = [0.245]),
              (c.activeEnd = -1),
              (c.projectileKind = t),
              (c.projectileSpeed =
                "tornado" === t ? 350 : "fan" === t ? 470 : 485),
              (c.projectileSize =
                "tornado" === t
                  ? 36
                  : "slash" === t
                    ? 31
                    : "ground" === t
                      ? 25
                      : 22),
              (c.damage = "ground" === t ? 10.8 : 10.2))
            : "electric" === t
              ? Object.assign(c, {
                  activeStart: 0.16,
                  activeEnd: 0.34,
                  reach: 151,
                  radius: 57,
                  damage: 12.2,
                  launch: -155,
                  duration: 0.67,
                })
              : "grapple" === t
                ? Object.assign(c, {
                    activeStart: 0.19,
                    activeEnd: 0.27,
                    reach: 86,
                    damage: 14.2,
                    unblockable: !0,
                    launch: -535,
                    knockback: 235,
                    hitstun: 0.68,
                    duration: 0.94,
                    moveSpeed: 140,
                    moveStart: 0.01,
                    moveEnd: 0.13,
                  })
                : "rush" === t
                  ? Object.assign(c, {
                      activeStart: 0.17,
                      activeEnd: 0.61,
                      duration: 0.86,
                      damage: 4.8,
                      hitstun: 0.21,
                      maxHits: 3,
                      hitInterval: 0.16,
                      reach: 110,
                      knockback: 75,
                      moveSpeed: 325,
                      moveStart: 0.12,
                      moveEnd: 0.55,
                    })
                  : "uppercut" === t
                    ? (Object.assign(c, {
                        activeStart: 0.12,
                        activeEnd: 0.43,
                        duration: 0.82,
                        damage: 12.3,
                        reach: 108,
                        radius: 69,
                        height: 0.6 * e.height,
                        launch: -490,
                        knockback: 185,
                        hitstun: 0.54,
                        jumpAt: 0.1,
                        jumpVelocity: -565,
                        moveSpeed: 125,
                        moveStart: 0.08,
                        moveEnd: 0.38,
                      }),
                      (e.invuln = Math.max(e.invuln, 0.16)))
                    : "spin" === t
                      ? Object.assign(c, {
                          activeStart: 0.17,
                          activeEnd: 0.64,
                          duration: 0.91,
                          damage: 5.4,
                          reach: 165,
                          radius: 64,
                          maxHits: 2,
                          hitInterval: 0.24,
                          knockback: 125,
                          hitstun: 0.27,
                        })
                      : "flame" === t &&
                        Object.assign(c, {
                          activeStart: 0.18,
                          activeEnd: 0.35,
                          duration: 0.7,
                          reach: 188,
                          radius: 59,
                          damage: 11.8,
                          height: r,
                        }),
          "uppercut" === i && (c.name = "升龙迎击"),
          "specialBack" === i &&
            (Object.assign(c, {
              name: "回身反击",
              activeStart: 0.14,
              activeEnd: 0.54,
              duration: 0.87,
              reach: 190,
              radius: 68,
              damage: 5.1,
              maxHits: 2,
              hitInterval: 0.22,
              hitstun: 0.28,
              moveSpeed: -160,
              moveStart: 0.01,
              moveEnd: 0.23,
              knockback: 92,
            }),
            (e.invuln = Math.max(e.invuln, 0.1))));
      } else if ("super" === t) {
        const t = e.profile.superType;
        (Object.assign(c, {
          name: e.profile.superName,
          kind: t,
          duration: 1.22,
          activeStart: 0.27,
          activeEnd: 0.73,
          reach: 255,
          radius: 83,
          damage: 29,
          chip: 2.4,
          hitstun: 0.58,
          blockstun: 0.28,
          knockback: 340,
          launch: -300,
          height: r,
          stance: "stand",
        }),
          "rushsuper" === t
            ? Object.assign(c, {
                activeStart: 0.19,
                activeEnd: 1.01,
                duration: 1.32,
                reach: 117,
                radius: 62,
                damage: 6.8,
                hitstun: 0.27,
                chip: 0.6,
                maxHits: 4,
                hitInterval: 0.19,
                knockback: 60,
                launch: 0,
                moveSpeed: 440,
                moveStart: 0.15,
                moveEnd: 0.98,
              })
            : "grandthrow" === t
              ? Object.assign(c, {
                  activeStart: 0.23,
                  activeEnd: 0.43,
                  duration: 1.35,
                  reach: 107,
                  damage: 33,
                  unblockable: !0,
                  launch: -690,
                  knockback: 295,
                  hitstun: 0.92,
                  moveSpeed: 220,
                  moveStart: 0.02,
                  moveEnd: 0.2,
                })
              : "volley" === t
                ? ((c.activeEnd = -1),
                  (c.projectileTimes = [0.24, 0.41, 0.58]),
                  (c.projectileKind = "super"),
                  (c.projectileSpeed = 575),
                  (c.projectileSize = 35),
                  (c.damage = 9.9),
                  (c.launch = -90),
                  (c.hitstun = 0.28),
                  (c.knockback = 112))
                : "geyser" === t
                  ? Object.assign(c, {
                      activeStart: 0.28,
                      activeEnd: 0.8,
                      duration: 1.26,
                      reach: 268,
                      radius: 150,
                      height: 138,
                      damage: 15.2,
                      maxHits: 2,
                      hitInterval: 0.28,
                      launch: -510,
                      knockback: 150,
                      hitstun: 0.52,
                    })
                  : "storm" === t || "orbit" === t
                    ? (Object.assign(c, {
                        activeStart: 0.22,
                        activeEnd: 0.97,
                        duration: 1.3,
                        reach: "orbit" === t ? 190 : 176,
                        radius: 93,
                        damage: 8.4,
                        maxHits: 3,
                        hitInterval: 0.25,
                        launch: -150,
                        knockback: 105,
                        hitstun: 0.3,
                      }),
                      "joe" === e.profile.key &&
                        ((c.activeEnd = -1),
                        (c.projectileTimes = [0.24, 0.54]),
                        (c.projectileKind = "tornado"),
                        (c.projectileSpeed = 410),
                        (c.projectileSize = 57),
                        (c.damage = 14.1),
                        (c.launch = -240)))
                    : ("eruption" !== t && "flamethrower" !== t) ||
                      Object.assign(c, {
                        activeStart: 0.32,
                        activeEnd: 0.84,
                        duration: 1.3,
                        reach: "flamethrower" === t ? 340 : 286,
                        radius: 83,
                        damage: 14.5,
                        maxHits: 2,
                        hitInterval: 0.29,
                        launch: -235,
                        knockback: 165,
                        hitstun: 0.38,
                      }));
      }
      // 新人专属后撤：只影响坤的一键／正向必杀，旧五人和通用搓招不变。
      if ("special" === t && "kun" === e.id && "specialBack" !== i && "uppercut" !== i)
        Object.assign(c, { moveSpeed: -160, moveStart: 0.01, moveEnd: 0.19 });
      if ("super" === t && o[e.profile.key]) {
        const t = o[e.profile.key];
        (Object.assign(c, {
          cinematic: !0,
          totalHits: t.hits,
          theme: t.theme,
          damage: t.damage,
          finisherDamage: t.finisher,
          chip: 0.36,
          hitstun: t.interval + 0.115,
          blockstun: t.interval + 0.06,
          knockback: 30,
          launch: 0,
          hitInterval: t.interval,
        }),
          "volley" === c.kind
            ? ((c.projectileTimes = Array.from(
                { length: t.hits },
                (e, i) => 0.17 + i * t.interval,
              )),
              (c.projectileSpeed = 625),
              (c.projectileSize = 29),
              (c.duration = c.projectileTimes[t.hits - 1] + 0.46),
              (c.maxHits = t.hits))
            : Object.assign(c, {
                activeStart: 0.15,
                activeEnd: 0.99,
                duration: 1.34,
                maxHits: t.hits,
                moveSpeed: 445,
                moveStart: 0.09,
                moveEnd: 0.96,
              }));
      }
      // 猫神十段近身超杀须覆盖逐帧计时取整，确保第十段终结有命中窗口。
      if ("super" === t && "maoshen" === e.id) {
        c.activeEnd = c.activeStart + (c.maxHits - 1) * (c.hitInterval + 1 / 30) + 0.1;
        c.moveEnd = c.activeEnd - 0.04;
        c.duration = c.activeEnd + 0.28;
      }
      if ("super" === t && e.character.skills) c.spriteAction="signature";
      if (1 === e.index && ("special" === t || "super" === t)) {
        const e = this.cpuPreset.telegraph * ("super" === t ? 1.8 : 1);
        ((c.activeStart += e),
          c.activeEnd >= 0 && (c.activeEnd += e),
          (c.duration += e),
          (c.projectileTimes = c.projectileTimes.map((t) => t + e)),
          (c.moveStart += e),
          (c.moveEnd += e),
          null != c.jumpAt && (c.jumpAt += e));
      }
      return c;
    }
    _separateBodies() {
      const [e, t] = this.fighters;
      if (Math.abs(e.y - t.y) > 0.63 * Math.min(e.height, t.height)) return;
      if (
        ("dodge" === e.state && e.invuln > 0) ||
        ("dodge" === t.state && t.invuln > 0)
      )
        return;
      const s = t.x - e.x,
        a = 0.5 * (e.width + t.width);
      if (Math.abs(s) >= a) return;
      const n = s >= 0 ? 1 : -1,
        r = (a - Math.abs(s)) / 2;
      ((e.x = i(e.x - n * r, 45, 915)),
        (t.x = i(t.x + n * r, 45, 915)),
        Math.abs(t.x - e.x) < a - 0.1 &&
          (e.x <= 45 || e.x >= 915
            ? (t.x = i(e.x + n * a, 45, 915))
            : (e.x = i(t.x - n * a, 45, 915))));
    }
    _processAttack(e) {
      const t = e.attack;
      if (!t || e.hp <= 0) return;
      for (
        ;
        t.spawned < t.projectileTimes.length &&
        t.t >= t.projectileTimes[t.spawned];
      )
        (this._spawnProjectile(e, t), (t.spawned += 1));
      if (
        t.activeEnd < 0 ||
        t.t < t.activeStart ||
        t._lastT > t.activeEnd ||
        t.hits >= t.maxHits ||
        t.t - t.lastHit < t.hitInterval
      )
        return;
      const s = this.fighters[1 - e.index];
      if (s.invuln > 0 || s.hp <= 0) return;
      const a = (s.x - e.x) * e.facing,
        n = 0.45 * s.width;
      if (t.cinematic && "rushsuper" === t.kind && !t.connected && a < 0)
        return;
      if ("spin" === t.kind || "storm" === t.kind || "orbit" === t.kind) {
        if (Math.abs(a) > t.reach + n) return;
      } else if (a < -n || a > t.reach + n) return;
      if (t.unblockable && (!s.onGround || !e.onGround)) return;
      const r = s.y - (s.crouching ? s.crouchHeight : s.height),
        o = s.y - 7,
        c = e.y - t.height;
      if (c + t.radius < r || c - t.radius > o) return;
      const h = t.maxHits > 1 && t.hits === t.maxHits - 1,
        u = Object.assign({}, t, {
          damage:
            h && t.cinematic
              ? t.finisherDamage
              : t.damage * (h && "rushsuper" === t.kind ? 1.3 : 1),
          knockback: h
            ? Math.max(t.knockback, "super" === t.key ? 285 : 180)
            : t.knockback,
          launch: h && "rushsuper" === t.kind ? -370 : t.launch,
          finisher: h,
          sequenceIndex: t.hits + 1,
          x: s.x - 14 * e.facing,
          y: i(c, r + 8, o - 5),
        });
      this._applyHit(e, s, u) &&
        ((t.hits += 1),
        (t.lastHit = t.t),
        (t.connected = !0),
        (t.targetHits[s.index] = (t.targetHits[s.index] || 0) + 1),
        "rushsuper" === t.kind &&
          1 === t.hits &&
          ((t.activeEnd = Math.max(
            t.activeEnd,
            t.t + t.hitInterval * (t.maxHits - 1) + 0.1,
          )),
          (t.moveEnd = Math.max(t.moveEnd, t.activeEnd - 0.04)),
          (t.duration = Math.max(t.duration, t.activeEnd + 0.28))),
        t.moveSpeed && (e.vx *= 0.38));
    }
    _finishAttack(e) {
      const t = e.attack;
      !t ||
        t.t < t.duration ||
        ((e.attack = null),
        (e.recovery =
          "punch" === t.key ? 0.04 : "kick" === t.key ? 0.065 : 0.105),
        this._setState(e, e.onGround ? "idle" : "jump"),
        e.onGround && (e.vx *= 0.12));
    }
    _spawnProjectile(e, i) {
      const s = i.projectileKind || "projectile",
        a = "ground" === s,
        n = "super" === i.key,
        r = !!i.cinematic && i.spawned === i.projectileTimes.length - 1,
        o = {
          id: ++this._projectileId,
          owner: e.index,
          x: e.x + e.facing * (0.5 * e.width + 35),
          y: a
            ? 417
            : "tornado" === s
              ? t - (n ? 103 : 77)
              : e.y - 0.57 * e.height,
          vx:
            e.facing * (i.projectileSpeed || 485) * (1 === e.index ? 0.92 : 1),
          vy: 0,
          facing: e.facing,
          color: e.character.color || "#ffd464",
          kind: s,
          sourceKind: e.character.kind,
          size: r ? 53 : i.projectileSize || 24,
          life: 2.5,
          maxLife: 2.5,
          t: 0,
          super: n,
          damage: r ? i.finisherDamage : i.damage,
          chip: i.chip,
          hitstun: r ? 0.64 : i.hitstun,
          blockstun: i.blockstun,
          knockback: r ? 365 : i.knockback,
          launch: r ? -410 : i.launch,
          name: i.name,
          level: a ? "low" : "mid",
          sourceAttack: i,
          characterId: e.id,
          sequence: i.spawned,
          cinematic: !!i.cinematic,
          finisher: r,
          sequenceId: i.sequenceId,
          sequenceIndex: i.spawned + 1,
          totalHits: i.totalHits,
          radiusY:
            "tornado" === s ? (n ? 82 : 55) : r ? 53 : i.projectileSize || 24,
        };
      if (i.skill) {
        Object.assign(o,{skill:i.skill,prop:i.prop,spriteWidth:i.spriteWidth,words:i.words,gravity:i.gravity||0,vy:i.projectileVy||0});
        if(i.projectileHeight!=null)o.y=e.y-i.projectileHeight;
        o.radiusY=Math.max(o.radiusY,i.projectileSize||25);
      } else if (n && e.character.skills) Object.assign(o,{prop:"prop0",spriteWidth:r?90:54});
      (this.projectiles.push(o),
        this._effect("muzzle", o.x, o.y, o.color, 0.23, {
          size: 1.3 * o.size,
          who: e.index,
        }));
    }
    _updateProjectiles(e) {
      for (const t of this.projectiles) {
        if(t.gravity)t.vy+=t.gravity*e;
        if (
          ((t.t += e),
          (t.life -= e),
          (t.x += t.vx * e),
          (t.y += (t.vy || 0) * e),
          t.life <= 0 || t.x < -80 || t.x > 1040)
        ) {
          t.life = 0;
          continue;
        }
        const s = this.fighters[t.owner],
          a = this.fighters[1 - t.owner];
        if (a.hp <= 0 || a.invuln > 0) continue;
        const n = a.y - (a.crouching ? a.crouchHeight : a.height),
          r = a.y - 6;
        if (
          Math.abs(t.x - a.x) < t.size + 0.45 * a.width &&
          t.y + t.radiusY > n &&
          t.y - t.radiusY < r
        ) {
          const e = {
            key: t.super ? "super" : "special",
            kind: t.kind,
            name: t.name,
            damage: t.damage,
            chip: t.chip,
            hitstun: t.hitstun,
            blockstun: t.blockstun,
            knockback: t.knockback,
            launch: t.launch,
            level: t.level,
            unblockable: !1,
            cinematic: t.cinematic,
            finisher: t.finisher,
            sequenceId: t.sequenceId,
            sequenceIndex: t.sequenceIndex,
            totalHits: t.totalHits,
            x: a.x - 14 * t.facing,
            y: i(t.y, n + 12, r - 10),
            facing: t.facing,
          };
          this._applyHit(s, a, e) &&
            ((t.life = 0), t.sourceAttack && (t.sourceAttack.connected = !0));
        }
      }
      for (let e = 0; e < this.projectiles.length; e++) {
        const t = this.projectiles[e];
        if (!(t.life <= 0))
          for (let i = e + 1; i < this.projectiles.length; i++) {
            const e = this.projectiles[i];
            if (
              !(e.life <= 0 || t.owner === e.owner) &&
              Math.abs(t.x - e.x) < 0.8 * (t.size + e.size) &&
              Math.abs(t.y - e.y) < t.radiusY + e.radiusY
            ) {
              !t.super || e.super || t.pierced
                ? !e.super || t.super || e.pierced
                  ? ((t.life = 0), (e.life = 0))
                  : ((t.life = 0), (e.pierced = !0))
                : ((e.life = 0), (t.pierced = !0));
              const i = (t.x + e.x) / 2,
                s = (t.y + e.y) / 2;
              if (
                (this._effect("clash", i, s, "#fff0bb", 0.3, { size: 50 }),
                this._emit({
                  type: "clash",
                  who: -1,
                  x: i,
                  y: s,
                  color: "#fff0bb",
                }),
                (this.shake = Math.max(this.shake, 2.2)),
                t.life <= 0)
              )
                break;
            }
          }
      }
      this.projectiles = this.projectiles.filter((e) => e.life > 0);
    }
    _canBlock(e, t) {
      return !(
        t.unblockable ||
        !e.onGround ||
        !e.guardIntent ||
        e.attack ||
        "dodge" === e.state ||
        "charge" === e.state ||
        ("hurt" === e.state && e.stun > 0) ||
        ("low" === t.level && !e.crouching && !e.explicitGuard) ||
        ("overhead" === t.level && e.crouching && !e.explicitGuard)
      );
    }
    _applyHit(e, s, a) {
      if (s.invuln > 0 || s.hp <= 0) return !1;
      const n = a.facing || e.facing,
        r = e.character.color || "#ffc75b",
        o = "super" === a.key,
        c = "special" === a.key || o;
      if (this._canBlock(s, a)) {
        const t = Math.min(
          Math.max(0, s.hp - 1),
          (a.chip || 0) * e.damageMultiplier,
        );
        return (
          (s.hp = Math.max(1, s.hp - t)),
          (s.attack = null),
          (s.stun = a.blockstun || 0.16),
          (s.vx = n * (a.knockback || 150) * 0.42),
          (s.power = Math.min(100, s.power + (c ? 6 : 4))),
          (e.power = Math.min(100, e.power + (o ? 0 : 2.6))),
          (e.combo = 0),
          (e.comboTimer = 0),
          this._setState(s, "block"),
          (s.stateTime = 0),
          (s.guarding = !0),
          (this.hitstop = Math.max(this.hitstop, c ? 0.05 : 0.038)),
          (this.shake = Math.max(this.shake, 2)),
          this._effect("block", a.x, a.y, "#7cdfff", 0.23, {
            size: o ? 49 : 31,
          }),
          this._emit({
            type: "block",
            who: s.index,
            owner: e.index,
            x: a.x,
            y: a.y,
            color: "#7cdfff",
            damage: t,
            kind: a.kind,
            moveName: a.name,
            super: o,
          }),
          this._superImpact(e, s, a, t, !0),
          !0
        );
      }
      const h = e.comboTimer > 0 && s._timeSinceHit < 0.78 ? e.combo + 1 : 1,
        u = h <= 2 ? 1 : i(1 - 0.065 * (h - 2), 0.73, 1),
        p = "charge" === s.state ? 1.06 : 1,
        d = a.cinematic && !a.finisher ? Math.max(0, s.hp - 1) : s.hp,
        l = Math.min(d, a.damage * e.damageMultiplier * u * p);
      ((s.hp = Math.max(0, s.hp - l)),
        (s.damageTaken += l),
        (e.damageDealt += l),
        (e.hitsLanded += 1),
        (e.combo = h),
        (e.comboTimer = 0.88),
        (e.maxCombo = Math.max(e.maxCombo, e.combo)),
        (s.combo = 0),
        (s.comboTimer = 0),
        (s._timeSinceHit = 0),
        (s.attack = null),
        (s.guarding = !1),
        (s.crouching = !1),
        (s.stun = a.hitstun || 0.27),
        (s.invuln = 0.032),
        (s.vx = n * (a.knockback || 180)),
        (s.inputBuffer = null));
      let m = a.launch || 0;
      return (
        !a.cinematic || a.finisher || s.onGround
          ? !s.onGround && s._juggles < 4 && (m = Math.min(m, -125))
          : ((s.vy = Math.max(s.vy, 15)), (m = 0)),
        m &&
          s._juggles < 4 &&
          ((s.vy = Math.min(s.vy, m)),
          (s.y = Math.min(440, s.y)),
          (s.onGround = !1),
          (s._juggles += 1)),
        this._setState(s, "hurt"),
        (s.stateTime = 0),
        o ||
          (e.power = Math.min(
            100,
            e.power + (c ? 10 : "kick" === a.key ? 8.5 : 6.2),
          )),
        (s.power = Math.min(100, s.power + 1.5 * l + 2)),
        (this.hitstop = Math.max(
          this.hitstop,
          a.cinematic && !a.finisher
            ? 0.043
            : o
              ? 0.086
              : c
                ? 0.073
                : "kick" === a.key
                  ? 0.07
                  : 0.047,
        )),
        (this.shake = Math.max(
          this.shake,
          a.cinematic && !a.finisher
            ? 5.8
            : o
              ? 8.5
              : c
                ? 5.6
                : "kick" === a.key
                  ? 4.7
                  : 2.6,
        )),
        o && (this.flash = Math.max(this.flash, 0.18)),
        this._effect("hit", a.x, a.y, r, o ? 0.38 : 0.27, {
          size: o ? 66 : c ? 46 : 31,
          facing: n,
          combo: h,
        }),
        a.unblockable && this._effect("throw", s.x, t, r, 0.5, { size: 85 }),
        this._emit({
          type: "hit",
          who: s.index,
          owner: e.index,
          x: a.x,
          y: a.y,
          color: r,
          damage: l,
          combo: h,
          kind: a.kind,
          moveName: a.name,
          super: o,
          throw: !!a.unblockable,
          facing: n,
          hp: s.hp,
          finisher: !!a.finisher,
          sequenceId: a.sequenceId,
          sequenceIndex: a.sequenceIndex,
          totalHits: a.totalHits,
        }),
        this._superImpact(e, s, a, l, !1),
        !0
      );
    }
    _endRound(e, t) {
      if ("fight" !== this.phase) return;
      ((this.roundWinner = e),
        (this.phase = "ko"),
        (this.phaseTime = 0),
        e >= 0 && (this.roundWins[e] += 1),
        (this.projectiles = []),
        (this.hitstop = 0),
        this.superScene &&
          (this.lastSuper = Object.assign({}, this.superScene, {
            expiresAt: this.elapsed + 0.45,
          })),
        (this.superScene = null));
      for (const i of this.fighters)
        ((i.attack = null),
          (i.inputBuffer = null),
          (i.guarding = !1),
          (i.stun = 0),
          (i.invuln = 0),
          (i.crouching = !1),
          (i.comboTimer = 0),
          i.index === e
            ? (this._setState(i, "win"), (i.stateTime = 0), (i.vx = 0))
            : e >= 0
              ? (this._setState(i, "ko"),
                (i.stateTime = 0),
                "ko" === t &&
                  i.onGround &&
                  ((i.y = 440),
                  (i.vy = -185),
                  (i.onGround = !1),
                  (i.vx = 120 * -i.facing)))
              : (this._setState(i, "idle"), (i.vx = 0)));
      ((this.shake = "ko" === t ? 11 : 2),
        (this.flash = "ko" === t ? 0.6 : 0.1));
      const i = e >= 0 ? this.fighters[1 - e] : this.fighters[0];
      this._emit({
        type: "ko",
        who: e >= 0 ? 1 - e : -1,
        winner: e,
        loser: e >= 0 ? 1 - e : -1,
        reason: t,
        x: i.x,
        y: i.y - 60,
        round: this.round,
        wins: this.roundWins.slice(),
      });
    }
    _decideCPU(e) {
      const t = this._ai,
        i = this.cpuPreset,
        s = this.fighters[1],
        a = this.fighters[0];
      for (
        t.observations.push({
          at: this.elapsed,
          x: a.x,
          y: a.y,
          attacking: !!(a.attack && a.attack.t > 0.045),
          airborne: !a.onGround,
          charging: "charge" === a.state,
          projectile: this.projectiles.some(
            (e) => 0 === e.owner && Math.abs(e.x - s.x) < 245,
          ),
        });
        t.observations.length > 90;
      )
        t.observations.shift();
      const r = this.elapsed - i.lag;
      let o = t.observations[0];
      for (const e of t.observations) {
        if (e.at > r) break;
        o = e;
      }
      if (
        ((t.timer -= e),
        (t.actionTime += e),
        (t.offenseCooldown = Math.max(0, t.offenseCooldown - e)),
        (t.specialCooldown = Math.max(0, t.specialCooldown - e)),
        t.timer > 0)
      ) {
        const e = Object.assign({}, t.current);
        if (t.actionTime > 0.075)
          for (const t of [
            "special",
            "specialBack",
            "uppercut",
            "super",
            "jump",
            "dodge",
          ])
            e[t] = !1;
        return (t.actionTime > 0.21 && ((e.punch = !1), (e.kick = !1)), e);
      }
      const c = (e) => e[0] + this._rand() * (e[1] - e[0]);
      ((t.timer = c(i.reaction)), (t.actionTime = 0));
      const h = Math.abs(o.x - s.x),
        u = o.x >= s.x ? "right" : "left",
        p = "right" === u ? "left" : "right",
        d = {},
        l = t.offenseCooldown <= 0,
        m = l && t.specialCooldown <= 0,
        f = ["grapple", "electric", "spin", "flame", "uppercut"].includes(
          s.profile.specialType,
        ),
        g = (o.attacking && h < 210) || o.projectile,
        k = s.attack && s.attack.connected,
        v = k && ["punch", "kick"].includes(s.attack.key);
      if (k && s.power >= 99.9 && this._rand() < 0.65 * i.combo) d.super = !0;
      else if (v && t.specialCooldown <= 0 && this._rand() < i.combo)
        d[h < 135 && this._rand() < 0.32 ? "uppercut" : "special"] = !0;
      else if (g && this._rand() < i.guard)
        o.projectile && h > 190 && this._rand() < 1.8 * i.jump
          ? ((d.jump = !0), (d[u] = !0))
          : ((d.guard = !0), (d.down = this._rand() < 0.28));
      else if (s.power >= 99.9 && l && h < 370 && this._rand() < i.super)
        d.super = !0;
      else if (h > 390) {
        const e = this._rand();
        e < 0.56 + 0.18 * i.aggression
          ? (d[u] = !0)
          : e < 0.85 && m && !f
            ? (d.special = !0)
            : s.power < 100 && e < 0.96
              ? (d.charge = !0)
              : (d.guard = !0);
      } else if (h > 205) {
        const e = this._rand();
        m && !f && e < 0.09 + 0.16 * i.aggression
          ? (d.special = !0)
          : e < 0.64 + 0.15 * i.aggression
            ? (d[u] = !0)
            : e < 0.93 && this._rand() < 2 * i.jump
              ? ((d.jump = !0), (d[u] = !0))
              : (d.guard = !0);
      } else if (h > 118) {
        const e = this._rand();
        o.airborne && m && h < 165 && e < 0.3 * i.aggression
          ? (d.uppercut = !0)
          : l && e < 0.55 * i.aggression
            ? (d.kick = !0)
            : m && e < 0.72 * i.aggression && (!f || h < 180)
              ? (d.special = !0)
              : e < 0.63
                ? (d[u] = !0)
                : e < 0.85
                  ? (d.guard = !0)
                  : this._rand() < i.jump
                    ? ((d.jump = !0), (d[u] = !0))
                    : (d[p] = !0);
      } else {
        const e = this._rand();
        l && e < 0.44 * i.aggression
          ? (d.punch = !0)
          : l && e < 0.68 * i.aggression
            ? ((d.kick = !0), (d.down = this._rand() < 0.27))
            : m && e < 0.87 * i.aggression
              ? (d[this._rand() < 0.24 ? "specialBack" : "special"] = !0)
              : e < 0.75
                ? ((d.guard = !0), (d.down = this._rand() < 0.32))
                : e < 0.95
                  ? (d[p] = !0)
                  : this._rand() < 2 * i.jump && ((d.jump = !0), (d[p] = !0));
      }
      return (
        (d.punch || d.kick || n.some((e) => d[e])) &&
          (t.offenseCooldown = c(i.offense)),
        n.some((e) => d[e]) && (t.specialCooldown = c(i.special)),
        d.super &&
          ((t.offenseCooldown = 1.1), (t.specialCooldown = c(i.special))),
        (t.current = d),
        Object.assign({}, d)
      );
    }
  }
  ((d.DIFFICULTIES = r),
    (d.SUPER_SEQUENCES = o),
    (d.WIDTH = window.KofSettings.width),
    (d.HEIGHT = window.KofSettings.height),
    (d.FLOOR = t),
    (e.KofEngine = d));
})("undefined" != typeof window ? window : globalThis);

// 方向历史与搓招识别，招式匹配顺序沿用原版。
!(function (t) {
  "use strict";
  const i = Object.freeze({
      1: "↙",
      2: "↓",
      3: "↘",
      4: "←",
      5: "·",
      6: "→",
      7: "↖",
      8: "↑",
      9: "↗",
    }),
    n = Object.freeze({ 1: 3, 2: 2, 3: 1, 4: 6, 5: 5, 6: 4, 7: 9, 8: 8, 9: 7 }),
    s = Object.freeze(window.KofSettings.motionDefaults),
    o = Object.freeze([
      {
        action: "super",
        motion: "236236",
        expression: /2363?236$/,
        super: !0,
        name: "双下前超杀",
      },
      {
        action: "uppercut",
        motion: "623",
        expression: /63?236?$/,
        name: "升龙技",
      },
      {
        action: "specialBack",
        motion: "214",
        expression: /214$/,
        name: "下后必杀",
      },
      {
        action: "special",
        motion: "236",
        expression: /236$/,
        name: "下前必杀",
      },
    ]);
  let e = 0;
  function r(t, i, n, s) {
    return Number.isFinite(t) ? Math.max(n, Math.min(s, t)) : i;
  }
  function h(t, i) {
    return Number.isFinite(t) && 0 !== t ? (t < 0 ? -1 : 1) : i || 1;
  }
  class a {
    constructor(t = {}) {
      ((this.options = Object.freeze({
        motionWindowMs: r(t.motionWindowMs, s.motionWindowMs, 150, 1500),
        superWindowMs: r(t.superWindowMs, s.superWindowMs, 300, 2200),
        buttonWindowMs: r(t.buttonWindowMs, s.buttonWindowMs, 50, 400),
        neutralGraceMs: r(t.neutralGraceMs, s.neutralGraceMs, 0, 200),
        maxHistory: Math.floor(r(t.maxHistory, s.maxHistory, 12, 80)),
      })),
        this.reset());
    }
    reset(t) {
      return (
        (this._history = []),
        (this._lastDirection = null),
        (this._facing = Number.isFinite(t) && 0 !== t ? h(t) : null),
        (this._lastTime = null),
        this
      );
    }
    _time(t) {
      const i = Number.isFinite(t)
        ? t
        : "undefined" != typeof performance &&
            "function" == typeof performance.now
          ? performance.now()
          : Date.now();
      return (
        null !== this._lastTime &&
          i < this._lastTime &&
          this.reset(this._facing),
        (this._lastTime = i),
        i
      );
    }
    _prune(t) {
      const i = Math.max(
        this.options.motionWindowMs,
        this.options.superWindowMs,
      );
      ((this._history = this._history.filter((n) => t - n.at <= i)),
        this._history.length > this.options.maxHistory &&
          this._history.splice(
            0,
            this._history.length - this.options.maxHistory,
          ));
    }
    update(t = {}, i, n) {
      const s = Number(!!t.right) - Number(!!t.left),
        o = Number(!(!t.up && !t.jump)) - Number(!!t.down);
      return this.push(5 + s + 3 * o, i, n);
    }
    push(t, i, s) {
      const o = this._time(s),
        e = h(i, this._facing);
      if (
        (null !== this._facing &&
          this._facing !== e &&
          (this.reset(e), (this._lastTime = o)),
        (this._facing = e),
        this._prune(o),
        !Number.isInteger(t) || t < 1 || t > 9)
      )
        return this;
      const r = -1 === e ? n[t] : t;
      return (
        r !== this._lastDirection &&
          (this._history.push({ direction: r, world: t, at: o }),
          (this._lastDirection = r),
          this._history.length > this.options.maxHistory &&
            this._history.shift()),
        this
      );
    }
    _segment(t) {
      let i = [];
      for (let n = 0; n < this._history.length; n++) {
        const s = this._history[n];
        5 === s.direction
          ? (n + 1 < this._history.length ? this._history[n + 1].at : t) -
              s.at >
              this.options.neutralGraceMs && (i = [])
          : i.length && i[i.length - 1].direction === s.direction
            ? (i[i.length - 1] = s)
            : i.push(s);
      }
      return i;
    }
    recognize(t, s) {
      const r = this._time(s);
      if ((this._prune(r), "punch" !== t && "kick" !== t)) return null;
      const h = this._segment(r);
      if (!h.length) return null;
      const a = h[h.length - 1];
      if (r - a.at > this.options.buttonWindowMs) return null;
      const u = h.map((t) => t.direction).join("");
      for (const s of o) {
        const o = s.expression.exec(u);
        if (!o) continue;
        const c = h[o.index],
          m = s.super
            ? this.options.superWindowMs
            : this.options.motionWindowMs;
        if (r - c.at > m) continue;
        const l = [...s.motion].map((t) => {
            const i = Number(t);
            return -1 === this._facing ? n[i] : i;
          }),
          p = {
            id: ++e,
            action: s.action,
            motion: s.motion,
            label:
              l.map((t) => i[t]).join("") + " + " + ("punch" === t ? "P" : "K"),
            name: s.name,
            button: t,
            facing: this._facing,
            startAt: c.at,
            endAt: a.at,
            ageMs: r - a.at,
            durationMs: r - c.at,
            sampledMotion: o[0],
          };
        return ((this._history = []), p);
      }
      return null;
    }
    getHistory(t, n = 12) {
      const s = this._time(t);
      this._prune(s);
      const o = Math.max(
        0,
        Math.min(
          this.options.maxHistory,
          Number.isFinite(n) ? Math.floor(n) : 12,
        ),
      );
      return (o ? this._history.slice(-o) : []).map((t) => ({
        direction: t.direction,
        world: t.world,
        arrow: i[t.world],
        relativeArrow: i[t.direction],
        at: t.at,
        ageMs: Math.max(0, s - t.at),
      }));
    }
  }
  ((a.ARROWS = i),
    (a.DEFAULTS = s),
    (t.KofMotionInput = a),
    "undefined" != typeof module && module.exports && (module.exports = a));
})("undefined" != typeof window ? window : globalThis);

