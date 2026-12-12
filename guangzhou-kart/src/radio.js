// The Apple player owns streaming, playback rights and the listener's login.
// A personal queue uses one media element with local object URLs only.
const playlist='music.apple.com/hk/playlist/intro-to-lmf/pl.3732205ac0734cf587226cc8e5e9029b';
const $=id=>document.getElementById(id);
export function createRadio(prefs,audio,save,onClose){
 const panel=$('radioPanel'),holder=$('appleFrame'),list=$('tracksLocal');
 const songs=[],audioFile=new Audio();
 audioFile.playsInline=true;
 let index=-1,url='',station=prefs.soundtrack,playing=false,mixed=false,stopped=false;
 let failures=0,nextTry=0;
 $('appleLink').href='https://'+playlist;
 // Keep the whole embedded player's viewport, including its transport
 // controls, in view. Never replace the frame when turning the phone.
 function fitPlayer(){
  const height=holder.clientHeight;
  if(height&&holder.firstElementChild)holder.style.setProperty('--player-scale',Math.min(1,height/458));
 }
 if(window.ResizeObserver)new ResizeObserver(fitPlayer).observe(holder);
 else window.addEventListener('resize',fitPlayer);
 const title=f=>f.name.replace(/\.[^.]+$/,'');
 function embed(){
  if(holder.childElementCount)return;
  const player=document.createElement('iframe');
  player.title='LMF 精选 · Apple Music';
  player.allow='autoplay *; encrypted-media *; fullscreen *; clipboard-write';
  player.setAttribute('sandbox','allow-forms allow-popups allow-same-origin allow-scripts allow-top-navigation-by-user-activation allow-popups-to-escape-sandbox allow-storage-access-by-user-activation');
  player.src='https://embed.'+playlist+'?theme=dark';
  holder.appendChild(player);fitPlayer();
 }
 function display(){
  const on=prefs.music&&!stopped;
  panel.dataset.station=station;
  $('original').hidden=station>=2;
  $('broadcast').hidden=station!==2;
  $('localRadio').hidden=station!==3;
  if(station===2)fitPlayer();
  $('radio').querySelector('b').textContent=station===2?'LMF':station===3?'本机':'电台';
  $('stationName').textContent=station===0?'鬼马追车':'街头节拍';
  $('stationDesc').textContent=station===0?'锣鼓、弹拨、滑音，老港喜剧里的追车戏。':'低音、鼓点和吉他，五站轮换的原创伴奏。';
  $('musicPower').textContent=on?'关闭音乐':'打开音乐';
  $('deck').hidden=!songs.length;
  for(const b of panel.querySelectorAll('[data-station]'))b.setAttribute('aria-pressed',String(+b.dataset.station===station));
  $('playSong').textContent=playing&&on?'暂停':'播放';
  $('nowPlaying').textContent=index<0?'':(index+1)+' / '+songs.length+'　'+title(songs[index]);
  for(let i=0;i<list.children.length;i++)list.children[i].classList.toggle('selected',index===i);
 }
 function drop(){
  clearTimeout(nextTry);playing=false;
  audioFile.pause();audioFile.removeAttribute('src');audioFile.load();
  if(url)URL.revokeObjectURL(url);
  url='';index=-1;
 }
 function play(){
  if(!url||stopped||!playing||station!==3||!prefs.music||document.hidden)return;
  if(!mixed)mixed=!!audio.media(audioFile);
  audioFile.play()?.catch(e=>{
   if(e.name!=='NotAllowedError')return;
   playing=false;display();$('libraryNote').textContent='请点播放开始听歌。';
  });
 }
 function load(i){
  if(!songs.length)return;
  drop();index=(i+songs.length)%songs.length;
  url=URL.createObjectURL(songs[index]);audioFile.src=url;
  playing=true;prefs.music=true;station=3;
  save();display();
 }
 function sync(muted){
  stopped=muted;
  if(station!==2||!prefs.music||muted)holder.replaceChildren();
  if(station!==3||!prefs.music||muted)audioFile.pause();
  else if(playing&&audioFile.paused)play();
  display();
 }
 function change(n){
  station=n;prefs.music=true;
  if(n<2)prefs.soundtrack=n;
  if(n===2)embed();
  if(n===3&&songs.length&&index===-1)load(0);
  else save();
  $('radioSheet').scrollTop=0;display();
 }
 audioFile.onended=()=>{if(playing&&station===3)load(index+1)};
 audioFile.onplaying=()=>{failures=0;display()};
 audioFile.onerror=()=>{
  if(!url||!audioFile.error||station!==3)return;
  $('libraryNote').textContent='无法播放这首歌，请使用当前浏览器支持的普通音频。';
  if(++failures<songs.length)nextTry=setTimeout(()=>{if(station===3&&playing)load(index+1)},300);
  else {playing=false;display()}
 };
 $('files').onchange=()=>{
  const chosen=Array.from($('files').files||[]);$('files').value='';
  if(!chosen.length)return;
  const start=songs.length;
  for(const file of chosen){
   if(!file.type.startsWith('audio/')&&!/\.(mp3|m4a|aac|wav|flac|ogg)$/i.test(file.name))continue;
   const b=document.createElement('button'),i=songs.length;
   b.textContent=(i+1)+'.   '+title(file);b.onclick=()=>load(i);
   songs.push(file);list.appendChild(b);
  }
  if(songs.length>start){
   failures=0;$('libraryNote').textContent='本页循环播放，刷新即清空。音频不会上传。';load(start)
  }else $('libraryNote').textContent='请选择 MP3、M4A 或 WAV 格式的歌曲。';
 };
 function open(lmf=false){
  panel.hidden=false;$('radioSheet').scrollTop=0;
  if(lmf)change(2);else if(station===2&&!holder.firstChild&&prefs.music&&!stopped)embed();
  display();
 }
 function close(){panel.hidden=true;if(station===3&&!songs.length){station=prefs.soundtrack;save()}onClose()}
 $('radioClose').onclick=$('minRadio').onclick=close;
 panel.onclick=e=>{if(e.target===panel)close()};
 $('addFiles').onclick=()=>$('files').click();
 $('stations').onclick=e=>{
  const b=e.target.closest('[data-station]');if(b?.matches('button'))change(+b.dataset.station)
 };
 $('clearSongs').onclick=()=>{
  drop();songs.length=0;list.replaceChildren();display();$('libraryNote').textContent='已清空。可以重新选择歌曲。'
 };
 $('playSong').onclick=()=>{
  playing=!(playing&&prefs.music&&!stopped);prefs.music=true;
  if(!playing)audioFile.pause();save();display()
 };
 $('backSong').onclick=()=>load(index-1);$('nextSong').onclick=()=>load(index+1);
 $('leaveLMF').onclick=()=>change(0);
 $('reloadLMF').onclick=()=>{holder.replaceChildren();change(2)};
 $('musicPower').onclick=()=>{
  prefs.music=!prefs.music||stopped;
  if(prefs.music&&station===2)embed();save();
 };
 return {get station(){return station},get active(){return !panel.hidden},open,close,sync,
  duck(quiet){if(!mixed)audioFile.volume=quiet?.24:.72},
  pause(){audioFile.pause()},resume:play};
}
