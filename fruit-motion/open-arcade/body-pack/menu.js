"use strict";
(() => {
const games = [{"id": "balloon-bop", "title": "空中托气球", "emoji": "🎈", "action": "双手轻轻向上托，让气球不落地", "desc": "配合手臂动作保持气球飞在空中，可和家长一起玩。", "color": "#F58CA2", "duration": "约30秒", "notes": "本地帧差识别、无需模型下载；无真实气球，轻挥手即可。", "how": "双手轻轻向上托，让气球一直在空中"}, {"id": "bubble-mirror", "title": "魔法拍泡泡", "emoji": "🫧", "action": "看到泡泡，朝它的位置挥手", "desc": "在镜头前轻挥手，把彩色泡泡一个个拍破。", "color": "#4dc3ff", "duration": "约30秒", "notes": "本地帧差识别；支持一起玩或分区玩，建议选一起玩。", "how": "朝泡泡的位置轻轻挥手"}, {"id": "mole-air", "title": "打星星", "emoji": "⭐", "action": "星星亮在哪一格，就向那一格伸手", "desc": "九宫格轮流亮起星星，伸手感应得分。", "color": "#ffac64", "duration": "约18秒", "notes": "本地帧差识别；不要撞向屏幕，只需在原地伸手。", "how": "朝亮起的星星轻轻伸手"}, {"id": "goalie", "title": "超级守门员", "emoji": "⚽", "action": "移动手臂，拦住飞向球门的足球", "desc": "小小守门员，用身体或手臂在对应区域活动，阻止足球入网。", "color": "#3ddc97", "duration": "约30秒", "notes": "本地帧差识别；原版建议5岁以上，幼儿由家长陪同尝试简单难度。", "how": "轻轻移动手臂，拦住足球"}, {"id": "hopscotch", "title": "闪亮金格子", "emoji": "🟨", "action": "朝金色格子伸手，按顺序记住亮起的格子", "desc": "躲开灰色石头，观察亮格顺序，练习方向和记忆。", "color": "#ffb020", "duration": "约36秒", "notes": "不需要跳跃，只需原地移动手臂；本地帧差识别。", "how": "伸手进入金色格子，不触石头"}, {"id": "freeze", "title": "音乐木头人", "emoji": "🎵", "action": "音乐响就动，听到停止提示就保持不动", "desc": "孩子和家长轮流跳轻柔的动作舞，音乐一停就变木头人。", "color": "#9abfff", "duration": "约25秒", "notes": "两人轮换；保持相机固定，轮到谁就由谁活动。无麦克风权限。", "how": "音乐响起轻轻动，音乐一停就不动"}, {"id": "color-hunt", "title": "颜色寻宝", "emoji": "🎨", "action": "找一种屏幕指定颜色的安全物品，在镜头前展示", "desc": "识别不同颜色，家长可准备色卡或不同颜色的软玩具。", "color": "#ffc145", "duration": "每色约12秒", "notes": "备用游戏：本地颜色识别；可连续找色，随时退出；避免让孩子奔跑找物。", "how": "拿起指定颜色的物品，在镜头前保持片刻", "backup": true}];
const $ = id => document.getElementById(id);
const chosen = new URLSearchParams(location.search).get('game');
const playable = games.filter(g => !g.backup || g.id===chosen);
const ordered = chosen ? [...playable].sort((a,b) => (b.id===chosen)-(a.id===chosen)) : playable;
for (const g of ordered) {
  const card=document.createElement('article'); card.className='game-card';
  const spot=document.createElement('div'); spot.className='spot'; spot.style.setProperty('--accent',g.color); spot.textContent=g.emoji;
  const h=document.createElement('h2'); h.textContent=g.title;
  const p=document.createElement('p'); p.textContent=g.action;
  const caption=document.createElement('small'); caption.textContent=g.duration+' / 简单难度';
  const button=document.createElement('button'); button.type='button'; button.className='launch'; button.dataset.game=g.id; button.textContent='允许相机并进入';
  button.addEventListener('click',()=>window.__engine.startGame('games/'+g.id+'.js'));
  card.append(spot,h,p,caption,button); $('games').append(card);
}
if (chosen) { const g=games.find(x=>x.id===chosen); if (g) { $('heading').textContent=g.title; $('sub').textContent=g.action+'。选择下方按钮进入游戏。'; }}
})();
