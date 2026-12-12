// Keep the whole game inside the visible browser area, including a restored
// magnified first navigation. The inner stage has a separate rotation matrix.
export function fitViewport(frame) {
 const v=window.visualViewport,doc=document.documentElement;
 const w=Math.max(1,doc.clientWidth||window.innerWidth);
 const h=Math.max(1,doc.clientHeight||window.innerHeight);
 const vw=v?.width>0?v.width:w, vh=v?.height>0?v.height:h;
 // Safari may report page zoom as a narrower layout, or a smaller visual rect.
 const baseWidth=vw<305&&screen.width>=320&&h>w?Math.min(393,screen.width):w;
 const scale=Math.min(1,vw/baseWidth);
 const left=Math.max(0,v?.offsetLeft||0),top=Math.max(0,v?.offsetTop||0);
 const width=vw/scale,height=vh/scale;
 const key=[width,height,left,top,scale].map(n=>Math.round(100*n)).join();
 if(frame.dataset.last!==key){
   frame.dataset.last=key;
   frame.style.width=width+'px';frame.style.height=height+'px';
   frame.style.transform='translate3d('+left+'px,'+top+'px,0) scale('+scale+')';
   frame.style.setProperty('--vh',height/100+'px');frame.style.setProperty('--vw',width/100+'px');
 }
 return {width,height,scale};
}
export function monitorViewport(sync){
 let queued=0;
 function schedule(){if(!queued)queued=requestAnimationFrame(()=>{queued=0;sync()})}
 const resettle=()=>{sync();schedule();setTimeout(schedule,120);setTimeout(schedule,460)};
 window.visualViewport?.addEventListener('resize',schedule);
 window.visualViewport?.addEventListener('scroll',schedule);
 for(const type of ['pageshow','orientationchange','resize'])window.addEventListener(type,resettle);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)resettle()});
 // Steering while drifting must not turn into page zoom while the screen rotates.
 for(const name of ['gesturestart','gesturechange','gestureend'])
 document.addEventListener(name,e=>{if(e.target.closest?.('#app'))e.preventDefault()},{passive:false});
 resettle();
}
