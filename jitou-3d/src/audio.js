// 用户明确指定的三首战斗音乐：每场随机或在设置中指定；资源唯一登记。
window.KofAudioLibrary = {
  "music": {
    "M-T1": {
      "src": window.KofAssets.audio_M_T1,
      "title": "老街机开场 · Title Screen",
      "scene": "title",
      "loop": true,
      "gain": 0.8
    },
    "M-S1": {
      "src": window.KofAssets.audio_M_S1,
      "title": "选人菜单 · Ending",
      "scene": "select",
      "loop": true,
      "gain": 0.8
    },
    "M-W2": {
      "src": window.KofAssets.audio_M_W2,
      "title": "胜利长收尾 · Stage Clear Long",
      "scene": "win",
      "loop": false,
      "gain": 0.8
    },
    "M-L2": {
      "src": window.KofAssets.audio_M_L2,
      "title": "失败极短提示 · Miss",
      "scene": "lose",
      "loop": false,
      "gain": 0.8
    },
    "M-YT1": {
      "src": window.KofAssets.audio_M_YT1,
      "title": "Mystery Girl Inside Her Cave - 低俗喜劇 開場音樂",
      "scene": "fight",
      "loop": true,
      "gain": 0.7
    },
    "M-YT2": {
      "src": window.KofAssets.audio_M_YT2,
      "title": "LMF - 冚家拎 [大懶堂] Official Video",
      "scene": "fight",
      "loop": true,
      "gain": 0.7
    },
    "M-YT3": {
      "src": window.KofAssets.audio_M_YT3,
      "title": "唱咸歌邊個夠我勁（字幕版）",
      "scene": "fight",
      "loop": true,
      "gain": 0.7
    }
  },
  "voices": {
    "round1": {
      "src": window.KofAssets.audio_V_A_round1,
      "title": "第一回合 · Round One"
    },
    "round2": {
      "src": window.KofAssets.audio_V_A_round2,
      "title": "第二回合 · Round Two"
    },
    "round3": {
      "src": window.KofAssets.audio_V_A_round3,
      "title": "第三回合 · Round Three"
    },
    "ready": {
      "src": window.KofAssets.audio_V_A_ready,
      "title": "准备 · Ready"
    },
    "fight": {
      "src": window.KofAssets.audio_V_A_fight,
      "title": "开打 · Fight"
    },
    "win": {
      "src": window.KofAssets.audio_V_A_win,
      "title": "玩家整场获胜 · You Win"
    },
    "lose": {
      "src": window.KofAssets.audio_V_A_lose,
      "title": "玩家整场失败 · You Lose"
    },
    "ko": {
      "src": window.KofAssets.voice_legacy_ko,
      "title": "K.O. · 原游戏内置录音",
      "origin": "原始1.0游戏内置录音，沿用已发布游戏素材；不是Kenney声线"
    },
    "combo": {
      "src": window.KofAssets.voice_legacy_combo,
      "title": "Super Combo · 原游戏内置录音",
      "origin": "原始1.0游戏内置录音，沿用已发布游戏素材；不是Kenney声线"
    }
  },
  "sfx": {
    "S-01": {
      "src": window.KofAssets.audio_S_01,
      "title": "选人短提示",
      "gain": 0.65,
      "maxVoices": 2,
      "cooldown": 75
    },
    "S-03": {
      "src": window.KofAssets.audio_S_03,
      "title": "空挥划过",
      "gain": 0.38,
      "maxVoices": 2,
      "cooldown": 75
    },
    "S-04": {
      "src": window.KofAssets.audio_S_04,
      "title": "起跳上扬提示",
      "gain": 0.65,
      "maxVoices": 2,
      "cooldown": 75
    },
    "S-05": {
      "src": window.KofAssets.audio_S_05,
      "title": "闪避衣物擦动",
      "gain": 0.65,
      "maxVoices": 2,
      "cooldown": 75
    },
    "S-06": {
      "src": window.KofAssets.audio_S_06,
      "title": "轻落地脚步",
      "gain": 0.65,
      "maxVoices": 2,
      "cooldown": 75
    },
    "S-08": {
      "src": window.KofAssets.audio_S_08,
      "title": "普通拳击命中",
      "gain": 0.65,
      "maxVoices": 2,
      "cooldown": 75
    },
    "S-10": {
      "src": window.KofAssets.audio_S_10,
      "title": "防守金属短响",
      "gain": 0.65,
      "maxVoices": 2,
      "cooldown": 75
    },
    "S-11": {
      "src": window.KofAssets.audio_S_11,
      "title": "互撞金属短响",
      "gain": 0.65,
      "maxVoices": 2,
      "cooldown": 75
    },
    "S-12": {
      "src": window.KofAssets.audio_S_12,
      "title": "蓄气力场",
      "gain": 0.5,
      "maxVoices": 1,
      "cooldown": 650
    },
    "S-13": {
      "src": window.KofAssets.audio_S_13,
      "title": "通用必杀短发射",
      "gain": 0.65,
      "maxVoices": 2,
      "cooldown": 75
    },
    "S-14": {
      "src": window.KofAssets.audio_S_14,
      "title": "大招开场力场",
      "gain": 0.6,
      "maxVoices": 1,
      "cooldown": 180
    },
    "S-15": {
      "src": window.KofAssets.audio_S_15,
      "title": "大招释放长发射",
      "gain": 0.6,
      "maxVoices": 1,
      "cooldown": 180
    },
    "S-16": {
      "src": window.KofAssets.audio_S_16,
      "title": "大招终结爆裂",
      "gain": 0.6,
      "maxVoices": 1,
      "cooldown": 180
    },
    "S-17": {
      "src": window.KofAssets.audio_S_17,
      "title": "回合短锣提示",
      "gain": 0.65,
      "maxVoices": 2,
      "cooldown": 75
    },
    "S-18": {
      "src": window.KofAssets.audio_S_18,
      "title": "开战短冲击",
      "gain": 0.65,
      "maxVoices": 2,
      "cooldown": 75
    },
    "S-19": {
      "src": window.KofAssets.audio_S_19,
      "title": "KO低频收尾",
      "gain": 0.65,
      "maxVoices": 2,
      "cooldown": 75
    },
    "S-22": {
      "src": window.KofAssets.audio_S_22,
      "title": "猫神喵声",
      "gain": 0.65,
      "maxVoices": 2,
      "cooldown": 75
    },
    "S-23": {
      "src": window.KofAssets.audio_S_23,
      "title": "驴仔叫声（人声模仿）",
      "gain": 0.5,
      "maxVoices": 1,
      "cooldown": 650
    },
    "S-24": {
      "src": window.KofAssets.audio_S_24,
      "title": "篮球真实弹跳（官方试听MP3）",
      "gain": 0.65,
      "maxVoices": 2,
      "cooldown": 75
    }
  },
  "events": {
    "select": "S-01",
    "swing": "S-03",
    "jump": "S-04",
    "dodge": "S-05",
    "land": "S-06",
    "hit": "S-08",
    "superhit": "S-08",
    "block": "S-10",
    "clash": "S-11",
    "charge": "S-12",
    "special": "S-13",
    "super": "S-14",
    "superrelease": "S-15",
    "superfinisher": "S-16",
    "round": "S-17",
    "fight": "S-18",
    "ko": "S-19"
  },
  "themes": {
    "kun": "S-24",
    "baolong": "S-23",
    "maoshen": "S-22"
  }
};

// 现成录音的三路混音。来源映射由 voices.js 提供，03登记后可内嵌同一套资源。
(() => {
  'use strict';
  const clamp = value => Math.min(1, Math.max(0, Number(value) || 0));
  window.ArcadeSound = class {
    constructor() {
      this.ctx = null;
      this._enabled = true;
      this._musicVolume = .52; this._effectsVolume = .76; this._voiceVolume = .92;
      this._suspended = false; this._disposed = false;
      this.library = window.KofAudioLibrary || {music:{},voices:{},sfx:{},events:{},themes:{}};
      this._buffers = new Map(); this._loads = new Map(); this._errors = new Map();
      this._sources = new Set(); this._lastSfx = new Map();
      this._scene = null; this._music = null; this._musicSerial = 0; this._musicCompleted = false;
      this._fightTrack = null; this._fightMode = 'random'; this._fighters = [];
      this._voiceQueue = []; this._voiceSerial = 0; this._voiceActive = null;
      this._resultSpoken=null; this._readySpoken = false; this._fightSpoken = false; this._round = 0;
      this._voiceHistory = []; this._lastVoiceEngine = 'none'; this._voiceMissing = new Set(); this._duckUntil = 0;
      try { this.setFightMusic(localStorage.getItem('chicken-fight-music') || 'random', false); } catch {}
    }
    get enabled() { return this._enabled; }
    set enabled(value) {
      this._enabled = !!value;
      if (!this._enabled) { this._clearTransient(); this._stopMusic(true); }
      this._sync(); if (this._enabled) this._ensureMusic();
    }
    get musicVolume() { return this._musicVolume; }
    set musicVolume(value) { this._musicVolume = clamp(value); this._sync(); }
    get effectsVolume() { return this._effectsVolume; }
    set effectsVolume(value) { this._effectsVolume = clamp(value); this._sync(); }
    get voiceVolume() { return this._voiceVolume; }
    set voiceVolume(value) { this._voiceVolume = clamp(value); if (!this._voiceVolume) this._cancelVoice(); this._sync(); }
    get voiceStatus() { return '录音报幕 · 7句Kenney＋2句原游戏录音'; }
    setVolumes(values={}) { for (const kind of ['music','effects','voice']) if (values[kind]!=null) this[kind+'Volume']=values[kind]; }
    init() {
      if (this._disposed) return;
      if (!this.ctx) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return this._report('context',new Error('浏览器不支持声音播放'));
        try {
          this.ctx = new AudioContext({latencyHint:'interactive'});
          this.master=this.ctx.createGain(); this.limiter=this.ctx.createDynamicsCompressor();
          this.limiter.threshold.value=-12; this.limiter.knee.value=16; this.limiter.ratio.value=4;
          this.limiter.attack.value=.003; this.limiter.release.value=.14;
          this.musicBus=this.ctx.createGain(); this.effectsBus=this.ctx.createGain();
          this.voiceBus=this.ctx.createGain(); this.musicDuck=this.ctx.createGain();
          this.musicBus.connect(this.musicDuck); this.musicDuck.connect(this.limiter);
          this.effectsBus.connect(this.limiter); this.voiceBus.connect(this.limiter);
          this.limiter.connect(this.master); this.master.connect(this.ctx.destination);
        } catch(error) { this.ctx=null; return this._report('context',error); }
      }
      this._suspended=false; this._sync();
      this.ctx.resume().then(()=>{if(!this._suspended&&!this._disposed){this._ensureMusic();this._pumpVoice();}}).catch(error=>this._report('context',error));
      // 报幕较短，预载七句；长音乐只解码当前选中的一首。
      for (const [key,entry] of Object.entries(this.library.voices)) this._load('voice:'+key,entry).catch(()=>{});
      for (const [key,entry] of Object.entries(this.library.sfx)) this._load('sfx:'+key,entry).catch(()=>{});
      return this.ctx;
    }
    retryAudio() { this._errors.clear(); this._ensureMusic(); }
    _usable() { return !!this.ctx && this.ctx.state==='running' && this._enabled && !this._suspended && !this._disposed; }
    _sync() {
      if(!this.ctx)return;
      for(const [node,value] of [[this.master,this._enabled ? .82 : 0],[this.musicBus,this._musicVolume],[this.effectsBus,this._effectsVolume],[this.voiceBus,this._voiceVolume]]) {
        node.gain.cancelScheduledValues(this.ctx.currentTime); node.gain.setTargetAtTime(value,this.ctx.currentTime,.018);
      }
    }
    _report(key,error) {
      const message=error?.message||String(error);
      if(this._errors.get(key)===message)return;
      this._errors.set(key,message);
      window.dispatchEvent(new CustomEvent('kof-audio-error',{detail:{key,message}}));
    }
    async _load(key,entry) {
      if(this._buffers.has(key))return this._buffers.get(key);
      if(this._loads.has(key))return this._loads.get(key);
      if(!this.ctx)throw new Error('请点击启用声音');
      const context=this.ctx;
      const task=(async()=>{
        if(!entry?.src)throw new Error('声音尚未接入：'+key);
        const response=await fetch(entry.src);if(!response.ok)throw new Error('声音载入失败：'+key+'（'+response.status+'）');
        const buffer=await context.decodeAudioData(await response.arrayBuffer());
        if(this._disposed)throw new Error('声音模块已关闭');
        this._buffers.set(key,buffer);this._errors.delete(key);return buffer;
      })().catch(error=>{this._report(key,error);throw error}).finally(()=>this._loads.delete(key));
      this._loads.set(key,task);return task;
    }
    _track(source,nodes,group) {
      const item={source,nodes,group};this._sources.add(item);
      source.onended=()=>{this._sources.delete(item);try{source.disconnect();nodes.forEach(node=>node.disconnect());}catch{}};
      return item;
    }
    _stopGroup(group) {
      for(const item of [...this._sources])if(item.group===group){this._sources.delete(item);try{item.source.stop();item.source.disconnect();item.nodes.forEach(node=>node.disconnect());}catch{}}
    }
    _duck(level,duration) {
      if(!this.ctx)return;const now=this.ctx.currentTime;
      this._duckUntil=Math.max(this._duckUntil,now+duration);
      this.musicDuck.gain.cancelScheduledValues(now);this.musicDuck.gain.setTargetAtTime(level,now,.018);
      this.musicDuck.gain.setTargetAtTime(1,this._duckUntil,.12);
    }
    getMusicOptions() {
      return [{id:'random',title:'开场随机'},...Object.entries(this.library.music).filter(([,entry])=>entry.scene==='fight').map(([id,entry])=>({id,title:entry.title}))];
    }
    setFightMusic(id='random',persist=true) {
      const next=this.getMusicOptions().some(option=>option.id===id)?id:'random';
      const changed=next!==this._fightMode;this._fightMode=next;
      if(persist)try{localStorage.setItem('chicken-fight-music',next);}catch{}
      if(changed&&this._scene==='fight'){this._fightTrack=null;this._chooseFight();this._stopMusic();this._musicCompleted=false;this._ensureMusic();}
      return next;
    }
    // 临时切下一首，不改变用户的每场随机／指定曲设置，也不解除暂停或静音。
    nextFightMusic() {
      const pool=this.getMusicOptions().filter(option=>option.id!=='random');
      if(!pool.length)return null;
      const index=pool.findIndex(option=>option.id===this._fightTrack);
      this._fightTrack=pool[(index+1)%pool.length].id;
      this._stopMusic();this._musicCompleted=false;this._ensureMusic();
      return this._fightTrack;
    }
    setFighters(ids=[]) { this._fighters=ids.slice(0,2); }
    _chooseFight() {
      if(this._fightTrack)return;
      const pool=this.getMusicOptions().filter(option=>option.id!=='random');
      this._fightTrack=(this._fightMode!=='random'?pool.find(option=>option.id===this._fightMode):pool[Math.floor(Math.random()*pool.length)])?.id||null;
    }
    setScene(scene,data={}) {
      if(!['title','select','fight','result'].includes(scene)||this._disposed)return;
      if(data.fighters)this.setFighters(data.fighters);
      const outcome=scene==='result'?(data.winner===0||data.who===0||data.win===true?'win':'lose'):null;
      const changed=scene!==this._scene||(scene==='result'&&outcome!==this._outcome);
      if(changed){if(scene!=='result')this._resultSpoken=null;this._clearTransient();this._stopMusic();this._musicCompleted=false;this._scene=scene;this._outcome=outcome;if(scene==='fight'){this._fightTrack=null;this._chooseFight();}}
      if(scene==='fight'&&!this._fightTrack)this._chooseFight();
      this._ensureMusic();
    }
    _musicKey() {
      if(this._scene==='fight')return this._fightTrack;
      const wanted=this._scene==='result'?this._outcome:this._scene;
      return Object.keys(this.library.music).find(key=>this.library.music[key].scene===wanted)||null;
    }
    _stopMusic(save=false) {
      this._musicSerial++;
      if(this._music&&save){const m=this._music;const elapsed=this.ctx.currentTime-m.started+m.offset;this._savedMusic={key:m.key,offset:m.loop?elapsed%m.buffer.duration:Math.min(elapsed,m.buffer.duration)};}else if(!save)this._savedMusic=null;
      this._stopGroup('music');this._music=null;
    }
    async _ensureMusic() {
      if(!this._usable()||this._musicCompleted)return;
      const key=this._musicKey();if(!key||this._music?.key===key||this._musicLoading?.key===key||this._errors.has('music:'+key))return;
      const entry=this.library.music[key],token=this._musicSerial;
      const request={key,token};this._musicLoading=request;
      try {
        const buffer=await this._load('music:'+key,entry);
        if(!this._usable()||token!==this._musicSerial||key!==this._musicKey())return;
        const source=this.ctx.createBufferSource(),gain=this.ctx.createGain();source.buffer=buffer;source.loop=!!entry.loop;gain.gain.value=entry.gain??.8;
        source.connect(gain);gain.connect(this.musicBus);this._track(source,[gain],'music');
        const offset=this._savedMusic?.key===key?this._savedMusic.offset:0;this._savedMusic=null;
        const state={key,buffer,source,loop:source.loop,started:this.ctx.currentTime,offset};this._music=state;
        const ended=source.onended;source.onended=()=>{ended();if(this._music===state){this._music=null;this._musicCompleted=true;}};
        source.start(0,offset);
        // 切歌后释放其他长音乐的缓存，保留短语音和音效。
        for(const other of this._buffers.keys())if(other.startsWith('music:')&&other!=='music:'+key)this._buffers.delete(other);
      } catch {} finally {if(this._musicLoading===request){this._musicLoading=null;if(this._usable()&&key!==this._musicKey())this._ensureMusic();else if(this._usable()&&token!==this._musicSerial)this._ensureMusic();}}
    }
    _cancelVoice() {this._voiceSerial++;this._voiceQueue=[];this._voiceActive=null;this._stopGroup('voice');}
    _clearTransient() {
      this._cancelVoice();this._stopGroup('effects');this._lastSfx.clear();
      if(this.ctx){this.musicDuck.gain.cancelScheduledValues(this.ctx.currentTime);this.musicDuck.gain.setValueAtTime(1,this.ctx.currentTime);this._duckUntil=0;}
    }
    _say(key) {
      if(!this._usable()||!this._voiceVolume)return;
      if(!this.library.voices[key]){this._voiceMissing.add(key);return;}
      if(this._voiceActive?.key===key||this._voiceQueue.some(item=>item.key===key))return;
      this._voiceQueue.push({key,serial:this._voiceSerial,created:performance.now()});this._pumpVoice();
    }
    async _pumpVoice() {
      if(!this._usable()||this._voiceActive||!this._voiceVolume)return;
      let item;
      while((item=this._voiceQueue.shift()))if(item.serial===this._voiceSerial&&performance.now()-item.created<2600)break;
      if(!item||item.serial!==this._voiceSerial||performance.now()-item.created>=2600)return;
      this._voiceActive=item;
      try {
        const buffer=await this._load('voice:'+item.key,this.library.voices[item.key]);
        if(!this._usable()||item.serial!==this._voiceSerial||performance.now()-item.created>=2600||!this._voiceVolume)return;
        const source=this.ctx.createBufferSource();source.buffer=buffer;source.connect(this.voiceBus);this._track(source,[],'voice');
        this._duck(.25,buffer.duration+.08);const ended=source.onended;
        source.onended=()=>{ended();if(this._voiceActive===item){this._voiceHistory.push({key:item.key,event:'ended'});this._voiceHistory=this._voiceHistory.slice(-12);this._voiceActive=null;this._pumpVoice();}};source.start();item.started=true;this._voiceHistory.push({key:item.key,event:'started'});this._voiceHistory=this._voiceHistory.slice(-12);this._lastVoiceEngine='recorded-kenney';
      }catch{}finally{if(!item.started&&this._voiceActive===item){this._voiceActive=null;this._pumpVoice();}}
    }
    async _effect(id,data={}) {
      if(!id||!this._usable()||!this._effectsVolume)return;
      const entry=this.library.sfx[id];if(!entry)return;
      const now=performance.now(),last=this._lastSfx.get(id)??-Infinity;
      if(now-last<(entry.cooldown??65))return;
      this._lastSfx.set(id,now);const token=this._voiceSerial;
      try {
        const buffer=await this._load('sfx:'+id,entry);
        if(!this._usable()||token!==this._voiceSerial||performance.now()-now>180||!this._effectsVolume)return;
        const matching=[...this._sources].filter(item=>item.group==='effects'&&item.id===id);
        if(matching.length>=(entry.maxVoices??2))return;
        const all=[...this._sources].filter(item=>item.group==='effects');if(all.length>=10)return;
        const source=this.ctx.createBufferSource(),gain=this.ctx.createGain();source.buffer=buffer;gain.gain.value=entry.gain??.65;source.connect(gain);
        const nodes=[gain];if(this.ctx.createStereoPanner){const pan=this.ctx.createStereoPanner();pan.pan.value=Math.max(-.7,Math.min(.7,((data.x??480)/960-.5)*1.4));gain.connect(pan);pan.connect(this.effectsBus);nodes.push(pan);}else gain.connect(this.effectsBus);
        const item=this._track(source,nodes,'effects');item.id=id;source.start();
      }catch{}
    }
    play(event,data={}) {
      if(!this._usable())return;
      if(event==='round'){this._round=data.round||data.number||1;this._readySpoken=false;this._fightSpoken=false;this.setScene('fight',data);this._cancelVoice();this._say('round'+this._round);}
      else if(event==='ready'){if(this._readySpoken&&!data.demo)return;this._readySpoken=true;this._say('ready');}
      else if(event==='fight'){if(this._fightSpoken&&!data.demo)return;this._fightSpoken=true;this._say('fight');}
      else if(event==='ko'){this._say('ko');this._duck(.25,1.1);}
      else if(event==='super'){this._say('combo');this._duck(.2,.9);}
      else if(['result','win','lose'].includes(event)){const win=event==='win'||event==='result'&&(data.winner===0||data.who===0);if(this._scene==='result'&&this._resultSpoken===win)return;this.setScene('result',{win});this._resultSpoken=win;this._cancelVoice();this._say(win?'win':'lose');return;}
      this._effect(this.library.events[event],data);
      if(['special','superrelease'].includes(event)) {
        const character=data.characterId||this._fighters[data.who];
        const theme=this.library.themes[character];if(theme)this._effect(theme,data);
      }
    }
    tick(active,state={}) {
      if(this._disposed)return;if(state.paused){if(!this._suspended)this.suspend();return;}
      if(!this._usable())return;
      if(active&&this._scene!=='fight')this.setScene('fight',state);
      if(active&&state.phase==='intro'){if((state.phaseTime||0)>=1.18&&!this._readySpoken)this.play('ready');if((state.phaseTime||0)>=1.7&&!this._fightSpoken)this.play('fight');}
      this._ensureMusic();
    }
    suspend() {
      if(this._disposed)return;this._suspended=true;this._clearTransient();
      if(this.ctx)this.ctx.suspend().catch(error=>this._report('context',error));
    }
    reset() {
      this._clearTransient();this._stopMusic();this._fightTrack=null;this._scene=null;this._musicCompleted=false;
      this._resultSpoken=null;this._readySpoken=false;this._fightSpoken=false;this._round=0;
    }
    getDiagnostics() {
      return {initialized:!!this.ctx,contextState:this.ctx?.state||'uninitialized',enabled:this._enabled,suspended:this._suspended,
        volumes:{music:this.musicVolume,effects:this.effectsVolume,voice:this.voiceVolume},voiceStatus:this.voiceStatus,
        scene:this._scene,fightMode:this._fightMode,fightTrack:this._fightTrack,musicActive:!!this._music,musicKey:this._music?.key||null,
        musicOffset:this._music?this._music.offset+this.ctx.currentTime-this._music.started:0,activeVoice:this._voiceActive?.key||null,
        activeNodes:this._sources.size,activeEffects:[...this._sources].filter(item=>item.group==='effects').length,
        offlineVoiceCount:[...this._buffers.keys()].filter(key=>key.startsWith('voice:')).length,decodedEffects:[...this._buffers.keys()].filter(key=>key.startsWith('sfx:')).length,
        voiceHistory:this._voiceHistory.slice(),musicDuckGain:this.musicDuck?.gain.value??1,missingVoices:['ko','combo'].filter(key=>!this.library.voices[key]),requestedMissingVoices:[...this._voiceMissing],loadErrors:Object.fromEntries(this._errors),
        voiceImplementation:'recorded-kenney-and-original-game;no-device-tts',lastVoiceEngine:this._lastVoiceEngine,voiceCount:Object.keys(this.library.voices).length,englishVoice:'Kenney',
        publicPackagingPending:[]};
    }
    dispose() {
      if(this._disposed)return;this.reset();this._disposed=true;this._suspended=true;this._buffers.clear();if(this.ctx)this.ctx.close().catch(()=>{});
    }
  };
})();

