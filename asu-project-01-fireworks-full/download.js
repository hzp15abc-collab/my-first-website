'use strict';
// Store-only ZIP writer. Bundle the same public runtime files without a second copy on the server.
(()=>{
 const btn=document.querySelector('#source');
 if(location.protocol==='file:'){btn.hidden=true;return}
 const names=['index.html','engine.js','player.js','download.js','river.m4a',...Array.from({length:18},(_,i)=>'score/'+String(i).padStart(2,'0')+'.js'),'README.md'];
 const readme="# 江上花火 · 完整 17 分钟实时代码版\n\n[打开实时页面](https://hzp15abc-collab.github.io/my-first-website/asu-project-01-fireworks-full/) · [获取实时源码及离线资源](https://hzp15abc-collab.github.io/my-first-website/asu-project-01-fireworks-full/#source)\n\n全长 17 分 12.6 秒，含强光闪烁，请酌情观看。点播放开启现场原声。下方 18 个时间按钮可跳转，进度条支持拖动，切到后台时暂停。手机横屏后向下滑动可找到章节按钮。\n\n## 下载与运行\n\n使用现代浏览器打开上面的实时页面，点击底部“下载实时源码包”。浏览器将本站运行所需文件组合成 ZIP，需联网取齐全部资源。建议先暂停播放，并在网络和内存充足时下载。完整解压后保留原目录，打开 index.html。若手机文件管理器不支持本地脚本，请使用在线入口。若在电脑上使用本地服务器，请启用音频范围请求。工程无需编译，无外部字体或第三方脚本。\n\n- index.html 提供画布、声音控件和章节导航。\n- player.js 使用独立音频时钟控制时间、暂停、重播、拖动和后台切换，按分钟预取数据。\n- engine.js 使用 Canvas 2D 和像素缓冲区实时计算星点、方向笔触、余烬、烟团、江岸与水面。\n- score/ 中的 18 个脚本提供经压缩的发光簇路径、局部光源和光照测量参数。需要支持浏览器 DecompressionStream。每条路径描述发光簇的一小段运动，不能把路径条数理解为发射数量。\n- river.m4a 是独立的 HE-AAC 立体声原声，仅供本作品同步播放。页面无视频轨、整帧图片或预渲染影片。声音和视觉参数来自同一素材。\n- download.js 在浏览器内组装可离线运行的源码包。不包含实拍文件、内部测量脚本或验收资料。\n\n浏览器根据实拍测量参数实时生成画面，保留原始时间线。它不等同于实拍本身。极细星点、强光大小、建筑遮挡及水纹会有差异。输出刷新率随设备性能而变，声音不会为追赶帧率而加速。\n\n## 历史版本\n\n[旧版 Release，供回退](https://github.com/hzp15abc-collab/my-first-website/releases/tag/asu-project-01-fireworks-full-v1) 是约 311 MB 的离线重绘视频包，内含预编码影片。它不属于本次实时交付。实时版请从当前页面底部下载。\n";
 const crcTable=Uint32Array.from({length:256},(_,x)=>{for(let k=0;k<8;k++)x=x&1?0xedb88320^(x>>>1):x>>>1;return x>>>0});
 const enc=new TextEncoder();
 function block(size,fields){const a=new Uint8Array(size),v=new DataView(a.buffer);for(const [i,x,n] of fields)n===4?v.setUint32(i,x,true):v.setUint16(i,x,true);return a}
 btn.onclick=async()=>{
  if(btn.disabled)return;
  btn.disabled=true;
  try{
   const files=[],dir=[];let offset=0,dsize=0;
   for(const name of names){
    btn.textContent='正在打包 '+(files.length+1)+' / '+names.length;
    let raw;if(name==='README.md')raw=enc.encode(readme);else{
     const r=await fetch(name,{cache:'no-cache'});if(!r.ok)throw Error(name);raw=new Uint8Array(await r.arrayBuffer())
    }
    let crc=-1;for(let i=0;i<raw.length;i++)crc=(crc>>>8)^crcTable[(crc^raw[i])&255];crc=~crc;
    const title=enc.encode(name),size=raw.length;
    const head=block(30,[[0,0x04034b50,4],[4,20],[6,2048],[12,0x5d9a],[14,crc,4],[18,size,4],[22,size,4],[26,title.length]]);
    const record=block(46,[[0,0x02014b50,4],[4,20],[42,offset,4]]);record.set(head.subarray(4),6);
    files.push(new Blob([head,title,raw]));dir.push(record,title);offset+=30+title.length+size;dsize+=46+title.length
   }
   const end=block(22,[[0,0x06054b50,4],[8,names.length],[10,names.length],[12,dsize,4],[16,offset,4]]);
   const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([...files,...dir,end],{type:'application/zip'}));link.download='asu-fireworks-live-source.zip';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),90000);
   btn.textContent='再次下载实时源码包'
  }catch(e){btn.textContent='下载未完成，点击重试'}finally{btn.disabled=false}
 };
 if(location.hash==='#source')btn.scrollIntoView({block:'center'})
})();
