/* 英雄寻踪 · 可组合全身棋子。头部由 HeroHeads 绘制，躯干和每个动作均以关节坐标定义。 */
(function (root) {
  'use strict';
  const ink = '#111426';
  const colors = {
    ink, black:'#232942', graphite:'#344056', slate:'#586782', steel:'#95afc7', silver:'#b8d2e9', white:'#fffdf3',
    red:'#f03342', wine:'#a11138', burgundy:'#74223c', scarlet:'#cb2045', rose:'#ef5383', pink:'#ff95ce',
    rust:'#b74c2f', fire:'#ff6725', orange:'#eb812b', gold:'#ffce35', bronze:'#c1853b', sand:'#edba77',
    yellow:'#ffdf35', lime:'#bce951', leafy:'#78d34c', green:'#168851', forest:'#175044', teal:'#20bcb1',
    ocean:'#11668e', blue:'#2677df', navy:'#193779', sky:'#62c8f5', ice:'#a8ecff', cyan:'#4fe7ff',
    violet:'#8f57ca', purple:'#853cc2', lilac:'#c396fa', plum:'#47276a', purpleRed:'#b63073',
    brown:'#8e513c', leather:'#75412c', skin:'#ffc792', deep:'#9a563d', tan:'#d38c60', stone:'#f19c3a',
  };
  const color = value => colors[value] || value;
  const round = x => Math.round(x*10)/10;
  const tones = new Map();
  function tone(value, amount = -.38) {
    const base = color(value), key = base + '/' + amount;
    if (!tones.has(key)) {
      const towards = amount < 0 ? ink : '#ffffff';
      const w = Math.abs(amount);
      const hex = [1,3,5].map(i => {
        const a = parseInt(base.slice(i,i+2),16);
        const b = parseInt(towards.slice(i,i+2),16);
        return Math.round(a + (b-a)*w).toString(16).padStart(2,'0');
      }).join('');
      tones.set(key,'#'+hex);
    }
    return tones.get(key);
  }
  const path = (d,fill,edge=ink,sw=3) => `<path d="${d}" fill="${color(fill)}" stroke="${color(edge)}" stroke-width="${sw}"/>`;
  const paint = (d,fill) => `<path d="${d}" fill="${color(fill)}" stroke="none"/>`;
  const line = (d,edge=ink,sw=2) => path(d,'none',edge,sw);
  const dot = (x,y,r,f,s='none',w=0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color(f)}" stroke="${color(s)}" stroke-width="${w}"/>`;
  const oval = (x,y,rx,ry,f,s='none',w=0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color(f)}" stroke="${color(s)}" stroke-width="${w}"/>`;
  const transform = (attr,content) => `<g transform="${attr}">${content}</g>`;
  const place = (x,y,content,deg=0,sx=1,sy=sx) => transform(`translate(${x} ${y})${deg?' rotate('+deg+')':''}${sx===1&&sy===1?'':' scale('+sx+' '+sy+')'}`, content);
  const rotation = (x,y,deg,inner) => transform(`rotate(${deg} ${x} ${y})`,inner);
  const mirror = inner => inner + transform('scale(-1 1)',inner);
  const opacity = (alpha,content) => `<g opacity="${alpha}">${content}</g>`;
  const repeat = (n,fn) => Array.from({length:n},(_,k)=>fn(k)).join('');
  function rosette(x,y,outer,inner,points,fill,stroke=ink,sw=2,angle=0) {
    const d = repeat(points*2,k => {
      const rad = (angle-90+k*180/points)*Math.PI/180;
      const r = k % 2 ? inner : outer;
      return (k?'L':'M') + round(x+r*Math.cos(rad)) + ' ' + round(y+r*Math.sin(rad));
    });
    return path(d+'Z',fill,stroke,sw);
  }
  const gleam = (x,y,r,col='white') => place(x,y,paint('M0 -10 Q1 -1 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 -1 0 -10Z',col),0,r/10);
  const shimmer = (a,inner) => a ? wrap("hp-glint",inner) : inner;

  // 每套骨架依次记录颈点、躯干倾角、头部倾角、两侧手肘与掌心、膝与踝。角度均为屏幕顺时针。
  const poses = {};
  function pose(name, neck, left, right, rear, front) {
    poses[name] = { neck, arms:[left,right], legs:[rear,front] };
  }
  pose('web',     [102,101, 17,-10], [52,89,28,65,-36], [141,133,160,102,23], [66,157,94,183,12],[134,136,133,172,-14]);
  pose('repel',   [102,88,  10,  5], [53,121,45,147,-30],[140,112,159,95,12], [69,147,71,183,2],[117,146,132,171,23]);
  pose('shield',  [91,94,    3, -7], [43,128,54,151,-51],[139,117,145,131,5],[63,159,49,191,4],[123,162,128,190,-5]);
  pose('smash',   [99,112,   0,  4], [40,138,40,179,-12],[160,140,160,179,12],[62,164,75,192,5],[136,163,126,192,-9]);
  pose('thunder', [88,94,   -8, -5], [46,131,32,151,-26],[133,97,153,67,14], [76,153,60,190,-2],[129,161,139,190,1]);
  pose('dash',    [112,101, 20, 11], [55,100,35,124,-57],[142,130,159,97,14],[63,177,36,167,42],[137,147,130,182,-13]);
  pose('aim',     [93,89,    4, -4], [38,113,76,110,-92],[139,110,161,110,89],[65,160,53,191,5],[128,157,140,189,3]);
  pose('hexe',    [101,88,  -7, -6], [53,127,32,103,-24],[145,110,167,83,21],[86,157,78,189,-10],[130,148,128,179,24]);
  pose('pounce',  [105,105, 19,-12], [57,99,44,121,-61],[149,128,157,153,99],[54,156,57,191,-10],[130,145,119,183,20]);
  pose('rune',    [94,89,    4, -5], [53,124,37,100,-20],[136,131,153,118,20],[67,146,67,181,-7],[119,153,131,180,18]);
  pose('claws',   [98,97,   -4,  5], [61,149,115,127,53],[140,151,84,127,-53],[67,151,55,191,5],[135,152,147,190,1]);
  pose('wasp',    [98,89,   11,  5], [49,131,30,115,-37],[138,111,155,141,42],[72,158,74,187,-22],[115,145,101,175,32]);
  pose('soar',    [101,89,  -9, -3], [60,121,37,145,-78],[148,114,162,143,79],[92,153,94,190,-25],[131,153,135,181,29]);
  pose('landing', [97,111,  12,  3], [62,152,63,193,-12],[151,120,159,88,23],[50,173,31,187,17],[129,147,139,190,-8]);
  pose('flex',    [100,91,   0,  0], [42,120,41,80,-26],[158,120,159,80,26],[71,156,65,192,-3],[135,160,139,191,2]);
  pose('clubs',   [98,94,   13,  8], [45,112,44,143,-52],[142,128,161,103,46],[58,171,34,183,27],[123,154,135,190,-9]);
  pose('blade',   [95,94,   -6, -5], [44,128,56,147,-46],[139,135,158,115,28],[72,160,55,191,-4],[134,155,137,190,-12]);
  pose('strike',  [98,97,   14,  7], [40,120,62,136,-44],[142,113,165,93,63],[64,164,46,191,7],[123,152,146,185,14]);
  pose('leap',    [111,90,  14,  7], [50,111,37,83,-39],[144,123,166,149,64],[75,144,45,146,51],[128,154,127,189,6]);
  pose('nova',    [96,88,   -7, -6], [57,119,43,145,-51],[143,95,161,66,30],[79,152,74,185,-10],[125,144,138,177,37]);
  pose('ready',   [96,88,   -5, -4], [47,120,69,139,-29],[139,124,151,151,17],[76,158,67,191,3],[128,160,135,189,-5]);
  pose('burst',   [98,90,    5,  7], [55,106,32,90,-55],[143,107,167,111,71],[75,157,54,186,-10],[118,145,138,169,27]);
  pose('stretch', [98,94,   -5,  4], [20,156,29,77,-16],[179,69,167,152,34],[79,159,69,190,3],[126,162,139,190,9]);
  pose('chair',   [100,88,   0,  0], [55,124,58,93,-4],[142,121,147,151,45],[79,143,84,181,12],[121,143,117,181,-12]);
  pose('weapons', [99,93,    4,  5], [61,128,48,95,-28],[140,122,157,110,44],[72,155,56,190,-3],[127,157,141,190,4]);
  pose('pole',    [91,90,    3, -7], [42,127,64,136,-52],[136,127,156,111,29],[71,152,65,191,3],[125,160,129,189,-7]);
  pose('board',   [101,96,  12,  8], [57,125,31,111,-58],[142,104,167,82,37],[65,145,51,179,-7],[128,140,144,166,-22]);
  pose('hunter',  [95,102,  11, -5], [45,128,73,145,-34],[139,124,143,141,55],[62,154,49,190,3],[121,154,143,190,-4]);
  pose('optic',   [95,91,   -5, -3], [48,128,40,154,-18],[151,95,137,66,2],[75,161,58,190,2],[130,156,138,191,-4]);
  pose('blast',   [95,89,    4,  3], [44,123,43,94,-28],[145,127,155,100,26],[68,156,64,188,2],[121,145,133,176,18]);
  pose('guard',   [99,91,    4, -5], [52,115,46,84,-22],[138,138,112,126,29],[60,158,56,192,1],[130,164,142,191,5]);
  pose('lunge',   [92,99,  -14, -8], [59,110,37,94,-55],[154,96,162,124,65],[67,144,51,184,8],[136,166,164,181,-28]);

  // 六色从左到右是上衣、裤腿、大臂、手套、靴和装饰。形象编号与图鉴一致。
  const kits = new Map();
  function suit(id, action, chest, palette, hands='fist fist', traits='', cape='') {
    const [top,pants,arm,glove,boots,trim] = palette.split(' ');
    const tags = new Set(traits.split(' '));
    const hefty = tags.has('mass'), broad = tags.has('broad'), light = tags.has('light');
    const w = hefty ? 1.34 : broad ? 1.1 : light ? .87 : 1;
    const h = hefty ? .84 : 1;
    kits.set(id,{id,action,chest,top,pants,arm,glove,boots,trim,hands:hands.split(' '),
      has:key=>tags.has(key),cape,w,h,thick:hefty?1.48:broad?1.17:light ? .87 : 1});
  }
  suit(1,'ready','shell','gold gold gold gold gold bronze','fist fist','metal broad');
  suit(2,'thunder','thor','black blue skin skin gold silver','fist hammer','broad bracer','red');
  suit(3,'smash','muscle','leafy purple leafy leafy leafy plum','smash smash','mass bare quake');
  suit(4,'repel','ant','red navy red navy navy silver','fist open','atom');
  suit(5,'wasp','wasp','black black gold black gold gold','open fist','light bee');
  suit(6,'shield','captain','blue blue white red red white','fist shield','broad');
  suit(7,'aim','archer','navy blue skin purple purple violet','nock bow','archery');
  suit(8,'hexe','witch','scarlet rose rose red scarlet pink','chaos chaos','light','wine');
  suit(9,'dash','speed','blue blue sky white white white','fist fist','rush');
  suit(10,'blade','knight','purple plum purple violet violet gold','fist sword','pads');
  suit(11,'flex','strong','skin green skin skin bronze gold','fist fist','broad bracer');
  suit(12,'pounce','claw','black black black black black silver','claw claw','pounce');
  suit(13,'soar','gem','green green green gold gold gold','open open','float','gold');
  suit(14,'blade','knight','blue graphite blue black black gold','fist saber','metal','navy');
  suit(15,'dash','spy','black black black black black gold','fist fist','light rush widow');
  suit(16,'hexe','leaf','forest green forest green green lime','open spirit','light');
  suit(17,'pounce','muscle','blue navy blue blue blue gold','claw claw','mass bare');
  suit(18,'rune','gem','green forest green gold gold gold','orb open','light','green');
  suit(19,'pounce','cat','yellow gold yellow navy navy navy','claw claw','light');
  suit(20,'weapons','sheriff','blue navy blue leather leather gold','gun gun','cowboy');
  suit(21,'strike','wonder','black black red red red red','fist spark','broad');
  suit(22,'nova','bolt','black black black black black gold','open flare','light sash');
  suit(23,'burst','falcon','white red deep red red red','open open','hawk');
  suit(24,'lunge','cat','orange orange orange orange orange black','claw claw','light tail tiger');
  suit(25,'flex','fitness','purple purple #80de65 #80de65 white white','fist fist','broad');
  suit(26,'soar','nova','white black white black white black','light light','light','white');
  suit(27,'ready','fox','red red white white white gold','fist open');
  suit(28,'clubs','bird','black navy white white white sky','club club','light');
  suit(29,'strike','shell','red gold gold red red gold','fist beam','broad metal');
  suit(30,'soar','muscle','tan green tan tan tan gold','open fist','mercury bracer');
  suit(31,'guard','rock','stone blue stone stone stone black','fist fist','mass bare rock');
  suit(32,'rune','gem','navy blue navy gold black gold','open orb','broad','wine');
  suit(33,'leap','moon','white silver white white white silver','crescent fist','hood','white');
  suit(34,'burst','phoenix','red fire red gold gold yellow','flare flare','light flameWings');
  suit(35,'guard','strong','gold black skin gold black black','fist fist','broad');
  suit(36,'thunder','knight','wine wine bronze bronze gold gold','fist fist','broad metal','wine');
  suit(37,'stretch','four','blue blue blue black black white','fist open','stretch');
  suit(38,'rune','four','blue blue blue black black white','orb orb','light');
  suit(39,'shield','agent','black black black red red white','fist shield');
  suit(40,'nova','nova','navy blue navy gold gold gold','light light','bracer','red');
  suit(41,'burst','fire','red red orange fire fire gold','flare flare','flame');
  suit(42,'hexe','leaf','green forest green green green gold','spirit spirit','light','forest');
  suit(43,'soar','ray','red red red white white white','open open','glide');
  suit(44,'web','spider','red blue blue red red ink','fist web','spider');
  suit(45,'strike','stripe','green brown sand sand brown lime','fist sand','broad sand');
  suit(46,'guard','vest','black blue deep deep leather gold','fist fist','broad bracer');
  suit(47,'stretch','circuit','violet purple steel silver silver silver','fist beam','metal stretch');
  suit(48,'leap','spider','black black black black black white','web fist','light');
  suit(49,'burst','bolt','blue blue blue white white yellow','light light','electric');
  suit(50,'hexe','atom','gold gold gold black black black','flare orb','light');
  suit(51,'thunder','thor','navy blue skin skin gold silver','fist hammer','broad bracer','red');
  suit(52,'soar','hawk','black graphite graphite silver black red','claw claw','glide metal');
  suit(53,'nova','sun','gold yellow yellow red red red','flare flare','light');
  suit(54,'leap','gem','blue navy blue white white white','fist light','','navy');
  suit(55,'dash','triple','white green green red green red','fist fist','rush');
  suit(56,'pounce','claw','silver violet silver silver silver plum','claw claw','light');
  suit(57,'blast','heart','red black red black black gold','light flare','metal');
  suit(58,'landing','ant','red graphite black red black silver','fist fist','atom metal');
  suit(59,'blade','britain','red blue blue red red white','fist sword','light','red');
  suit(60,'strike','tee','yellow navy deep deep brown steel','fist fist','broad bracer');
  suit(61,'claws','tiger','yellow gold skin navy navy blue','talon talon','broad pads');
  suit(62,'nova','sentry','yellow gold yellow blue blue blue','fist flare','broad','blue');
  suit(63,'blade','ninja','black black black black black gold','fist saber','light sash');
  suit(64,'thunder','ares','black black skin brown brown bronze','fist axe','broad pads');
  suit(65,'ready','jacket','green navy skin skin white sky','fist tablet');
  suit(66,'soar','circuit','silver steel silver silver silver lilac','open open','light metal');
  suit(67,'landing','ant','red navy red navy navy white','fist fist','light atom');
  suit(68,'soar','gem','green forest green gold gold yellow','open light','float','gold');
  suit(69,'shield','captain','blue black graphite red black white','fist shield','metal');
  suit(70,'burst','ray','red red red gold gold yellow','spirit spirit','light webWing');
  suit(71,'blade','thor','black black skin black black silver','fist sword','bracer','blue');
  suit(72,'leap','ant','black red black red silver red','open fist','metal atom');
  suit(73,'weapons','spy','white white white black black black','gun fist','light');
  suit(74,'nova','nova','navy navy navy gold gold gold','fist light','metal');
  suit(75,'strike','dragon','green green skin gold yellow gold','fist flare','sash');
  suit(76,'guard','jacket','black navy black skin black silver','fist fist','light');
  suit(77,'lunge','ninja','forest forest green green green lime','spirit open','sash');
  suit(78,'ready','tee','green graphite skin skin leather teal','open spirit');
  suit(79,'burst','gem','white white black white black navy','fist beam','metal');
  suit(80,'rune','eye','navy blue navy gold gold gold','sign rune','sash','red');
  // 原图的 81 号位置为条码。
  suit(82,'lunge','kungfu','red red skin skin gold gold','open fist','bracer sash');
  suit(83,'smash','muscle','red graphite red red red black','smash smash','mass bare quake');
  suit(84,'clubs','devil','scarlet wine scarlet red red red','club club','wrap');
  suit(85,'hexe','storm','black black black black black gold','light light','light electric glide');
  suit(86,'blast','spy','black graphite black silver black silver','quake quake','light metal');
  suit(87,'guard','britain','blue white red red red white','fist fist','broad');
  suit(88,'pounce','spider','black black black black black white','claw fist','pads symbiote');
  suit(89,'weapons','jacket','black graphite black black black silver','fist gun');
  suit(90,'flex','titan','navy navy gold gold gold gold','stones fist','mass metal');
  suit(91,'weapons','jacket','wine graphite wine leather black silver','blaster blaster','jet');
  suit(92,'blade','spy','black graphite leafy leafy black silver','fist saber','light');
  suit(93,'hunter','vest','orange graphite brown brown black silver','fist cannon','tail');
  suit(94,'stretch','wood','brown bronze brown brown brown green','twig twig','wood');
  suit(95,'weapons','muscle','teal graphite teal teal brown red','knife knife','broad tattoo');
  suit(96,'clubs','spy','purple plum blue silver black silver','club knife','light');
  suit(97,'blast','claw','black graphite deep silver black violet','quake quake','light');
  suit(98,'pole','guard','red wine bronze bronze brown gold','fist spear','light bracer');
  suit(99,'guard','spy','black navy black black black silver','fist fist','winter');
  suit(100,'pole','trick','forest green green gold gold gold','spirit staff','','green');
  suit(101,'nova','captainStar','navy blue red red red gold','flare flare','light sash');
  suit(102,'hexe','magnet','red red red purple purple purple','steel steel','pads','purple');
  suit(103,'optic','xmen','blue blue blue yellow gold gold','fist finger','optic');
  suit(104,'chair','tie','slate black slate skin leather white','finger fist','chair');
  suit(105,'web','night','black black navy white white red','fist claw','tail');
  suit(106,'burst','phoenix','green green green yellow gold gold','flare flare','light flameWings sash');
  suit(107,'flex','colossus','red silver silver silver red gold','fist fist','mass steel');
  suit(108,'rune','doom','green silver silver silver silver gold','fist spirit','metal','forest');
  suit(109,'board','chrome','silver silver silver silver silver white','open light','chrome');
  suit(110,'board','goblin','purple green green violet purple purple','open pumpkin','sash');
  suit(111,'ready','atom','green green green orange orange yellow','fist fist','octo');
  suit(112,'lunge','spy','white blue blue white white white','fist knife','light sash');
  suit(113,'clubs','jacket','black black black black black silver','chain fist','ghost');
  suit(114,'repel','shell','red wine gold red red gold','fist beam','metal jet');
  suit(115,'burst','sentry','green green green gold gold gold','open open','glide whistle');
  suit(116,'blast','havok','black black black black black cyan','light light','float');
  suit(117,'nova','four','fire red fire orange orange yellow','flare flare','flame');
  suit(118,'repel','shell','graphite graphite silver graphite graphite silver','fist beam','broad metal jet turret');
  suit(119,'guard','strong','black plum leafy leafy black purple','fist fist','broad dragon');
  suit(120,'shield','agent','navy white navy red navy white','fist shield');
  suit(121,'aim','archer','purple black purple black black violet','nock bow','light archery');
  suit(122,'leap','cat','black black black white white white','claw fist','light fur');
  suit(123,'pounce','spider','black black black black black white','claw claw','broad symbiote');
  suit(124,'hexe','gem','purple plum purple purple purple lilac','open open','light hair');
  suit(125,'blast','sound','white silver white silver silver sky','light light','light');
  suit(126,'pole','goth','black purple black black black rose','chaos staff','light');
  suit(127,'soar','stars','navy navy blue navy blue ice','light light','light cosmic');
  suit(128,'ready','tie','navy navy navy skin black gold','fist tablet','light');
  suit(129,'blade','guard','black graphite deep silver black silver','fist sword','metal','blue');

  // 各段沿局部纵轴绘制，端点与相邻关节共用同一坐标，避免手掌和护具滑离手腕。
  function segment(from, to, r, end, fill, kind, options) {
    const [x,y] = from, dx = to[0]-x, dy = to[1]-y;
    const l = round(Math.hypot(dx,dy));
    const angle = round(Math.atan2(-dx,dy)*180/Math.PI);
    const R = round(r), E = round(end), large = options.has('mass');
    const plate = options.has('metal') || options.has('winter') && x>100;
    const bend = round(l*.5);
    const p = round(R*(large?1.38:1.17));
    const taper = round(Math.min(R,E)*.63);
    const top = round(-R*.88);
    const bottom = round(l+E*.84);
    let shape = path(`M-${R} 0 Q-${R} ${top} 0 ${top} Q${R} ${top} ${R} 0 C${p} ${bend} ${E} ${bend} ${E} ${l} Q${E} ${bottom} 0 ${bottom} Q-${E} ${bottom} -${E} ${l} C-${E} ${bend} -${p} ${bend} -${R} 0Z`,fill,ink,3.1);
    shape += paint(`M${round(R*.68)} ${round(top*.69)} Q${R} ${round(top*.3)} ${R-1} 1 L${E-1} ${l} Q${E-1} ${bottom-1} 0 ${bottom-1} L-${E-1} ${l} Q${taper} ${l*.8} ${round(R*.68)} ${round(top*.69)}Z`, tone(fill));
    shape += paint(`M-${R-1} 0 Q-${R-1} ${top+2} -1 ${top+1} L-${taper} 3 L-${taper} ${bend}Z`,tone(fill,.45));
    if (plate) {
      shape += line(`M-${R} ${bend-4} L0 ${bend} L${R} ${bend-4} M-${E} ${bend+1} L0 ${bend+5} L${E} ${bend+1}`,tone(fill,-.7),1.8);
      shape += line(`M-${R-2} 1 L-${R-2} ${bend-6}`,'white',1.6);
    } else if (options.has('steel') || options.has('stretch') && options.id===47) {
      shape += repeat(4,k => line(`M-${R} 0 Q0 4 ${R} 0`,ink,1.1).replace('<path ',`<path transform="translate(0 ${round((k+.5)*l/4)})" `));
    } else if (options.has('spider') && fill==='red') {
      shape += line(`M0 -2V${l}M-${R-1} 4 Q-3 9 0 6 Q4 10 ${R-1} 3 M-${E} ${l-7}Q-4 ${l-3} 0 ${l-6} Q4 ${l-3} ${E-1} ${l-9}`,ink,1.25);
    } else if (options.has('rock')) {
      shape += line(`M-${R} 0 L-2 4 L1 ${bend} L${E} ${bend+3} M1 ${bend} L-5 ${l-2} L-${E} ${l-5} M-2 4 L6 -4`,'leather',1.7);
    } else if (options.has('wood')) {
      shape += line(`M-5 -3L-1 5L-4 ${l-2} M4 2L2 11L4 ${l}`,'leather',2.8);
      shape += line(`M-5 0L-3 ${bend}`,'sand',1.5);
    } else if (options.has('tiger')) {
      shape += paint(`M-${R} 3L1 10 L-${R} 8ZM${R} 11L-3 16 L${E} 16Z`,ink);
    } else if (options.has('tattoo') && kind==='arm') {
      shape += line('M-9 -1 L-2 6 L0 -1 L9 7 M-10 8 L-4 16 L-7 18','wine',3.8);
    } else if (options.has('cosmic')) {
      shape += gleam(-2,5,5)+dot(4,round(l*.7),1.5,'white');
    } else if (kind==='upper' && large) {
      shape += line(`M-${taper} ${l-7} Q2 ${l} ${E-4} ${l-10}`,tone(fill,-.63),2);
    }
    if (kind==='lower' && options.has('wrap')) {
      shape += line('M-10 4L10 10M-10 8L10 14M-9 13L10 19',tone(fill,-.7),1.5);
    }
    return place(x,y,shape,angle);
  }

  function cuff(x,y,deg,fill,type,size=1) {
    let s = path('M-11 -7L11 -7 10 4Q0 8-10 4Z',fill,ink,2.5)+paint('M5 -6H10L9 3L3 5Z',tone(fill));
    if (type==='widow') {
      s += repeat(5,i => place(-8+i*4,0,path('M-2 4V-6Q0 -11 2 -6V4Q0 6-2 4Z','gold',ink,1.3)+line('M-1 -5V1','white',1)));
    } else if (type==='bracer') {
      s += line('M-10 -2Q0 1 10 -2',tone(fill,-.7),1.8)+dot(0,1,2.6,'gold',ink,1);
    } else if (type==='fur') {
      s = path('M-13 -4L-7 -3L-6 -8L-1 -6L3 -9L6 -5L12 -6L10 5L4 4L2 8L-3 4L-8 7L-8 4L-13 4Z','white',ink,2);
    } else {
      s += paint('M-7 -5H0L-4 2H-7Z',tone(fill,.5));
    }
    return place(x,y,s,deg,size);
  }

  function boot(k, pose, i) {
    const [,,x,y,deg] = pose.legs[i];
    const scale = k.has('mass') ? 1.12 : k.has('light') ? .86 : 1;
    const b = k.boots;
    let shoe = '';
    if (k.has('bare')) {
      shoe = path('M-10 -8Q-1 -11 9 -7L12 0Q22 0 23 8Q24 14 16 14H-6Q-12 13 -12 8Z',b,ink,3.2)
        +paint('M-10 -3L-1 7L18 9L21 8Q22 13 15 13H-7L-10 9Z',tone(b))
        +line('M4 13Q2 4 10 4Q14 4 13 12M14 5Q19 4 18 12',tone(b,-.68),1.5)
        +line('M7 5L10 5',tone(b,.55),2);
    } else {
      shoe = path('M-10 -9L8 -9L10 -2Q12 1 18 2Q25 4 23 12Q19 16-10 13L-11 8Z',b)
        +paint('M-9 -7L-3 1L-4 7Q12 11 22 7L22 11Q9 15 -9 12Z',tone(b))
        +line('M-9 10Q10 13 22 9',ink,2.3)
        +paint('M10 1Q20 3 21 6L13 5Z',tone(b,.56));
      if (k.has('metal')) shoe += line('M-6 -4L0 3L9 0M5 4L4 9',ink,1.6);
      if (k.has('spider')) shoe += line('M-3 -7L1 2L15 9 M-7 4Q0 -1 3 3Q5 0 10 0 M6 9Q8 6 11 7Q12 4 16 4',ink,1.2);
      if (k.has('mercury')) shoe += path('M-7 1Q-24 -11-23 -17L-15 -11L-19 -18L-7 -10L-3 -3Z','white',ink,2);
    }
    return place(x,y,shoe,deg,i?scale:-scale,scale);
  }

  function leg(k,pose,i,start) {
    const trace = pose.legs[i], knee = trace.slice(0,2), ankle = trace.slice(2,4);
    const rad = k.has('mass')?1.18:k.has('light') ? .93 : 1;
    const colorTop = i ? k.pants : tone(k.pants,-.16);
    const colorBase = i ? k.boots : tone(k.boots,-.11);
    let art = segment(start,knee,12.6*rad,10*rad,colorTop,'thigh',k);
    art += segment(knee,ankle,11.4*rad,8.3*rad,colorBase,'shin',k);
    if (k.has('metal') || k.has('pads') || k.has('widow') || k.has('atom')) {
      art += place(knee[0],knee[1],path('M-10 -5L-3 -9L8 -7L10 2L2 9L-8 5Z',k.has('atom')?'graphite':colorBase,ink,2.3)
        +paint('M-8 -4L-2 -7L5 -6L-3 -1L-6 3Z',tone(colorBase,.47)),i?16:-16,rad);
    } else if (k.has('mass') && k.has('bare')) {
      art += place(knee[0],knee[1],path('M-13 -9L-12 4L-6 0L-3 6L2 1L9 4L10 -5',k.pants,ink,2),i?14:-14,rad);
    } else if (k.chest==='thor' || k.chest==='captain' || k.action==='guard') {
      art += place(knee[0],knee[1]+4,path('M-12 -3L0 -8L12 -5L11 3L1 1L-11 6Z',k.boots,ink,2.3),i?-8:12,rad);
    }
    return art + boot(k,pose,i);
  }

  function fist(fill) {
    return path('M-11 4Q-16 0-13 -5L-10 -10Q-7 -13-3 -11Q1 -14 5 -11Q10 -12 13 -7Q15 -3 12 3L9 10L0 13L-9 10Z',fill)
      + paint('M10 -9Q16 -5 10 2L8 8L1 11L-8 9L-11 3Q0 8 10 -9Z',tone(fill))
      + line('M-6 -9L-8 -4M0 -11L-2 -5M6 -10L5 -5',tone(fill,-.75),1.8)
      + path('M-11 5Q-15 0-10 -2Q-5 -4 1 0Q2 4-2 5L-6 3',tone(fill,.08),ink,1.9)
      + line('M-6 -8L-4 -8M1 -9L3 -9',tone(fill,.68),1.9);
  }
  function palm(fill, kind) {
    const claws = kind==='claw', metal = kind==='beam';
    let art = path('M-10 8L-17 -1Q-20 -5-17 -7Q-14 -9-9 -4L-12 -14Q-13 -19-10 -19Q-7 -20-4 -8L-4 -18Q-4 -23-1 -23Q3 -23 2 -9L6 -18Q7 -21 10 -19Q13 -18 8 -6L13 -11Q16 -14 18 -11Q20 -9 14 -1L10 8Q3 15-6 12Z',fill,ink,2.7)
      + paint('M10 -4L17 -10L11 1L9 8Q2 13-6 11L-9 7Q2 10 10 -4Z',tone(fill))
      + line('M-9 -4Q-3 -2 -5 4M-3 -6Q3 -4 10 -6',tone(fill,-.7),1.8)
      + line('M-9 -15L-7 -10M-1 -19L0 -13M8 -16L6 -11',tone(fill,.55),1.6);
    if (claws) {
      art += path('M-16 -6L-23 -9L-20 -1ZM-11 -16L-14 -25L-6 -18ZM-3 -21L-2 -29L2 -21ZM6 -18L14 -25L10 -16ZM14 -10L23 -14L18 -6Z','silver',ink,1.8);
    }
    if (metal) art += line('M-12 -11L-6 -12M-4 -13L2 -13M5 -11L10 -10M11 -9L16 -5',ink,1.5)+dot(1,2,8,'cyan',ink,2.2)+dot(1,2,5.8,'white');
    return art;
  }
  function fingers(fill,kind) {
    if (kind==='web' || kind==='sign') {
      return path('M-11 8L-19 -2Q-22 -6-19 -8Q-15 -10 -10 -3L-11 -18Q-11 -23 -8 -23Q-5 -23 -4 -18L-3 -7L8 -5L14 -17Q16 -21 19 -19Q22 -17 19 -12L13 5Q8 12 2 12Z',fill)
        +paint('M-10 5Q0 7 10 2L18 -15L12 4L7 9L0 11L-9 7Z',tone(fill))
        +path('M-5 -3Q-5 -10 0 -8L4 -2Q4 3 0 4Q-4 4-5 -3Z',fill,ink,2)
        +path('M2 -4Q2 -9 7 -7L10 -2Q10 3 6 3Q2 3 2 -4Z',fill,ink,2)
        +line('M-9 -18L-7 -12M15 -13L17 -16',tone(fill,.51),2);
    }
    return path('M-10 5L-10 -1L-14 -16Q-15 -20 -11 -20L-5 -9L-4 -18Q-4 -22 0 -22L2 -9L10 -6L11 5L4 11L-6 10Z',fill)
      + paint('M-7 4L8 -5L10 5L4 10L-6 9Z',tone(fill))
      + line('M-5 -8L3 -2L8 -4M2 -8L6 -3',ink,1.8);
  }

  function spiderShape(fill) {
    return place(0,21,mirror(paint('M0 0L7 -5L10 -13L10 -5L6 0L14 -6L18 -8L15 -3L6 2L15 3L17 9L13 6L5 5L10 10L10 17L7 11L0 7Z',fill))
      + dot(0,-3,3.3,fill)+oval(0,4,3.9,7,fill));
  }
  function chest(k) {
    const {id,top,trim:c} = k;
    switch(k.chest) {
      case 'spider': return (id===44 ?
        mirror(path('M-22 14L-7 26L-5 39L-19 43L-18 33Z','blue',ink,1.9))
        + line('M0 7V40M-16 8L0 19L16 8M-17 16L-9 17L-4 10M17 16L9 17L4 10M-12 21Q0 34 12 21M-5 34Q0 39 5 34',ink,1.05) : '')
        + spiderShape(c);
      case 'shell': return mirror(path('M-27 11L-19 6L-11 11L0 15L-9 22L-21 20L-25 15Z',tone(top,.13),ink,1.9)
        + path('M-19 22L-10 25L-4 36L-16 34Z',c,ink,1.8)
        + paint('M-22 10L-17 8L-8 14L-19 12Z','white')
        + line('M-16 38L-2 41M-14 33L-3 36',ink,1.7))
        + (id===1 ? path('M-11 14H11V30H-11Z','bronze',ink,2)+dot(0,22,6,'gold',ink,2)
        : id===114 ? path('M-13 17L-7 12L8 12L14 19L0 31Z','gold',ink,2.7)+paint('M-9 18L-5 15H6L9 18L0 27Z','white')+line('M-7 18L-5 16H5L7 18','ice',2.8)
        : dot(0,21,11,c,ink,2.6)+dot(0,21,7,'cyan',ink,1.8)+dot(0,21,4.5,'white'));
      case 'captain':
      case 'agent': return path('M-19 25L0 28L19 25L16 42H-16Z','white',ink,2)
        + paint('M-4 28H4V42H-4ZM-17 27L-11 28L-10 42H-16ZM17 27L11 28L10 42H16Z','red')
        + mirror(path('M-19 5L-24 11L-18 24L-14 20Z',id===6?'leather':'graphite',ink,1.6))
        + rosette(0,17,13,5.4,5,'white',ink,1.5);
      case 'thor': return mirror(repeat(3,i=>dot(-15+i*2,10+i*11,6-i*.45,'silver',ink,1.8)
        + dot(-16+i*2,8+i*11,2.3,'white')))+line('M0 12V35','slate',2);
      case 'claw': return mirror(path('M-22 7L-16 12L-15 21L-11 16L-7 17L-4 24L0 16L0 12L-13 7Z',c,ink,1.8)
        +line('M-21 19L-10 29L-10 34M-17 27L-13 31',id===97?'ice':'violet',1.9))
        + path('M-4 14L0 16L4 14L0 27Z','white',ink,1.5);
      case 'tiger': return mirror(paint('M-23 8L-6 21L-21 17ZM-21 20L-6 30L-17 28ZM-18 30L-5 37L-16 36Z',ink))
        + line('M0 9V32','orange',1.5);
      case 'fitness': return mirror(paint('M-21 5L-15 4L-7 21L-13 32L-4 41L-16 40L-17 30L-11 20Z','white'))
        + path('M-12 7L0 15L12 7L8 21L0 28L-8 21Z','white',ink,1.7)
        + paint('M-7 17L0 20L7 17L0 24Z',top);
      case 'witch': return mirror(path('M-24 7L-18 20L-9 26L-6 36L0 42L0 20L-10 9Z','wine',ink,1.5))
        + path('M-11 12L0 17L11 12L7 22L0 33L-7 22Z','red',ink,2)
        + path('M-3 12L0 8L3 12L0 17Z','pink',ink,1.3);
      case 'ant': return mirror(path('M-23 7L-14 10L-3 20L-14 28L-17 40L-19 29L-10 20Z','black',ink,1.4)
        +line('M-24 8L-10 19L-17 28','silver',2))
        + path('M0 12L4 20L0 31L-4 20Z','silver',ink,1.9)+dot(0,20,3,'red',ink,1.8);
      case 'wasp': return mirror(paint('M-24 10L-18 5L0 18L0 24L-15 17L-14 27L0 33L0 40L-18 32Z',c))
        +line('M0 9V38',ink,2)+dot(0,14,4,'gold',ink,2);
      case 'archer': return path('M-23 7L0 26L23 7L18 22L0 36L-18 22Z',c,ink,1.9)
        + path('M-20 34L18 4L22 9L-16 39Z','leather',ink,1.5)
        + line('M-8 26L0 20',tone(c,.6),2.3);
      case 'eye': return mirror(path('M-23 3L0 15L-8 32L-16 33L-6 21L-16 17Z','blue',ink,1.8))
        +line('M-16 5L0 18L16 5','gold',3)
        +dot(0,20,9,'gold',ink,2.5)+path('M-7 20Q0 12 7 20Q0 28-7 20Z','green',ink,1.5)+dot(0,19,2.5,'lime');
      case 'devil': return repeat(2,i=>place(i*9-8,18+i*3,path('M-4 -7H0Q8 -7 7 0Q7 7 0 7H-4ZM-1 -4V4Q4 4 4 0Q4 -4-1 -4Z','wine',ink,1.3).replace('<path','<path fill-rule="evenodd"')))+line('M-12 30L-3 34L13 26','wine',2.8);
      case 'spy': return mirror(path('M-22 5L-17 7L-10 35L-16 39Z',tone(top,.25),ink,1.6))
        +line('M0 14V40',tone(top,.47),1.7)+path('M-8 6L0 19L8 6Z',id===92?'leafy':id===96?'blue':id===112?'blue':'skin',ink,1.7)
        +line('M-19 16L-12 18M19 16L12 18',c,2.4);
      case 'muscle': return mirror(line('M-21 13Q-17 20-3 18L-1 14M-14 25Q-7 22-3 25M-12 31Q-7 28-3 31',tone(top,-.63),2)
        + paint('M-21 8L-6 8L-3 13L-14 10L-18 14Z',tone(top,.28)))
        + (id===95 ? mirror(line('M-16 5L-9 15L-6 12L-7 21L-15 20',c,3)) : '');
      case 'rock': return line('M-23 10L-14 17L-6 10L5 13L11 6M-6 10L-3 2M-14 17L-14 25L-19 28M-14 25L-6 28L0 21L-3 12M0 21L10 23L14 13L23 12M10 23L13 32L18 30M13 32L5 36L-5 34L-6 28M4 36L3 40','leather',1.8)
        +paint('M-10 17L-6 12L-4 17L-8 15ZM5 24L9 27L9 31Z','gold');
      case 'four': return dot(0,19,12,'white',ink,2.1)+path('M3 10L-8 22H1V27H5V22H8V19H5V10ZM1 15V19H-3Z','navy','navy',1.2).replace('<path','<path fill-rule="evenodd"');
      case 'britain': return mirror(line('M-22 9L18 33','white',7)+line('M-22 9L18 33','red',3))
        +line('M0 9V38M-18 20H18','white',10)+line('M0 9V38M-18 20H18','red',5);
      case 'tie': return path('M-12 4H12L0 36Z','white',ink,1.7)+path('M-5 6L-2 13L-4 25L0 31L4 25L2 13L5 6Z',id===104?'wine':'navy',ink,1.4)
        +mirror(path('M-19 7L-8 2L0 37L-16 18L-10 15Z',tone(top,.18),ink,1.75))+dot(-12,25,2,c);
      case 'speed':
      case 'bolt': return path('M7 5L-15 24H-2L-11 38L16 17H3L15 5Z',c,ink,1.8);
      case 'stripe': return repeat(3,i=>line(`M-${20-i} ${13+i*9}Q0 ${16+i*9} ${20-i} ${13+i*9}`,tone(top,-.56),4));
      case 'jacket': return path('M-11 7L-7 40H7L12 7Z',id===113?'black':'silver',ink,2)
        +mirror(path('M-21 8L-12 5L-6 37L-17 19L-13 16Z',tone(top,.23),ink,1.5)+line('M-18 28L-11 26',ink,2))
        +(id===113 ? mirror(repeat(3,i=>dot(-19+i,9+i*6,1.8,'silver'))) : '');
      case 'xmen': return path('M-18 39L14 5L22 9L-14 42Z',c,ink,1.9)+xBadge(9,13,8);
      case 'titan': return mirror(path('M-26 8L-17 4L0 14L0 24L-13 18L-21 22Z',c,ink,2)
        +path('M-18 30L-13 23L-7 37L-16 35Z',c,ink,2))+rosette(0,16,9,5,4,'gold',ink,1.6);
      case 'vest':
      case 'sheriff':
      case 'knight':
      case 'guard':
      case 'strong':
      case 'ares': return mirror(path('M-22 7L-15 3L-8 26L-12 38L-17 35L-15 26Z',k.chest==='strong'?'brown':c,ink,1.7)
        +line('M-20 12L-12 13M-18 22L-10 23',ink,1.7))
        +(k.chest==='sheriff'?rosette(-12,15,8,4,6,'gold',ink,1.5):k.chest==='guard'?repeat(3,i=>line(`M-10 ${12+i*5}L0 ${17+i*5}L10 ${12+i*5}`,c,2.5))
          : k.chest==='knight'?path('M-8 10H8V22L0 31L-8 22Z',c,ink,2)+paint('M0 11L4 22L0 18L-4 23Z','black'):'');
      case 'doom': return line('M-15 12H15','gold',2.6)+mirror(dot(-15,12,6,'gold',ink,2)+dot(-17,10,2,'white'))+line('M0 13L-5 31',tone(top,-.58),2);
      case 'circuit': return mirror(path('M-21 9L0 16L0 24L-9 29L-18 25L-11 22Z',tone(top,.4),ink,1.7))+dot(0,19,5,c,ink,1.9);
      case 'ray':
      case 'bird':
      case 'colossus':
      case 'fox':
      case 'ninja':
      case 'sentry':
      case 'falcon':
      case 'storm':
      case 'magnet':
      case 'goth': return mirror(path('M-22 10L-16 5L0 20L0 36L-18 21L-9 21Z',c,ink,1.7))+
        (k.chest==='storm'?xBadge(0,16,7):dot(0,16,4,top,ink,1.8));
      case 'moon': return path('M5 7Q-19 13-8 28Q0 36 10 25Q-5 27 5 7Z','silver',ink,2);
      case 'fire':
      case 'chrome':
      case 'stars': return mirror(paint('M-23 10L-14 5L-9 14L-19 11ZM-14 23L-5 32L-8 24L-6 20Z',tone(top,.55)))
        +(k.has('cosmic') ? gleam(-12,13,7)+gleam(4,26,6)+dot(12,15,2,'white'):'');
      case 'havok': return repeat(3,i=>dot(0,21,13-i*4,'none',c,1.9))+dot(0,21,2,'white');
      case 'trick':
      case 'leaf':
      case 'gem': return mirror(path('M-23 7L0 12L0 17L-15 14L-20 28Z',c,ink,1.6))+path('M0 9L8 19L0 31L-8 19Z',c,ink,2.1)+paint('M0 11L-5 19L0 19Z','white');
      case 'phoenix':
      case 'hawk':
      case 'night': return mirror(path('M-24 8L-10 15L-2 13L0 25L-8 22L-13 24L-10 19Z',c,ink,1.8))+path('M0 30L-6 18L-2 8L2 13L5 9L6 17Z',c,ink,1.4);
      case 'atom':
      case 'sound':
      case 'triple': return mirror(line('M-22 10L0 30',c,4))+repeat(3,i=>dot((i-1)*8,17+Math.abs(i-1)*4,5,c,ink,1.6));
      case 'heart': return path('M0 31L-10 20Q-15 11-8 9Q-4 8 0 13Q6 6 10 10Q15 14 10 20Z','red','gold',2.6);
      case 'cat': return path('M-12 7L0 15L12 7L0 28Z',c,ink,1.8)+dot(0,13,3,'gold',ink,1.4);
      case 'wood': return line('M-16 7L-12 21L-14 27L-11 37M-7 6L-3 14L-6 21L-3 29L-3 40M16 8L11 16L14 25L10 36M6 6L4 26L7 30L3 38','leather',3.1)
        +paint('M-2 11Q-20 0-15 10Q-5 15-2 11M7 25Q20 16 16 25Q14 29 7 25Z','leafy');
      case 'tee': return path('M-14 6Q0 23 14 6L9 5Q0 14-9 5Z',tone(top,-.48),ink,1.3)+line('M-15 29L-4 32',tone(top,-.46),2);
      case 'dragon':
      case 'kungfu': return line('M-15 8L12 34M15 8L-2 22',c,4)
        + (id===75?mirror(paint('M0 31Q-14 20-15 11L-8 16L-2 12L-4 20L0 18Z',ink)):'');
      case 'wonder': return path('M-19 8L-12 9L-7 20L0 9L7 20L12 9L19 8L8 33L0 23L-8 33Z',c,ink,1.6);
      case 'goblin': return path('M-13 6L0 13L13 6L10 19L0 14L-11 22Z','green',ink,1.6);
      case 'sun': case 'captainStar': case 'nova': return rosette(0,20,14,5,8,c,ink,1.8)+line('M-20 14L-9 18M20 14L9 18',c,2.7);
      default: return '';
    }
  }
  function xBadge(x,y,r) {
    return dot(x,y,r,'red',ink,2)+line(`M${x-r*.55} ${y-r*.55}l${r*1.1} ${r*1.1} M${x+r*.55} ${y-r*.55}l${-r*1.1} ${r*1.1}`,ink,2.5);
  }
  
  function torso(k) {
    const t = k.top, b = k.pants;
    const suitShape = k.has('mass')?
      'M-28 7Q-21 1-9 2L9 2Q23 1 28 8L24 24L18 33L17 44Q0 49-17 44L-18 33L-24 24Z':
      'M-27 9Q-22 2-8 2L8 2Q22 2 27 9L21 23L16 34L17 44Q0 49-17 44L-16 34L-21 23Z';
    let art = path('M-17 38H17L21 51Q13 54 5 55Q0 59-6 55Q-17 54-21 51Z',b,ink,3)
      + paint('M-16 45L3 51L16 47L15 52L0 56L-14 53Z',tone(b))
      + path(suitShape,t,ink,3.1)
      + paint('M-24 9Q-18 3 -9 4L-13 9L-20 16Z',tone(t,.44))
      + paint('M20 7L25 10L18 23L14 34L15 45H-16L-15 38L6 34L17 20Z',tone(t))
      + line('M-17 23L-9 27M17 23L10 27',tone(t,-.55),1.5)
      + chest(k);
    if (k.has('pads') || k.has('metal') && !k.has('winter')) {
      const pad = k.id===61?'blue':k.id===102?'purple':t;
      art += mirror(path('M-18 5Q-23 -4-34 10L-32 18L-25 16L-19 11Z',pad,ink,2.5)
        + paint('M-31 10L-27 6L-22 5L-29 11Z',tone(pad,.66)));
    }
    if (k.has('mass') && k.has('bare') || ['wood','chrome','stars','fire'].includes(k.chest)) return art;
    const belt = k.has('sash') ? (k.id===80?'gold':k.id===75?'yellow':k.id===106?'gold':'red') :
      k.id===61?'red':k.id===6?'leather':k.id===2||k.id===51?'gold':k.has('widow')?'gold':k.chest==='claw'?'graphite':k.has('spider')?'red':tone(t,-.6);
    art += path('M-18 37Q0 42 18 37L18 45Q0 50-18 45Z',belt,ink,2.5);
    if (k.has('sash')) {
      art += path('M-18 37Q-24 50-42 49L-35 53L-40 59Q-19 55-15 43Z',belt,ink,2.5)
        + line('M-16 39Q0 46 16 40',tone(belt,.53),1.7);
    }
    if (k.id===61 || k.id===103 || k.id===107) return art + xBadge(0,43,7);
    if (k.has('spider') || k.id===15) return art + (k.id===15 ? path('M-6 37H6V48H-6Z',ink,ink,1.6)+paint('M-4 39H4L-4 46H4Z','red'):'');
    if (k.chest==='spy'||k.id===6||k.action==='weapons') art += mirror(path('M-17 37H-8V47L-16 46Z',belt,ink,1.7)+line('M-16 41H-10',tone(belt,.4),1.4));
    return art + (k.has('atom')?dot(0,43,7,'silver',ink,2.4)+dot(0,43,4,'red',ink,1.4):
      path('M-6 38H6V47H-6Z',k.trim,ink,2)+paint('M-5 39H3L-5 43Z',tone(k.trim,.52)));
  }

  // 道具均以握点为原点，和握拳的手共用关节变换。
  function shield(k) {
    const rim = k.id===39?'black':'red';
    if (k.id===120) {
      return path('M-34 -31Q0 -39 34 -31L32 9Q24 33 0 43Q-26 30-32 9Z','silver',ink,4)
        +path('M-29 -27Q0 -35 29 -27L27 8Q21 29 0 36Q-23 26-27 8Z','white',ink,2)
        +paint('M-25 -9L-14 -9L-12 29L-23 18Z M-5 -7H5V33L0 36L-5 33Z M14 -8H25L22 17L12 29Z','red')
        +path('M-28 -27Q0 -34 28 -27V0H-28Z','blue',ink,2)
        +repeat(3,i=>rosette((i-1)*17,-14,8,3.5,5,'white','none'));
    }
    return dot(0,0,44,'silver',ink,4)+dot(0,-1,42,rim,ink,1.8)
      +dot(0,-1,34,'white',ink,1.6)+dot(0,-1,27,rim,ink,1.6)+dot(0,-1,20,k.id===39?'graphite':'blue',ink,2)
      +rosette(0,-1,18,7.8,5,'white',ink,1.7)
      +opacity(.16,paint('M-39 9Q13 32 38 -15Q47 18 15 37Q-22 52-39 9Z',ink))
      +opacity(.28,paint('M-39 -10Q-24 -47 12 -40L-36 2Z M-34 10L19 -38L23 -35Z','white'))
      +gleam(-29,-25,7);
  }
  function hammer() {
    return path('M-5 -26H5V19L1 24L-6 20Z','brown',ink,3)
      +line('M-5 -16L5 -21 M-5 -8L5 -13 M-5 2L5 -3 M-5 10L5 5M-5 18L5 13','gold',2.3)
      +line('M1 21Q20 34 8 44Q-8 47-3 23',ink,5)+line('M1 21Q20 34 8 44Q-8 47-3 23','brown',2.1)
      +path('M-28 -42L-22 -48H23L29 -43V-24L23 -18H-22L-28 -23Z','steel',ink,3.6)
      +path('M-28 -42L-15 -39V-21L-27 -24Z','slate',ink,1.9)
      +path('M-16 -40H24V-23H-16Z','silver',ink,1.9)
      +paint('M-24 -43L-21 -46H22L26 -43L-16 -41Z','white')
      +paint('M-14 -38H0L-13 -25ZM5 -38H10L-4 -25H-9Z','white')
      +line('M16 -37L21 -32L16 -27L12 -32Z','slate',1.4)
      +gleam(23,-44,7);
  }
  function sword(kind) {
    if (kind==='axe') {
      return path('M-4 -47H4V25L-4 29Z','brown',ink,3)
        + mirror(path('M0 -39Q17 -36 24 -49Q34 -35 24 -15Q18 -27 0 -26Z','slate',ink,3)
          +paint('M24 -45Q30 -34 24 -19L19 -25L22 -31L18 -38Z','silver'))
        +path('M-6 -37L0 -45L6 -37V-26L0 -22L-6 -26Z','gold',ink,2);
    }
    if (kind==='knife') {
      return path('M-5 -14V-30L0 -47L6 -30V-14Z','silver',ink,2.5)
        +paint('M0 -40L4 -27V-15H0Z','white')+line('M0 -17V16',ink,7)+line('M-10 -14H10',ink,5);
    }
    const blade = kind==='saber'?
      path('M-4 -13Q-9 -47 5 -91Q3 -55 6 -13Z','silver',ink,3.2) + paint('M0 -14L0 -45L2 -55L4 -14Z','white'):
      path('M-6 -16L-5 -74L0 -94L6 -74L6 -16Z','silver',ink,3.1)+paint('M1 -18L1 -84L4 -72L4 -18Z','white');
    return blade + path('M-4 -19H4V18L-4 20Z','brown')+dot(0,18,5,'gold',ink,2.3)
      +path('M-17 -21L-6 -19L0 -23L6 -19L17 -21L14 -14H-14Z','gold',ink,2.7)
      +dot(0,-17,3,'red',ink,1.5)+gleam(4,-68,6);
  }
  function pole(k) {
    let cap;
    if (k.id===98) {
      cap = path('M0 -96L-9 -67L0 -58L10 -67Z','silver',ink,2.7)+paint('M0 -90L7 -68L0 -63Z','white');
    } else if (k.id===126) {
      cap = path('M-7 -80H7L3 -68H16V-59H3V-47H-3V-59H-16V-68H-3Z','silver',ink,3)
        +dot(0,-65,6,'rose',ink,2)+gleam(-2,-67,4);
    } else {
      cap = path('M-4 -56Q-21 -68-6 -84Q-11 -66 2 -70Q13 -74 16 -92Q24 -66 4 -57Z','gold',ink,3)
        +dot(0,-70,6,'cyan',ink,2)+gleam(-1,-71,4);
    }
    return path('M-3 -64H3L2 87H-2Z',k.id===100?'gold':'steel',ink,2.7)
      +line('M0 -45V-16','white',1.5)+cap;
  }
  function blaster(k) {
    const b = k.id===91;
    return path('M-10 -10L-5 -20H23L29 -16V-7L2 -6L-3 8L-12 6Z',b?'silver':'graphite',ink,3)
      +path('M9 -20H28V-9H9Z',b?'steel':'slate',ink,1.7)
      +line('M3 -19V-7M-6 -18L-8 -11',ink,1.8)
      +line('M13 -16H25',b?'cyan':'white',2.1)+dot(-3,-13,3,b?'red':'gold',ink,1.4);
  }
  function machine() {
    return path('M-74 -15L-62 -23L-35 -19L-28 -28H-8L-2 -20H27L37 -17V1L28 5H-4L-10 17L-25 13L-22 2L-61 5L-75 -2Z','graphite',ink,3.5)
      +path('M-71 -14H-51V1H-69Z','orange',ink,2.4)
      +path('M-46 -19H-16V2H-46Z','steel',ink,2.2)
      +path('M-32 -32H-8V-22H-32Z','slate',ink,2.6)
      +line('M-26 -30H-12M-40 -14H-23','ice',2)
      +path('M-13 -18L21 -19V1L-13 2Z','black',ink,2.5)
      +repeat(4,i=>line(`M${i*6-9} -14L${i*6-7} -4`,'cyan',2.6))
      +path('M22 -22L35 -19V3L22 5Z','orange',ink,2.6)
      +oval(34,-8,6,11,'black',ink,2.4)+oval(35,-8,3,6,'cyan');
  }
  function bowString(live) {
    const art=strokeTwo('M147 40L76 110L147 178','white',1.3);
    return live?wrap('hp-string',art):art;
  }
  function bow(k,a) {
    const arc = 'M148 38Q146 55 156 66Q168 74 161 109Q168 140 156 153Q146 163 148 180';
    const shaft = line('M64 110H183',ink,5.6)+line('M64 109H179','silver',1.7);
    const arrow=shaft+path('M57 102L76 109L57 117L60 110Z','purple',ink,2.2)
      +path('M174 102L194 110L174 118L178 110Z','silver',ink,2.6)
      +paint('M178 104L190 110H181Z','white')+gleam(183,107,5);
    return line(arc,ink,8.3)+line(arc,k.id===121?'purple':'lilac',4.4)
      +line('M154 62L161 77M155 158L161 144','silver',3)
      +(a?wrap('hp-arrow',arrow):arrow);
  }
  function orbit(r,fill) {
    return repeat(3,i=>rotation(0,0,i*60,oval(0,0,r,r*.4,'none',fill,1.7)));
  }
  function rune(a) {
    const spokes = repeat(12,i=>{
      const t=i*Math.PI/6;
      const l=i%3?22:19;
      return `M${round(25*Math.cos(t))} ${round(25*Math.sin(t))}L${round(l*Math.cos(t))} ${round(l*Math.sin(t))}`;
    });
    return dot(0,0,34,'#b93a12','#67221d',2)
      +dot(0,0,32,'none','gold',3.1)+dot(0,0,28,'none','orange',1.4)
      +dot(0,0,18,'fire','gold',1.8)
      + spin(a, line(spokes,'yellow',2.3)
        +path('M-11 -11H11V11H-11ZM0 -16L16 0L0 16L-16 0Z','none','yellow',1.6)
        +path('M-24 -5L-16 -20L4 -25L21 -14L24 6L15 20L-5 25L-21 14Z','none','orange',1.6))
      +dot(0,0,7,'orange','white',1.6)+gleam(0,0,6)+gleam(-23,-24,8)
      +paint('M-40 5L-33 1L-38 -7ZM39 -8L42 -2L36 -5ZM20 32L29 31L21 38Z','yellow');
  }
  function talons() {
    return repeat(3,i=>rotation(0,0,(i-1)*6,place((i-1)*8,0,
      path('M-3 -7L-3 -51Q-3 -64 2 -70L3 -9Z','silver',ink,2.6)
      +paint('M0 -11V-58L1 -61V-13Z','white'))))
      +gleam(9,-45,6);
  }
  function energy(hand,k,a) {
    const hue = {chaos:'rose',light:'cyan',orb:'sky',spirit:'lime',flare:'gold',steel:'lilac',quake:'ice'}[hand];
    const border = {chaos:'wine',light:'blue',orb:'ocean',spirit:'green',flare:'fire',steel:'purple',quake:'violet'}[hand];
    if (hand==='rune') return rune(a);
    if (!hue) return '';
    if (hand==='chaos') {
      return pulse(a,opacity(.65,dot(1,-6,17,'scarlet')+dot(0,-7,12,hue))
        +path('M-17 -2C-21 -26 -6 -13 -14 -34C-4 -28 -4 -23 -4 -16C10 -22 6 -34 12 -36C9 -16 29 -26 15 -4L9 1Z',hue,border,2)
        +path('M-11 -6Q-13 -17-5 -11L2 -23L3 -13L10 -15L9 -4Z','pink','none')
        +gleam(1,-8,10)+gleam(-18,-16,5)+gleam(18,-24,6,'pink'));
    }
    if (hand==='orb' || hand==='steel' || hand==='quake') {
      return pulse(a,opacity(.22,dot(0,0,23,hue))+dot(0,0,23,'none',border,2)
        +dot(0,0,21,'none',hue,2.2)
        +(hand==='steel'?orbit(21,hue):line('M-18 1A18 18 0 0 1 -4 -18M14 9L8 14','white',2.8))
        +gleam(-16,-13,5));
    }
    return pulse(a,rosette(0,-5,24,13,9,hue,border,2,16)+dot(0,-5,11,tone(hue,.34))
      +gleam(0,-5,12)+gleam(-19,-20,6,hue)+gleam(17,10,5,hue));
  }
  function weaponBehind(k,which,side) {
    switch (which) {
      case 'hammer': return place(0,0,hammer(),12);
      case 'axe': return place(0,0,sword(which),14);
      case 'sword': case 'saber': return place(0,0,sword(which),15);
      case 'knife': return place(0,0,sword(which),side?22:-21);
      case 'staff': case 'spear': return place(0,0,pole(k),6);
      case 'gun': case 'blaster': return place(0,0,blaster(k),side?-10:10,side?1:-1,1);
      case 'club': return place(0,0,
        path('M-4 -58H4V18H-4Z',k.id===84?'red':'silver',ink,3)
        +path('M-4 -59H4V-51H-4ZM-4 14H4V19H-4Z','silver',ink,2.2)
        +line('M-1 -49V-17','white',1.6),side?23:-21);
      case 'tablet': return place(9,-11,path('M-13 -14H13V18H-13Z','graphite',ink,2.5)
        +paint('M-10 -11H10V12H-10Z','sky')+line('M-7 5L1 -3L2 1L7 -6','white',1.5)+dot(0,15,1.2,'white'),13);
      case 'crescent': return path('M-14 4Q-38 -22 2 -34Q-20 -20-6 0Z','silver',ink,2);
      case 'chain': return line('M0 2C-40 -23 5 -48 -16 -85',ink,5)
        +repeat(6,i=>oval(-16,-12-i*11,5,8,'none','silver',2));
      default: return '';
    }
  }
  function handArt(k,pose,side,a) {
    const which=k.hands[side], [,,x,y,deg] = pose.arms[side];
    const wear=k.has('winter')&&side?'silver':k.glove;
    const front = which==='shield' || which==='rune';
    const openHand=['claw','beam','open','chaos','orb','light','spirit','steel','quake','flare','twig'].includes(which);
    const size=(k.has('mass')?1.2:k.has('light') ? .92 : 1) * (which==='stones'?1.32:which==='smash'?1.43:which==='beam'?1.26:which==='claw'?1.08:1);
    let hand = openHand ? palm(wear,which) : ['web','sign','finger'].includes(which)?fingers(wear,which):fist(wear);
    if (which==='stones') hand+=repeat(5,i=>dot(i*4.5-9,-5,2.3,['red','cyan','violet','lime','orange'][i],ink,1))+dot(1,4,3.4,'yellow',ink,1.5);
    if (which==='smash' && k.id===3) hand+=line('M-8 7L-2 9L6 7',tone(wear,-.5),1.2);
    if (which==='sand') hand=place(-3,0,fist('sand')+paint('M-8 -2L-7 -5L-4 -3ZM5 4L8 2L7 5Z','brown'),0,1.6);
    if (which==='talon') hand+=talons();
    if (which==='beam') hand+=pulse(a,gleam(1,1,15)+gleam(12,-9,5,'cyan'));
    if (which==='twig') hand+=path('M-2 -14Q-16 -28-8 -30Q-3 -28-2 -14ZM3 -11Q3 -28 15 -24Q13 -15 3 -11Z','leafy',ink,2);
    if (which==='pumpkin') hand+=path('M-13 -4Q-12 -25 0 -23Q15 -25 15 -7Q15 4 2 6Q-13 7-13 -4Z','orange',ink,2.5)
      +paint('M-9 -15L-2 -11L-7 -9ZM10 -15L2 -11L8 -9ZM-10 -6L-2 -3L1 -5L4 -3L10 -7Q3 6-10 -6Z',ink);
    if (which==='cannon') hand=machine();
    let weapon = weaponBehind(k,which,side);
    let palmArt = place(0,0,hand,which==='cannon'?-7:deg,side?size:-size,size);
    let cover = which==='shield'?place(-2,0,shield(k),-9,.94,1):energy(which,k,a);
    if (a) {
      if (which==='shield') cover=wrap('hp-disc',cover);
      if (which==='club') weapon=wrap('hp-twirl',weapon,`--hp-turn:${side?-32:32}deg`);
      if (which==='nock') palmArt=wrap('hp-release',palmArt);
      // 只切换空手的一边。有盾、弓、锤等装备时始终握住道具。
      if (which==='fist' && side===k.hands.indexOf('fist') && y<155) {
        palmArt=wrap('hp-fist',palmArt)+wrap('hp-hi',place(0,0,palm(wear,'open'),0,side ? .79 : -.79,.79),'display:none');
      }
    }
    return place(x,y,weapon+(front?'':palmArt)+cover);
  }
  function arm(k,pose,side,start) {
    const [x,y,hx,hy] = pose.arms[side], elbow = [x,y], wrist=[hx,hy];
    if (k.id===37) {
      const [sx,sy]=start;
      const d=side?`M${sx} ${sy}C175 13 202 111 ${hx} ${hy}`:`M${sx} ${sy}C26 195 5 122 ${hx} ${hy}`;
      return strokeTwo(d,'blue',18)+line(d,'navy',6)+place(hx,hy,path('M-11 -11H10V11H-11Z','black',ink,2.2));
    }
    const metalArm = k.has('winter') && side;
    const upper = metalArm?'silver':k.arm;
    const lower = metalArm?'steel':k.glove;
    const r = k.thick;
    const deg = round(Math.atan2(x-hx,hy-y)*180/Math.PI);
    let art = segment(start,elbow,10.9*r,8.4*r,upper,'upper',k)
      +segment(elbow,wrist,10.7*r,7.8*r,lower,'lower',k);
    if (k.has('bracer') || k.has('widow') || k.has('fur') || k.has('metal') || k.chest==='captain') {
      const material=k.has('bracer')?k.trim:k.has('widow')?'gold':k.glove;
      const type=k.has('widow')?'widow':k.has('bracer')?'bracer':k.has('fur')?'fur':'band';
      art+=cuff(round(x*.37+hx*.63), round(y*.37+hy*.63), deg, material,type,r);
    }
    if (metalArm) art+=rosette(round((start[0]+x)*.5),round((start[1]+y)*.5),8,3.6,5,'red',ink,1.1);
    return art;
  }

  function cloak(k,neck) {
    const [x,y] = neck, c=k.cape, edge = k.id===80?'gold':tone(c,-.15);
    const bottom=round(Math.min(205-y,108));
    let cloth=path(`M-25 9Q-40 19-46 43T-83 74Q-49 74-38 ${bottom}Q-25 86 0 98Q15 82 39 99Q45 79 78 75Q43 61 39 40L24 8Z`,tone(c,-.42),ink,3.7)
      +path('M-24 5Q-41 14-44 39T-79 71Q-65 66-50 79Q-21 68-14 28Z',c,ink,2.6)
      +paint('M-37 36Q-44 59-62 68Q-44 65-34 53Z',tone(c,.44))
      +path('M21 8Q45 13 45 41Q48 59 77 75Q62 73 43 83L24 60Z',c,ink,2.7)
      +paint('M33 29Q43 64 61 73L44 76L36 58Z',tone(c,-.28))
      +line('M-70 70Q-59 71-50 77M48 79L68 74',edge,2.6);
    if ([13,68,80,100,102,108].includes(k.id)) {
      cloth += mirror(path('M-21 7L-47 -15L-56 -41Q-29 -39-2 -23L0 16Z',c,ink,3.3)
        +path('M-25 4L-47 -21L-53 -38L-39 -30L-23 -10Z',tone(c,-.42),edge,2.8));
    }
    return place(x,y,cloth);
  }
  function wings(k,neck,a) {
    const [x,y]=neck;
    let set='';
    if (k.has('bee')) set = path('M-6 3Q-30 -48-73 -61Q-99 -68-84 -33Q-74 -9-18 8Z','#bff7ff',ink,3.1)
      +paint('M-84 -48Q-74 -23-28 -7Q-74 -14-84 -48Z','#70cbea')
      +line('M-23 0Q-59 -18-79 -53M-62 -32L-53 -48M-70 -42L-83 -39','#599dbc',2)
      +paint('M-78 -58Q-63 -59-47 -44L-69 -51Z','white')
      +path('M-13 6Q-60 -21-83 10Q-92 33-57 26L-16 10Z','#a9eefa',ink,3)
      +line('M-29 8L-75 18','#599dbc',2.2)+gleam(-69,-48,7);
    else if (k.has('hawk')) set = path('M-14 12Q-27 -23-45 -26L-90 -48L-84 -22L-75 -24L-81 -10L-69 -12L-72 4L-59 -1L-59 15L-44 12L-34 24Z','red',ink,3.4)
      +paint('M-83 -39L-42 -21L-28 4L-49 -12L-71 -16Z','white')
      +line('M-76 -25L-54 -14M-66 -9L-49 -5M-56 0L-46 5',ink,2);
    else if (k.has('dragon')) set = path('M-17 21Q-25 -33-69 -41L-85 -38L-74 -32L-87 -17L-72 -16L-76 11Q-46 -4-34 29Z','forest',ink,3.5)
      +line('M-67 -35L-48 -13L-72 5M-48 -13L-57 -30','leafy',3);
    else if (k.has('flameWings')) set = path('M-12 25Q-28 -27-56 -26L-64 -43L-65 -26L-90 -46L-81 -21L-90 -28L-75 0L-83 -4Q-64 31-19 35Z','fire','wine',3)
      +paint('M-15 21L-48 -9L-51 -22L-58 -9L-72 -19L-68 3L-75 -1L-56 18Z','yellow');
    else if (k.has('glide')) set = path('M-8 22Q-30 18-71 2L-87 -7L-74 24L-60 21L-57 44Q-39 27-24 72Z',k.top,ink,3.4)
      +path('M-80 1L-69 19L-62 16L-48 32L-41 20Z',k.trim,ink,1.6)+line('M-35 38L-28 55',k.trim,2);
    else if (k.has('webWing')) set = path('M-18 7L-68 -1Q-61 23-26 48Z','white',ink,2.8)+line('M-18 10L-53 11M-19 10L-43 23M-19 10L-31 37','graphite',1.6);
    return set ? place(x,y+14,a?wrap(k.has('bee')?'hp-wings':'hp-glide',mirror(set)):mirror(set)):'';
  }
  function strokeTwo(d,fill,weight=4) {
    return line(d,ink,weight+3)+line(d,fill,weight);
  }
  function mechanicalTentacles() {
    const pair = strokeTwo('M-13 119Q-84 130-74 74Q-72 54-62 53M-12 134Q-77 110-79 151Q-82 163-65 176','steel',8)
      + line('M-13 119Q-84 130-74 74Q-72 54-62 53M-12 134Q-77 110-79 151Q-82 163-65 176','graphite',8).replace('<path','<path stroke-dasharray=".1 11"')
      +place(-63,53,path('M-10 -5L-8 -22L6 -25L-1 -17L0 -9L9 -12L12 -21L16 -8L10 -2L-2 5Z','silver',ink,3))
      +place(-64,175,path('M-9 0L0 -8L13 0L6 14L2 9L-5 11L-5 18L-13 12Z','silver',ink,3));
    return place(100,0,mirror(pair));
  }
  function boardBase(id) {
    const shape = id===109?path('M6 200Q31 193 105 179L172 165Q199 161 185 173Q158 187 91 196Q23 205 6 200Z','silver',ink,3.5)
      +paint('M57 195L169 169L176 170L115 187Z','white')+gleam(169,177,8)
      :path('M9 167L46 176L83 181L137 164L184 151L173 173L188 171L159 193L154 186L106 204L73 198L15 203L27 192Z','slate',ink,3)
      +path('M78 183L119 176L91 205L55 192Z','graphite',ink,2.4)+line('M21 182L50 187M155 177L171 166','silver',2.8);
    return shape;
  }
  function chair() {
    return place(100,0,path('M-43 93Q0 86 43 93V159L0 172L-43 158Z','leather',ink,3.8)
      +path('M-46 147H46V164H-46Z','silver',ink,3)
      +mirror(path('M-60 144H-25L-33 154H-60Z','slate',ink,3)
        +oval(-50,171,20,32,'graphite',ink,3)
        +oval(-52,171,17,29,'silver',ink,3)
        +oval(-52,171,12,23,'slate',ink,2)
        +line('M-52 148V192M-64 171H-40M-60 155L-44 188M-44 155L-59 188','silver',2)
        +dot(-52,171,6,'white',ink,2.5)+dot(-32,201,7,'graphite',ink,2.5)));
  }
  function tail(k) {
    const t = k.id===105?'navy':k.id===93?'brown':'orange';
    const d='M87 147Q59 182 31 158Q9 140 20 116L26 102';
    return strokeTwo(d,t,k.id===93?18:8)
      +(k.id===105 ? path('M19 94L42 83L35 109Z',t,ink,3):line(d,ink,k.id===93?16:8).replace('<path','<path stroke-dasharray=".5 21"'));
  }
  function jet(x,y,a) {
    return place(x,y,pulse(a,paint('M-10 -3L-7 11L-4 8L0 18L5 8L8 13L11 -3Z','cyan')
      +paint('M-6 -3L0 12L3 6L6 -2Z','white')+line('M-8 2L-6 7M9 0L8 7','sky',2)));
  }
  function frontEffects(k,a) {
    const id=k.id;
    if (k.has('quake') || id===58) {
      const x=id===58?61:39;
      const bits=path('M-26 -45L-20 -42L-22 -36L-29 -40ZM19 -42L25 -47L29 -39L22 -36ZM-15 -55L-11 -52L-15 -49Z','slate',ink,1.7);
      const shadow = line('M-29 -1L-9 2L-3 6L9 4L18 2L27 4',ink,2.9);
      const art=shadow+(a?wrap('hp-rubble',bits):bits);
      return place(x,202,art)+(id===58?'':place(161,202,art,0,-1,1));
    }
    if (id===44 || id===48) {
      const strand=strokeTwo('M160 101Q181 82 172 65Q162 46 163 33','white',2.1);
      const mesh='M140 10L167 29L194 42M144 37L167 29L193 13M157 54L167 29L171 6M180 54L167 29L159 9'
        +'M141 11Q153 17 159 9Q166 13 171 6Q180 15 193 13Q184 28 194 42Q182 39 180 54Q170 48 157 54Q153 37 144 37Q149 24 141 11Z'
        +'M155 21Q160 24 163 19Q166 23 169 18Q172 23 179 22Q175 29 180 35Q173 34 173 41Q167 36 162 41Q160 34 155 33Q159 27 155 21Z';
      const web=line(mesh,ink,3.1)+line(mesh,'white',1.35);
      const bundle=strand+shimmer(a,place(163,33,place(-167,-29,web+gleam(167,29,3)),0,.8));
      const webCast=a?wrap('hp-web',bundle,'transform-origin:160px 101px'):bundle;
      return id===44?webCast:transform('translate(171 2) scale(-.84 .82)',webCast);
    }
    if (id===103) return pulse(a,paint('M80 61L7 51L10 60L5 67L106 64Z','red')+line('M79 62L9 58','gold',4)+line('M79 62L9 58','white',1.8));
    if (id===104) return path('M69 148Q99 138 131 148L138 193Q94 202 64 193Z','forest',ink,3.3)
      +line('M80 153L74 185M107 153L113 176','green',3.4)+line('M68 198H132','silver',4);
    if (id===109) return gleam(53,191,7)+gleam(158,176,4);
    return '';
  }
  function background(k,pose,a) {
    const id=k.id, [x,y]=pose.neck;
    let art = '';
    if (k.has('octo')) art+=mechanicalTentacles();
    if (k.has('tail')) art+=tail(k);
    if (k.has('chair')) art+=chair();
    if (k.action==='board') art+=boardBase(id);
    if (k.has('atom')) {
      art+=opacity(.55,dot(x,y+27,76,'none','sky',3)+dot(x,y+27,70,'none','silver',2))
        + shimmer(a,dot(x-65,y+7,5,'cyan',ink,2)+dot(x+65,y+61,4,'ice',ink,2));
    }
    if (k.has('symbiote')) art+=paint('M76 145C-8 174 33 58 8 81C32 40 29 151 75 115M126 129C192 134 144 39 181 67C151 55 197 159 139 154Z',ink);
    if (k.has('hair')) art+=path('M85 61Q59 12 32 49Q17 76 35 114Q3 136 23 164Q20 141 55 145Q18 188 65 191Q44 169 90 142Q179 208 183 153Q179 175 146 146Q188 135 181 93Q159 98 161 77Q164 34 115 35Z','red')
      +line('M41 51Q27 71 43 107M142 72Q182 120 139 125','rose',3);
    if (k.has('flame') || k.has('ghost')) art+=path('M44 173Q10 161 29 119Q37 98 24 82Q55 90 53 106Q70 83 48 63Q72 71 77 38L99 72Q128 63 127 49Q151 64 136 101Q164 97 158 58Q190 93 166 120Q155 130 177 127Q178 162 148 175Z','fire','wine',2.5)
      +paint('M38 146Q31 123 42 107Q43 119 55 112L70 78L116 80Q149 124 158 87Q166 125 155 129Q143 133 161 138L145 161Z','yellow');
    if (k.has('archery')) {
      art+=place(46,102,path('M-10 -20H10V49H-10Z','leather')+line('M-9 -14H10','gold',3)
        +repeat(3,j=>place(j*7-7,-19,line('M0 0V-29','leather',4)+path('M0 -23L-6 -31L-5 -39L0 -35L4 -41L6 -32Z','purple',ink,1.6),j*10-10)),-21);
    }
    if (k.has('turret')) art+=place(55,92,path('M-9 7L-10 -52L14 -48L13 8Z','graphite',ink,3)
      +line('M-9 -43H13M-9 -36H13','silver',3)+dot(1,-46,5,'red',ink,2),-25);
    if (k.has('rush')) art+=shimmer(a,strokeTwo('M12 86H62M25 99H73M13 145H42M26 174H91',k.id===15?'red':'sky',3)
      +line('M22 76H55M11 116H43M15 133H34M26 166H91',ink,2.7));
    if (k.has('electric') || id===2 || id===51) {
      const arc = k.has('electric') ? 'M26 49L37 66L12 95L32 93L18 139L58 85L35 82L49 65ZM169 50L187 84L169 82L179 128L147 72L165 73Z':
        'M133 10L104 24L116 29L66 59L91 31L83 25ZM169 24L192 52L184 50L191 102L162 61L178 65L167 47Z';
      art+=a?wrap('hp-bolt',shimmer(a,path(arc,'white','sky',3))):path(arc,'white','sky',3);
    }
    if (k.has('quake') || id===58) {
      const impact=path('M-27 -17L-16 -11L-20 -29L-6 -18L7 -23L16 -9L27 -16L20 -3L30 1L6 4L-15 2L-31 0L-21 -4Z',id===58?'red':'gold',ink,2.3)
        +paint('M-19 -10L-9 -5L-12 -18L7 -7L22 -9L14 -3L20 0L-15 0Z','white');
      art+=place(id===58?61:39,202,impact)+(id===58?'':place(161,202,impact,0,-1,1));
    }
    if (k.has('whistle')) art+=line('M42 43Q21 58 40 81M32 27Q7 53 25 88M152 41Q179 56 161 78M168 29Q194 48 178 89','gold',3);
    if (k.cape) art+=clothMotion(a,x,y,cloak(k,pose.neck));
    art+=wings(k,pose.neck,a);
    if (k.has('jet')) {
      for(const [,,fx,fy] of pose.legs) art+=jet(fx,fy+(id===91?6:12),a);
      art+=line('M38 165L32 179M46 170L42 184M159 142L164 157','sky',3);
    }
    if (k.has('float')) art+=opacity(.57,oval(102,206,37,4,'none',k.trim,2))
      +shimmer(a,gleam(31,97,7,k.trim)+gleam(158,62,8,k.trim)+gleam(60,188,6,k.trim));
    if (k.has('pounce')) art+=line('M116 181Q155 194 185 164 M138 193Q169 191 190 171M142 200L173 192','lilac',2.6);
    if (k.has('wrap')) art+=strokeTwo('M40 143C-19 86 57 14 120 28Q183 40 161 103','red',1.8);
    return art;
  }

  // 同一个页面只装一次动作样式。缩略棋盘减少同时运行的独立轨道。
  let stylesReady = false;
  function installStyles() {
    if (stylesReady || !root.document?.head) return;
    stylesReady = true;
    if (root.document.head.querySelector('style[data-hero-pose-motion]')) return;
    const css = root.document.createElement('style');
    css.setAttribute('data-hero-pose-motion','');
    // 动画定义按组展开一次，后续棋子只携带个体节奏、肩轴和动作幅度。
    const cue = (selector,rule) => `
  ${selector} .actor.hp-live ${rule.selector},
  .actor.hp-live${selector} ${rule.selector} {${rule.style}}`;
    const react = (selector,style) => cue(':is(.cheer,[data-emote="cheer"])',{selector,style});
    const wave = (selector,style) => cue(':is([data-emote="wave"])',{selector,style});
    css.textContent = `
@keyframes hp-breathe {0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
@keyframes hp-float {0%,100%{transform:translateY(1px)}50%{transform:translateY(-4.5px)}}
@keyframes hp-nod {0%,100%{transform:rotate(-1.1deg)}48%{transform:rotate(2.3deg)}}
@keyframes hp-mini {0%,100%{transform:rotate(-1.7deg)}48%{transform:rotate(2.9deg) translateY(-1px)}}
@keyframes hp-swing {0%,100%{transform:rotate(0)}52%{transform:rotate(var(--hp-incline))}}
@keyframes hp-blink {0%,41%,44%,75%,78%,100%{transform:scaleY(1)}42.5%,76.5%{transform:scaleY(.008)}}
@keyframes hp-glint {0%,100%{opacity:1}55%{opacity:.68}}
@keyframes hp-beat {0%,100%{transform:scale(.98)}52%{transform:scale(1.09)}}
@keyframes hp-roll {to{transform:rotate(360deg)}}
@keyframes hp-wing {0%,100%{transform:scale(1,.97)}48%{transform:scale(.74,1.06)}}
@keyframes hp-glide {0%,100%{transform:scale(1,.99)}48%{transform:scale(.98,1.06)}}
@keyframes hp-tail {0%,100%{transform:rotate(-.7deg)}50%{transform:rotate(2.2deg)}}
@keyframes hp-pop {0%,100%{transform:translateY(0)}16%{transform:translateY(3px)}44%{transform:translateY(-6px)}69%{transform:translateY(1px)}85%{transform:translateY(-1px)}}
@keyframes hp-smash {0%,100%{transform:translateY(0)}26%{transform:translateY(-10px)}41%{transform:translateY(4px)}57%{transform:translateY(-2px)}74%{transform:translateY(1px)}}
@keyframes hp-rubble {0%,35%,100%{transform:translateY(0)}53%{transform:translateY(-19px)}83%{transform:translateY(3px)}}
@keyframes hp-shrink {0%,100%{transform:scale(1)}28%{transform:scale(.64)}53%{transform:scale(1.02)}73%{transform:scale(.97)}}
@keyframes hp-salute {0%,100%{transform:rotate(0)}20%{transform:rotate(calc(-.16 * var(--hp-gesture)))}45%{transform:rotate(var(--hp-gesture))}78%{transform:rotate(calc(.1 * var(--hp-gesture)))}}
@keyframes hp-greet {0%,100%{transform:rotate(0)}23%,65%{transform:rotate(calc(2.6 * var(--hp-incline)))}45%,83%{transform:rotate(calc(-.55 * var(--hp-incline)))}}
@keyframes hp-wave {0%,100%{transform:rotate(0)}15%,49%,83%{transform:rotate(17deg)}31%,66%{transform:rotate(-15deg)}}
@keyframes hp-bob {0%,100%{transform:rotate(0)}22%{transform:rotate(5deg)}48%{transform:rotate(-5deg)}75%{transform:rotate(3deg)}}
@keyframes hp-cast {0%,100%{transform:scale(1)}25%{transform:scale(.90)}62%{transform:scale(1.14)}}
@keyframes hp-block {0%,100%{transform:rotate(0)}30%{transform:rotate(-18deg)}57%{transform:rotate(23deg)}}
@keyframes hp-twirl {0%,100%{transform:rotate(0)}37%{transform:rotate(var(--hp-turn))}64%{transform:rotate(calc(.12 * var(--hp-turn)))}}
@keyframes hp-shoot {0%,100%{transform:scale(1)}20%{transform:scale(.22)}48%{transform:scale(1.03)}60%{transform:scale(.95)}}
@keyframes hp-string {0%,100%{transform:scaleX(1)}30%{transform:scaleX(1.12)}45%{transform:scaleX(.14)}57%{transform:scaleX(.22)}}
@keyframes hp-release {0%,100%{transform:translateX(0)}30%{transform:translateX(-8px)}47%{transform:translateX(5px)}}
@keyframes hp-arrow {0%,100%{transform:translateX(0);opacity:1}30%{transform:translateX(-8px);opacity:1}46%{transform:translateX(6px);opacity:0}65%{opacity:0}}
@keyframes hp-surge {0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}48%{transform:translate(7px,-4px)}70%{transform:translateX(1px)}}
@keyframes hp-step {0%,100%{transform:rotate(0)}22%{transform:rotate(calc(-1 * var(--hp-leg)))}52%{transform:rotate(var(--hp-leg))}75%{transform:rotate(calc(-.3 * var(--hp-leg)))}}
@keyframes hp-charge {0%,100%{opacity:1}18%{opacity:.16}40%{opacity:1}58%{opacity:.6}79%{opacity:1}}
@media (prefers-reduced-motion:no-preference) {
  .actor.hp-live .hp-body {animation:hp-breathe var(--hp-tempo) ease-in-out var(--hp-phase) infinite}
  .actor.hp-live.hp-fly .hp-body {animation-name:hp-float}
  .actor.hp-live .hp-face {animation:hp-nod 2.9s ease-in-out var(--hp-phase) infinite}
  .actor.hp-live .hp-arm {animation:hp-swing var(--hp-tempo) ease-in-out var(--hp-phase) infinite}
  .actor.hp-live .hp-arm.hp-steady {animation:none}
  .actor.hp-live .blink {transform-box:fill-box;transform-origin:center;animation:hp-blink 5.7s linear var(--hp-phase) infinite}
  .actor.hp-live :is(.lens,.hp-glint) {animation:hp-glint 1.45s ease-in-out var(--hp-phase) infinite}
  .actor.hp-live .hp-beat {transform-box:fill-box;transform-origin:center;animation:hp-beat 1.35s ease-in-out var(--hp-phase) infinite}
  .actor.hp-live .hp-tail {animation:hp-tail 2.35s ease-in-out var(--hp-phase) infinite}
  .actor.hp-live .hp-roll {animation:hp-roll 11s linear infinite}
  .actor.hp-live .hp-wings {animation:hp-wing .36s ease-in-out infinite}
  .actor.hp-live .hp-glide {animation:hp-glide 2.3s ease-in-out infinite}
  .actor.hp-live .hp-string {transform-origin:147px 110px}
  .actor.hp-live .hp-pop {transform-origin:100px 200px}
  .actor-mini .actor.hp-live :is(.hp-arm,.hp-tail,.hp-roll,.hp-glint,.hp-beat,.lens,.hp-glide) {animation:none}
  .actor-mini .actor.hp-live .hp-face {animation-name:hp-mini}
  .actor-mini .actor.hp-live .hp-wings {animation-duration:.8s}
  ${react('.hp-pop','animation:var(--hp-move,hp-pop) .8s ease-in-out')}
  ${react('.hp-face','animation:hp-bob .76s ease-in-out')}
  ${react('.hp-arm','animation:hp-salute .8s ease-in-out')}
  ${react('.hp-beat','animation:hp-cast .8s ease-in-out')}
  ${react('.hp-disc','animation:hp-block .8s ease-in-out')}
  ${react('.hp-twirl','animation:hp-twirl .75s ease-in-out')}
  ${react('.hp-rubble','animation:hp-rubble .8s ease-in-out')}
  ${react('.hp-web','animation:hp-shoot .8s ease-in-out')}
  ${react('.hp-string','animation:hp-string .8s ease-in-out')}
  ${react('.hp-arrow','animation:hp-arrow .8s ease-in-out')}
  ${react('.hp-release','animation:hp-release .8s ease-in-out')}
  ${react('.hp-leg','animation:hp-step .8s ease-in-out')}
  ${react('.hp-bolt','animation:hp-charge .8s ease-in-out')}
  ${react('.hp-wings','animation-duration:.2s')}
  ${wave('.hp-face','animation:hp-bob .82s ease-in-out')}
  ${wave('.hp-arm','animation:hp-greet .86s ease-in-out')}
  ${wave('.hp-hi','display:inline!important;animation:hp-wave .86s ease-in-out')}
  ${wave('.hp-fist','display:none')}
}
.no-motion .actor.hp-live * {animation:none!important}`;
    root.document.head.appendChild(css);
  }
  const wrap = (name,content,style='') => `<g class="${name}"${style?' style="'+style+'"':''}>${content}</g>`;
  const pulse = (a,inside) => a ? wrap('hp-beat',inside) : inside;
  const spin = (a,inside) => a ? wrap('hp-roll',inside) : inside;
  const clothMotion = (a,x,y,inside) => a ? wrap('hp-tail',inside,`transform-origin:${x}px ${y}px`) : inside;

  function point(localX,localY,k,pose) {
    const [x,y,tilt] = pose.neck, r = tilt*Math.PI/180;
    return [round(x+localX*k.w*Math.cos(r)-localY*k.h*Math.sin(r)),round(y+localX*k.w*Math.sin(r)+localY*k.h*Math.cos(r))];
  }
  // 以两个肩关节为轴。长兵器、交叉利爪、护盾与落地动作使用不同的活动范围。
  const arcs = {
    web:[9,-3], repel:[10,-11], shield:[16,-8], smash:[5,-5], thunder:[12,-12], dash:[-12,-18],
    aim:[0,0], hexe:[11,-13], pounce:[15,-14], rune:[11,-7], claws:[16,-16], wasp:[12,-13],
    soar:[7,-7], landing:[0,-10], flex:[15,-15], clubs:[10,-8], blade:[13,-8], strike:[10,-10],
    leap:[13,-13], nova:[12,-8], ready:[12,-10], burst:[11,-6], stretch:[3,-4], chair:[10,-10],
    weapons:[10,-7], pole:[11,-3], board:[6,-5], hunter:[6,-7], optic:[11,-3], blast:[10,-10],
    guard:[12,-14], lunge:[10,-11],
  };
  function draw(id,animated=false) {
    id=Number(id);
    const k=kits.get(id);
    if (!k) return '';
    const head = root.HeroHeads?.draw(id);
    if (!head) return '';
    const live = !!animated;
    if (live) installStyles();
    const p=poses[k.action];
    const [x,y,tilt,angle]=p.neck;
    const scale=k.has('mass')?1.03:k.id===93?1.04:[5,16].includes(k.id) ? .90 : .96;
    const flight=['web','repel','soar','wasp','nova','hexe','rune','burst','blast'].includes(k.action);
    const armArt=[], handArtList=[], legArt=[];
    for (let side=0;side<=1;side++) {
      const shoulder=point(side?22:-22,11,k,p);
      const hip=point(side?11:-11,49,k,p);
      const gesture=arcs[k.action][side];
      const pull=['aim','claws','smash','landing'].includes(k.action)?0:
        ['stretch','blade','pole','thunder','web'].includes(k.action)?1.25:2.7;
      const sleeve=`transform-origin:${shoulder[0]}px ${shoulder[1]}px;--hp-incline:${side?-pull:pull}deg;--hp-gesture:${gesture}deg`;
      const moving = art=>live&&gesture?wrap(pull?'hp-arm':'hp-arm hp-steady',art,sleeve):art;
      armArt.push(moving(arm(k,p,side,shoulder)));
      handArtList.push(moving(handArt(k,p,side,live)));
      const limb=leg(k,p,side,hip);
      legArt.push(live && k.has('rush')?wrap('hp-leg',limb,`transform-origin:${hip[0]}px ${hip[1]}px;--hp-leg:${side?-12:11}deg`):limb);
    }
    const body=place(x,y,torso(k),tilt,k.w,k.h);
    const face=place(x,y,place(-50,-87,head),angle,scale);
    const headArt=live?wrap('hp-face',face,`transform-origin:${x}px ${y}px`):face;
    const crossed=k.action==='claws';
    const back=background(k,p,live);
    const lower=legArt.join('');
    const upper=(crossed?'':armArt.join(''))+body+(k.has('archery')?bowString(live):'')+headArt
      +(crossed?armArt.join(''):'')+(k.has('archery')?bow(k,live):'')+handArtList.join('');
    const fx=frontEffects(k,live);
    // 落地角色的脚保持固定。飞行角色将披风与靴底喷焰一同带起。
    const scene=live ? place(100,110,place(-100,-110,wrap('hp-pop',
      flight ? wrap('hp-body',back+lower+upper+fx) : back+lower+wrap('hp-body',upper)+fx)),0,.94)
      : back+lower+upper+fx;
    const move=k.has('rush')?'hp-surge':k.has('atom')?'hp-shrink':k.has('quake')?'hp-smash':'hp-pop';
    const style=live?` style="--hp-tempo:${round(2.3+id%7*.12)}s;--hp-phase:-${round(id%17*.23)}s;--hp-move:${move}"`:'';
    return `<svg xmlns="http://www.w3.org/2000/svg" class="actor${live?' hp-live'+(flight?' hp-fly':''):''}" viewBox="0 0 200 220" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${style}>${scene}</svg>`;
  }
  root.HeroPoses = Object.freeze({ draw });
})(globalThis);
