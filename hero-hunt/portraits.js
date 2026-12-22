/* 棋子都由同一套全身矢量造型生成。动态只给舞台、单卡和棋盘。 */
(function (root) {
  'use strict';
  const cast=new Map(ROSTER.map(hero=>[hero.id,hero]));
  const print=new Map();
  function face(id,cls=''){
    const animated=cls.includes('live');
    const n=cast.get(id);
    if(!n) return '';
    let picture;
    if(animated){
      picture=HeroPoses.draw(id,true);
    } else {
      if(!print.has(id))print.set(id,HeroPoses.draw(id,false));
      picture=print.get(id);
    }
    return `<span class="portrait hero-${id} ${cls}" data-hero="${id}" style="--shift:-${((id*7)%36)/10}s" role="img" aria-label="${n.name}">${picture}</span>`;
  }
  root.HeroArt = {face,cast};
})(globalThis);
