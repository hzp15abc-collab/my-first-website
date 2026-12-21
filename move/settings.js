function songTitle(){
  return {chrome:"霓虹快线",tide:"潮汐律动",drive:"夜间巡航"}[window.songChoice]
}
(()=>{
  const read=(key,allowed)=>{
    try{
      const v=localStorage.getItem("move5."+key)
      if(allowed.includes(v))return v
    }catch{}
    return allowed[0]
  }
  window.profileModel=read("avatar",["m","f"])
  window.songChoice=read("song",["chrome","tide","drive"])
  function paint(){
    document.body.dataset.model=window.profileModel
    for(const b of document.querySelectorAll("#avatar button,#tracks button")){
      const selected=b.dataset.model===window.profileModel||b.dataset.song===window.songChoice
      b.setAttribute("aria-pressed",String(selected))
    }
  }
  for(const b of document.querySelectorAll("#avatar button,#tracks button")){
    b.onclick=()=>{
      const song=b.dataset.song
      if(song)window.songChoice=song
      else window.profileModel=b.dataset.model
      try{localStorage.setItem("move5."+(song?"song":"avatar"),song||window.profileModel)}catch{}
      paint()
      if(isPodcast())return
      if(song)window.sound("tone","test")
      else if(mode!=="off" && mode!=="tone")window.sound(mode,"test")
    }
  }
  paint()
})()
