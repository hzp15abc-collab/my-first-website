"use strict";
(() => {
const games = [{"id": "bubble-mirror", "title": "真人拍泡泡", "emoji": "🫧", "action": "伸手拍破真人画面中的泡泡", "desc": "真人镜像背后始终可见，轻挥手碰到彩色泡泡。", "notes": "同源帧差识别，无额外模型下载。", "duration": "约30秒", "new": false, "entry": "index.html?game=bubble-mirror", "upstream": "https://github.com/a541ana-droid/camera-games", "commit": "ca7fafc0c0c86c45c0a8ffc9d2a232d87b7707c5", "license": "MIT", "cameraView": "full", "network": "same-origin only"}, {"id": "mole-air", "title": "真人打星星", "emoji": "⭐", "action": "伸手碰到亮起的星星", "desc": "在真人画面上出现九宫格目标，轻伸手得分。", "notes": "同源帧差识别，无额外模型下载。", "duration": "约18秒", "new": false, "entry": "index.html?game=mole-air", "upstream": "https://github.com/a541ana-droid/camera-games", "commit": "ca7fafc0c0c86c45c0a8ffc9d2a232d87b7707c5", "license": "MIT", "cameraView": "full", "network": "same-origin only"}, {"id": "lane-dodger", "title": "镜像躲陨石", "emoji": "☄️", "action": "左右小步移动，躲开落下的陨石", "desc": "真实镜像叠加虚拟障碍，在原地轻移身体或手臂躲避。", "notes": "来自上游 lane-dodger，保留原运动检测玩法，添加清晰镜像背景、减弱闪动。", "duration": "约36秒", "new": true, "entry": "index.html?game=lane-dodger", "upstream": "https://github.com/a541ana-droid/camera-games", "commit": "ca7fafc0c0c86c45c0a8ffc9d2a232d87b7707c5", "license": "MIT", "cameraView": "full", "network": "same-origin only"}, {"id": "multi-lane", "title": "镜像挥手赛", "emoji": "🏁", "action": "轻轻挥手，让标志向终点前进", "desc": "真人镜像中挥手推动标志，可单人玩或与家长同玩。", "notes": "来自上游 multi-lane，移除颜色模式，轻松挥手单人/双人。", "duration": "至多25秒", "new": true, "entry": "index.html?game=multi-lane", "upstream": "https://github.com/a541ana-droid/camera-games", "commit": "ca7fafc0c0c86c45c0a8ffc9d2a232d87b7707c5", "license": "MIT", "cameraView": "full", "network": "same-origin only"}];
const $ = id => document.getElementById(id);
const chosen = new URLSearchParams(location.search).get('game');
const playable = chosen && games.some(g=>g.id===chosen) ? games.filter(g=>g.id===chosen) : games;
for(const g of playable){
 const card=document.createElement('article'); card.className='game-card';
 const spot=document.createElement('div');spot.className='spot';spot.style.setProperty('--accent','#78cfa0');spot.textContent=g.emoji;
 const h=document.createElement('h2');h.textContent=g.title;
 const p=document.createElement('p');p.textContent=g.action;
 const cap=document.createElement('small');cap.textContent=g.duration+' · 全程真人镜像';
 const button=document.createElement('button');button.type='button';button.className='launch';button.dataset.game=g.id;button.textContent='开启前置相机，开始游戏';
 button.onclick=()=>window.__engine.startGame('games/'+g.id+'.js');
 card.append(spot,h,p,cap,button);$('games').append(card);
}
if(chosen){let g=games.find(x=>x.id===chosen);if(g){$('heading').textContent=g.title;$('sub').textContent=g.action+'。开始后会一直看到自己的实时画面。';}}
})();
