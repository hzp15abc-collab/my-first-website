/* 角色棋子头部。纯路径绘制，编号与 roster.js 保持一致，81 为原图条码。 */
(function (root) {
  'use strict';
  const cast = Object.create(null);
  const K = '#111426', W = '#fff', ice = '#eafbff', steel = '#b8d2e9', slate = '#577499';
  const red = '#f03342', wine = '#a11138', gold = '#ffce35', ochre = '#d07720';
  const blue = '#2677df', navy = '#193779', black = '#232942', violet = '#853cc2';
  const skin = ['#ffc792', '#dc7958', '#fff1c7'], tan = ['#d98950', '#a04736', '#ffcc8e'];
  const brown = ['#9a563d', '#663241', '#ee9b68'], deep = ['#774034', '#482234', '#d8815c'];
  const jade = ['#80de65', '#168851', '#dcf985'];
  const metal = [steel, slate, ice], night = [black, K, '#495880'];
  const ruby = [red, wine, '#ff8263'], ocean = [blue, navy, '#69c8ff'];
  const yellow = [gold, ochre, '#fff8a3'], purple = [violet, '#49217c', '#cd81ff'];

  // 所有坐标都在同一张 100×100 画纸上。S 沿中线翻转左半边。
  const paint = (f, w, c) => ' fill="' + f + '"' + (w ? ' stroke="' + c + '" stroke-width="' + w + '"' : '');
  const P = (d, f, w = 0, c = K) => '<path d="' + d + '"' + paint(f, w, c) + '/>';
  const L = (d, w = 2, c = K) => P(d, 'none', w, c);
  const E = (x, y, rx, ry, f, w = 0, c = K) => '<ellipse cx="' + x + '" cy="' + y +
    '" rx="' + rx + '" ry="' + ry + '"' + paint(f, w, c) + '/>';
  const C = (x, y, r, f, w, c) => E(x, y, r, r, f, w, c);
  const G = (s, a) => '<g transform="' + s + '">' + a + '</g>';
  const flip = a => G('translate(100 0) scale(-1 1)', a);
  const S = a => a + flip(a);
  // 闭眼时保留一条弯曲的眼线。动画只压缩上方的眼球、眼白和睫毛。
  const eyelids = (a, line=K, crease='M28 53Q33 56 37 54M72 53Q67 56 63 54') =>
    L(crease,2.4,line) + '<g class="blink">'+a+'</g>';
  const luminous = a => '<g class="lens">'+a+'</g>';
  const rise = (y, a) => G('translate(0 ' + y + ')', a);
  const gleam = (x,y,r=6,f=W) => G('translate('+x+' '+y+') scale('+r/10+')',
    P('M0-10 2-2 9 0 2 2 0 10-2 2-9 0-2-2Z', f));
  const bolt = (x,y,r=3,f=steel) => C(x,y,r,f,1.7) + C(x-0.5,y-0.8,r*0.32,W);
  const plate = 'M50 9C25 9 13 23 13 47L15 64Q16 76 37 88Q42 92 50 92Q58 92 63 88Q84 76 85 64L87 47C87 23 75 9 50 9Z';
  const chin = 'M22 61L36 57L50 62L64 57L78 61L77 73Q75 80 61 88Q56 91 50 91Q44 91 39 88Q25 80 23 73Z';

  function dome([f, s, h]) {
    return P(plate,f) +
      P('M70 15Q89 30 79 57L75 62L74 70Q68 84 43 90L56 91L69 83L83 69L86 45Q85 24 70 15Z',s) +
      P('M17 40Q19 17 45 13L38 18L43 18Q27 23 22 37Z',h) +
      P(plate,'none',3.7);
  }
  function jaw([f,s,h]=skin) {
    return P(chin,f,3.4) + P('M23 65L36 61L50 67L63 62L73 64Q72 81 45 90Q56 92 67 84L77 74L78 61L63 57L50 62L36 57L22 61Z',s) +
      P('M30 70L36 66L41 68L32 72Z',h) + P(chin,'none',2.8);
  }
  const slash = (f=W, rim=K) => S(P('M20 45Q30 46 45 55Q35 63 26 57Q21 54 20 45Z',f,3.3,rim));
  const inkEyes = (f=W) => S(P('M18 41Q28 44 44 54L46 58Q19 68 18 41Z',K) +
    luminous(P('M23 47L41 55Q26 61 23 47Z',f)));
  const seam = (f=K) => S(L('M14 42L21 47L22 61L30 68L31 77',1.7,f));
  const mouth = {
    stern: L('M40 76L45 74H57L61 75',2.8) + L('M47 79H54',1.6),
    flat: L('M40 74Q51 75 60 73',2.7),
    smirk: L('M39 74Q51 78 62 70',2.9) + L('M59 70L63 71',1.8),
    grin: P('M34 72Q45 75 65 69Q61 81 47 80Q39 79 34 72Z',W,2.4),
    teeth: P('M31 77Q36 68 49 70Q65 67 69 77Q49 82 31 77Z',W,2.7) + L('M36 75L45 74L50 75L58 73L64 74',1.4),
    gloss: P('M38 73Q45 69 50 71Q54 68 62 72Q57 81 49 80Q42 79 38 73Z','#bd1843') +
      L('M38 73Q50 76 62 72',2) + L('M47 77H52',1.7,'#ffab96'),
    wink: P('M39 73Q45 71 50 72L54 70L62 71Q55 82 45 78Z','#c61e46') +
      L('M38 73Q51 77 62 70',2.1) + L('M48 77L52 76',1.6,'#ffa289'),
    joy: P('M36 71Q51 77 65 69Q59 82 50 82Q42 81 36 71Z','#c11a43',1.4) +
      P('M38 72Q51 77 63 70Q57 80 44 77Z',W) + L('M36 71Q51 77 65 69',2.1),
    snarl: P('M31 71Q49 76 68 69Q66 80 50 82Q36 81 31 71Z',W,2.6) +
      S(P('M34 71L40 73L38 80Z',W,1.4)),
    oh: E(50,76,9,7,K)+P('M44 80Q50 75 56 80Q51 84 44 80Z','#f76974')
  };
  const bristle = S(L('M29 74L31 76M33 78L35 81M38 81L39 84M43 84L44 86',1.7,'#633f46'));
  const nose = ([,s]=skin) => P('M51 57L45 65L52 67L56 64L52 65Z',s) + L('M46 65L50 66L53 65',1.7);

  // 蜘蛛侠面罩沿球面收束，蛛网在眼框下方。另两张共生体做不同的眼角。
  function webbing() {
    return S(L('M50 51Q43 29 29 15M50 51Q32 34 16 30M50 51Q22 52 14 57M50 51Q23 67 22 76M50 51Q39 76 39 88' +
      'M50 17Q40 19 32 19Q31 24 23 21M50 28Q44 29 39 29Q35 34 29 36Q24 44 25 53Q28 60 32 64Q41 65 44 71Q46 69 50 69' +
      'M50 39Q48 39 45 38Q44 42 39 43Q40 49 37 52Q40 56 40 57Q45 57 47 61Q48 60 50 60' +
      'M16 30Q20 34 29 36M15 45Q20 49 15 56Q20 60 18 68L23 74Q37 75 40 82Q45 80 50 81',1.65,'#50152d')) +
      L('M50 10V91',1.7,'#50152d');
  }
  const spideyEyes = () => S(P('M15 32Q27 40 47 54Q44 70 29 67Q12 62 15 32Z',K,2.3)) +
    eyelids(S(P('M20 40Q32 47 42 56Q37 65 28 61Q20 57 20 40Z','#9dddf7') +
      P('M20 40Q32 47 42 56Q36 60 32 58Q24 56 20 40Z',W)),ice,'M23 50Q27 53 33 51M77 50Q73 53 67 51');
  cast[44] = () => dome(ruby) + P('M15 53Q18 74 31 79L47 90Q19 80 16 68Z',wine) +
    webbing() + spideyEyes() + P(plate,'none',3.5);
  cast[88] = () => dome(night) + seam('#546485') + S(
    luminous(P('M11 31L28 43L46 50L43 63L26 70L17 60L19 48Z',W,2)) +
    P('M18 40L42 53L40 60L27 65L21 59V47Z',K)) +
    P('M28 73L44 77L50 84L55 77L77 72L62 80L50 90L40 82Z','#3a435f');

  // 装甲。早期金甲保留铆钉和开孔，罗德用圆盔，托尼额心有内嵌三角。
  function armor(war) {
    const outer = war ? ['#445879','#21263c','#8cabc0'] : ruby;
    const [f,s,h] = war ? metal : yellow;
    return S(P('M14 35L8 42V62L17 70L24 61V39Z',outer[0],3.6)+L('M12 48V57',2,outer[2])) +
      dome(outer) + P('M19 38Q36 26 50 27Q75 26 81 42L81 59L68 80L59 88H41L32 80L19 59Z',K,3) +
      P('M18 29L31 25L40 44H60L69 25L82 29L81 51L77 65L69 73L66 83L59 88H41L34 83L31 73L23 65L19 51Z',f,3.3) +
      P('M72 28L80 30V49L76 64L68 73L65 82L60 85L56 80L66 68L68 59L74 52Z',s) +
      P('M21 32L30 28L37 45L31 42L26 40L27 51L21 48Z',h) +
      P('M36 46H64L59 49H41ZM39 68L44 66H56L61 68Z',h) +
      S(P('M17 47L43 53L45 62L25 60L19 56Z',K) +
        luminous(P('M22 52L40 56L41 59L27 57Z',war?'#ff4752':'#83f9ff') +
        L('M25 54L38 57',1.6,war?'#ffbd73':W)) +
        L('M23 60L34 64L39 72L33 77',1.8,s) +
        P('M18 58L24 66L31 73L33 82L23 75Z',outer[1],1.7) +
        L('M33 79L39 76V74H50',2.6)) +
      L('M42 82H58',1.8,s) +
      (war ? P('M36 19L42 39H58L64 19L58 24H42Z',outer[1],1.9) + L('M43 29H57M44 34H56',2.2,outer[2]) +
        S(P('M8 36L14 29L16 57L8 53Z',outer[0],2.8) + L('M11 39V47',2,steel))
        : P('M39 24H61L50 37Z',wine,2) + L('M43 26H57L50 34',1.8,'#ff856b'));
  }
  cast[114] = () => armor(false);
  cast[118] = () => armor(true);
  cast[29] = () => dome(ruby) + P('M20 39Q20 18 39 24L50 32L61 24Q80 18 80 39V63L69 74L66 85H34L31 74L20 63Z',gold,3.6) +
    P('M68 25Q85 32 77 64L68 74L65 84L58 84Q72 63 68 25Z',ochre) +
    P('M24 43Q20 26 38 27L47 34Q29 31 30 44Z','#fff9b6') +
    S(P('M19 44H38L45 49V55H23Z',K)+luminous(P('M24 48H37L40 51H26Z',ice))) +
    P('M33 69H67V77H33Z',K) + L('M38 72H62',1.5,slate);
  cast[1] = () => S(P('M15 33L8 43V64L18 72Z',ochre,3)) +
    P('M15 78V43Q15 9 50 9Q85 9 85 43V78Q84 90 50 90Q16 90 15 78Z',gold,3.6) +
    P('M68 15Q85 24 83 52V77Q82 88 50 88L26 84Q67 85 69 70Z',ochre) +
    P('M21 35Q23 15 50 14L36 21H45L28 33V71L21 68Z','#fff59c') +
    S(P('M21 45L43 47V54L21 53Z',K) + luminous(L('M26 49L38 50',1.8,steel)) +
      bolt(23,39,2.3,gold)+bolt(23,75,2.3,gold)) +
    P('M26 65H74V72H26Z',K)+L('M33 68H42M48 68H59',1.6,slate) + L('M19 78Q50 86 81 78',1.8);

  // 头套类角色。盾徽以几何轮廓留出蓝色镂空，无需字体。
  const browBadge = (color=W) => P('M36 37L45 15H55L64 37H56L54 32H46L44 37ZM48 27H52L50 21Z',color,1.5);
  const capWing = P('M16 38Q8 35 3 22Q11 25 20 25L24 32L20 47L12 44L6 34Z',ice,2.7) +
      L('M8 29L17 34M11 38L17 40',1.8,slate);
  function captain(which) {
    const scheme = which===6 ? ocean : which===39 ? night : ['#254488','#111b44','#398dd7'];
    return dome(scheme) + (which===6?S(capWing):'') +
      (which===39?P('M25 31Q50 11 75 31Q50 25 25 31Z','#3f4562'):browBadge()) +
      S(P('M14 44L25 43L24 66L17 72Z',scheme[1],2) +
        P('M18 43L26 39L43 45L47 55L38 63L22 60L18 55Z',navy) +
        L('M20 41L26 39L43 45',1.8,scheme[2]) +
        P('M19 44Q32 43 45 51Q43 64 29 60L22 56Z',skin[0],2.8)) +
      eyelids(S(P('M23 46L42 51Q40 60 30 57Q24 55 23 46Z',ice,1.5) +
        E(34,53,4,4.3,K)+C(33,52,1.5,W)+C(35,55,1,blue))) +
      jaw() + P('M41 47L50 51L59 47L60 59L50 65L40 59Z',scheme[0]) +
      P('M45 52L50 49L54 61L48 60Z',scheme[2]) + L('M22 62L36 59L50 65L64 59L78 62',3) +
      (which===6?mouth.smirk:which===39?mouth.teeth:bristle+mouth.stern);
  }
  [6,39,69].forEach(id => { cast[id] = () => captain(id); });
  function beastMask(logan) {
    return dome(yellow) + jaw() +
      S(P(logan?'M49 50Q27 40 4 6Q5 36 14 51L12 63L22 79L29 63L39 60L50 65Z':
        'M50 47L26 28L6 13L14 45L13 66L23 79L29 63L41 61L50 65Z',black,3.7) +
        P('M10 20Q17 38 44 50L32 52L20 47L16 52Z','#43567f') +
        P('M13 45Q25 43 46 54L50 63L39 60L28 64L22 75L20 62Z',K) +
        L('M17 34L25 43',1.8,'#93c2e3')) +
      eyelids(S(P('M20 47L42 55Q29 61 24 55Z',ice)),ice,'M27 53Q30 55 34 54M73 53Q70 55 66 54') +
      P('M45 49H55L57 61L50 66L43 61Z',K) + P('M46 60L50 53L52 60Z','#56678b') +
      (logan ? bristle + mouth.teeth + L('M29 68L26 73M71 68L74 73M43 66L41 68M57 66L59 68',1.8,'#8a453a')
        : mouth.smirk + P('M32 18L50 25L68 18L50 36Z','#fff071'));
  }
  cast[61] = () => beastMask(true);
  cast[35] = () => beastMask(false);
  cast[7] = () => dome(purple) + jaw() +
    P('M37 15Q50 10 63 15L56 36H44Z','#9228ae') +
    L('M38 20L45 32L50 36L55 32L62 20',3.1,'#f180ec') +
    S(P('M50 45L33 38L6 32L17 52L17 65L23 77L28 62L38 60L50 65Z','#511654',3.6) +
      P('M13 37L37 44L47 51L33 49L22 46Z','#dc49c0') +
      L('M21 63L24 60',2.4,'#c36ce5')) +
    eyelids(S(P('M20 46L44 53Q39 62 27 57Z',W,2.4)),ice,'M28 53Q33 55 36 53M72 53Q67 55 64 53') +
    P('M44 46L50 48L56 46L55 61L50 65L45 61Z','#511654')+P('M46 58L50 50L52 59Z','#cd62e3')+mouth.grin;
  cast[84] = () => dome(['#df2031','#890f32','#ff6756']) +
    S(P('M19 34L19 14Q29 17 32 30Z',red,3) + P('M21 19L23 29L28 26Z','#ff9e69') +
      P('M14 41L22 53L25 70L20 74L16 65Z',wine)) +
    jaw() + S(P('M15 44Q24 39 44 50L46 58L31 60L22 57Z','#650f29',2.5) +
      luminous(P('M21 45L42 54Q28 59 21 45Z','#ff6060',2)) + L('M24 42L38 46',2.5,'#ff7e55')) +
    P('M42 49L50 52L58 49L57 61L50 67L43 61Z',red) +
    P('M45 60L50 53L53 62Z','#ff7356') + L('M29 61L38 58L50 67L62 58L71 61',2.7) + bristle + mouth.stern;
  cast[12] = () => S(P('M12 37L12 10Q27 14 34 24L26 44Z',black,3.7)) +
    dome(night) + S(P('M15 36L15 16L29 26L20 26Z',K) + L('M16 18L18 30',2.3,steel) +
      P('M14 41L21 31L29 31L45 48L34 44L28 37L22 36Z',steel,1.5) +
      P('M16 42L21 56L34 62L40 61L48 69L50 67L45 50L24 41Z',K) +
      luminous(P('M21 45L42 54Q29 59 21 45Z',ice)) +
      P('M20 59L34 65L43 76L35 72L26 68Z',slate) +
      P('M30 74L42 79L47 88L37 82Z',steel) +
      L('M29 35L34 31L46 43M42 32L45 37',1.7,'#8773e9')) +
    P('M50 21L55 37L50 44L45 37Z',K) +
    P('M39 63L50 60L61 63L50 72Z',K,1.8,slate) + L('M44 66L50 68L56 66',1.5,'#b287ff') +
    P('M43 77L50 73L57 77L50 85Z',K);

  // 有机脸部。后发、耳朵、阴影、眉眼、前发、配饰依次叠放。
  const raven = ['#273153', '#151a32', '#516895'];
  const redhead = ['#da322f', '#851837', '#ff8051'];
  const blonde = ['#ffd25c', '#d9772f', '#fff6b9'];
  const chestnut = ['#804038', '#452139', '#cf7654'];
  const ginger = ['#fb702e', '#c62e31', '#ffcb4b'];
  const snow = ['#f9fcff', '#97abd3', '#d5f4ff'];
  const auburn = ['#ac292f', '#621a3c', '#ef5436'];
  const forest = ['#175846','#0f2934','#3a9970'];
  const base = 'M50 13C23 13 14 28 16 54L18 66Q20 80 41 89Q50 94 59 89Q80 80 82 66L84 54C86 28 77 13 50 13Z';
  function face(colors=skin, point=false,bald=false) {
    const [f,s,h] = colors;
    return S(P(point?'M23 52L4 40Q6 66 22 69Z':'M22 52Q6 44 9 60Q10 70 24 68Z',f,3.5) +
      L(point?'M11 51L18 57L16 61':'M13 57L18 61L15 62',1.8,s)) +
      P(base,f) +
      P(bald?'M61 16Q82 31 74 57L78 62Q72 83 39 87Q56 96 74 79Q82 71 82 58Q87 26 61 16Z':'M17 54L31 35L40 38L56 31L68 40L72 37L78 59L72 75Q62 86 35 84Q46 96 65 86Q82 75 83 62L84 37L72 23L50 15L24 23L16 39Z',s) +
      (bald?P('M21 40Q23 18 48 17L40 21L44 21L27 34Z',h):'')+P('M21 62Q22 67 27 70L34 66L30 61Z',h) + P(base,'none',3.6);
  }
  function eye(iris='#358bb3',woman=false,style='bold') {
    const curved = style==='soft', angry = style==='mad';
    return (woman ? P('M19 45L24 47L20 42Q31 49 43 49L45 55L40 56L27 56Z',K) : '') +
      P(curved?'M22 52Q27 44 42 49Q46 61 34 61Q25 61 22 52Z':
        'M22 48Q35 47 43 52Q44 61 34 61Q24 60 22 48Z',W,2.2) +
      E(34,54.5,6.3,7.1,K) + E(34,55,4.7,5.2,iris) + E(34,53.5,3.7,4.6,K) +
      C(32,52,2,W) + (woman?C(36.8,56.8,1,W):'') +
      L(curved?'M22 51Q28 44 42 49':'M22 48Q33 47 43 52',woman?3.5:2.7) +
      (angry?L('M24 62L32 64',1.9):'');
  }
  function brows(woman,style='bold',color=K) {
    if(style==='none') return '';
    if(style==='mad') return S(P('M18 36L31 38L47 46L48 50L35 47L22 43Z',color));
    const a = P(woman?'M21 41Q30 34 44 44Q31 40 21 41Z':'M19 37Q29 35 45 44L44 48Q29 41 22 42Z',color,woman?1.7:0,color);
    const b = P(woman?'M22 40Q32 33 43 41Q31 37 22 40Z':'M21 37Q37 29 44 39L43 43Q31 37 21 41Z',color,woman?1.4:0,color);
    return style==='soft'?S(b):style==='raised'?b+flip(a):S(a);
  }
  function features(colors=skin,woman=false,look='stern',style='bold',iris='#358bb3',brow=K) {
    return eyelids(S(eye(iris,woman,style))) + brows(woman,style,brow) +
      (woman ? P('M50 60L46 65L54 65L51 67L45 65Z',colors[1])+L('M49 66L52 65',1.6) : nose(colors)) +
      mouth[look];
  }
  const whorl = (f,s,h) => P('M14 53Q7 39 13 28L9 31Q8 14 28 15Q27 7 46 10Q62 1 74 13L71 10Q96 16 85 54L77 44L75 33L63 36L65 30Q51 37 31 32L24 42L23 38Z',f,3.6) +
    P('M19 22Q30 14 43 16L37 19Q50 14 65 14Q57 17 53 22Q40 27 25 25L31 21Z',h) +
    P('M74 16Q79 24 68 30L77 28L83 44Q88 21 74 16ZM15 29L15 48L23 31Z',s);
  const swept = (f,s,h) => P('M17 55Q7 42 14 27L7 23L19 22Q20 11 38 12Q49 4 70 6L63 11Q92 10 83 54L75 31L65 27Q55 28 50 40Q38 29 27 30Z',f,3.6) +
    P('M15 30Q23 19 39 20L32 23L52 20L40 24L52 33L31 26L22 25L17 39ZM73 15Q85 22 83 40L76 25L66 22Z',s) +
    P('M20 22Q31 13 44 16L40 18Q51 10 64 11L51 19L62 17L49 27L40 23L47 21Z',h);
  const streaks = c => S(P('M13 34L18 26L28 29L22 33L20 43L16 51Z',c,1.9) +
    P('M18 30L20 30L17 45Z',W));
  const fringe = (f,s,h) => P('M16 57Q3 42 15 25L8 26Q19 8 38 10Q53 3 73 12Q93 20 84 56L76 43L68 34L69 42L55 30L47 47L44 34Q39 43 26 46L29 38Z',f,3.6) +
    P('M11 36L26 27L22 35L39 26L36 39L47 27L49 38L55 25L66 34L64 28L82 44Q85 24 72 17L64 23L51 18L33 20Z',s) +
    P('M18 31Q24 16 46 14L39 18L60 12L53 19L63 18L49 25L41 22L31 28L32 23Z',h);
  const bowl = (f,s,h) => P('M16 56Q5 41 15 24Q23 7 50 7Q77 7 85 25Q94 44 84 56L76 39L53 40L50 34L48 40L23 39Z',f,3.6) +
    P('M15 32L23 36L76 35L74 20Q84 27 85 44L79 37L52 38L50 30L47 38L23 37L16 48Z',s)+
    P('M20 28Q26 13 49 13L39 18H57L45 23L29 27L32 21Z',h);
  const waves = (f,s,h) => P('M17 56Q9 42 13 19L9 12Q16 14 26 12Q42 6 65 11L75 9L87 15L85 54L75 38L72 29Q52 33 27 29L25 40Z',f,3.6) +
    P('M13 17L18 42L23 25Q42 28 66 24L76 25L82 43L83 17L73 21L58 19L30 22Z',s)+
    L('M23 17Q32 13 42 15T61 15L70 16',2.8,h);
  const quiff = (f,s,h) => P('M15 50L11 25L17 26Q23 7 46 9Q65 11 74 6L69 13Q95 12 84 52L76 43L72 31Q39 41 26 31L23 43Z',f,3.6) +
    P('M14 28L18 45L23 28L39 32Q59 34 72 20L64 31L75 26L83 45Q87 19 74 17L61 26L34 21Z',s) +
    P('M20 28Q25 15 43 13L38 17L62 14L54 20L63 18L49 25L31 22L35 18Z',h);
  const stache = (f=K) => S(P('M50 69Q42 62 36 69Q33 72 29 68Q32 77 41 73L50 71Z',f,1.5));
  const beard = (f=K,h='#566782') => P('M21 59L32 73L39 78L46 80H54L61 78L68 73L79 59L77 74L64 88L50 95L36 88L23 74Z',f,2.5)+
    L('M29 75L37 82L43 83M48 85L50 90',1.9,h);
  const goatee = (f=K) => P('M38 83L45 81L50 78L55 81L62 83L56 90L50 94L44 90Z',f,2.2)+L('M46 84L50 88',1.8,'#5d6478');
  function man(hair=whorl, locks=raven, colors=skin, look='stern', style='bold', iris='#357dbc', trim='', point=false) {
    return face(colors,point)+features(colors,false,look,style,iris)+hair(...locks)+trim;
  }

  function back(locks,kind='wave') {
    const [f,s,h] = locks;
    if(kind==='crop') return '';
    if(kind==='bob') return P('M49 11Q8 7 11 46L7 74L16 71L13 78Q49 91 87 78L84 71L93 74L89 46Q92 7 49 11Z',s,3.5) +
      S(P('M15 34L12 69L19 59L24 75L32 78L25 39Z',f));
    if(kind==='bush') return P('M18 18Q21 6 39 10Q52 3 61 10Q79 4 83 23Q99 28 91 44Q101 53 91 63Q102 79 87 81Q85 94 64 90L35 90Q14 94 14 81Q2 78 9 65Q-1 55 9 44Q4 28 18 18Z',s,3.8) +
      S(P('M20 24Q6 26 13 43Q4 55 14 63Q7 74 20 78Q18 69 25 70L27 33Z',f) +
        P('M12 48L11 55L14 51L18 57L17 46L22 39L12 42Z',h));
    if(kind==='straight') return P('M48 9Q12 9 11 46Q13 73 5 89L19 86L17 94L31 88L35 94H65L69 88L83 94L81 86L95 89Q87 73 89 46Q88 9 48 9Z',s,3.6) +
      S(P('M15 38L11 85L18 80L22 88L25 75L23 37Z',f)+L('M15 76L18 57',2.6,h));
    return P('M49 10Q10 6 10 39Q1 55 12 62Q12 73 5 75Q7 87 23 83Q18 89 15 89Q30 98 42 89H58Q70 98 85 89Q82 89 77 83Q93 87 95 75Q88 73 88 62Q99 55 90 39Q90 6 49 10Z',s,3.6) +
      S(P('M15 34Q5 55 17 63Q19 73 10 76Q24 82 24 72Q32 83 22 88Q41 92 38 76L25 38Z',f)+
        P('M12 45Q7 55 16 60L15 55L22 62L19 43Z',h));
  }
  function tresses([f,s,h],cut='part') {
    if(cut==='part') return P('M20 64Q9 55 11 33Q16 6 41 8L50 11Q76 1 87 25Q96 46 83 68L76 59L76 41Q56 36 50 23Q45 32 27 39L23 47L25 57Z',f,3.5) +
      P('M18 59Q13 46 21 31L33 25L50 17L58 23Q78 23 83 42L87 37L82 63L78 55L78 39Q59 36 50 20Q46 31 26 37L21 46L23 56Z',s) +
      P('M16 37Q19 11 42 13L33 17L42 16L31 22L33 24L23 29L24 24ZM55 13Q76 8 84 29L70 20L73 25L64 21Z',h) +
      L('M50 12L50 18',1.7,K);
    if(cut==='bob') return P('M13 65Q6 39 14 23Q21 6 52 7Q91 8 89 42L87 67L79 58L74 36L69 38L61 31L64 38L44 37L39 31L39 38L26 37L21 49L24 59Z',f,3.6) +
      P('M16 31L17 56L24 34L37 36L38 26L45 35L62 36L57 26L68 35L76 31L85 57L84 31L74 22L54 29L32 26Z',s) +
      P('M18 30Q28 12 50 13L43 17L64 13L55 18Q72 14 81 29L70 24L72 27L56 22L47 26L49 22L32 25L36 21Z',h);
    if(cut==='curl') return P('M19 63Q5 56 10 38Q4 17 27 15Q34 2 55 9Q73 3 79 18Q97 18 90 39Q97 55 82 65Q86 55 76 48Q79 38 72 31Q61 39 50 27Q40 40 27 31Q20 35 24 47Q16 53 19 63Z',f,3.5) +
      P('M12 36Q14 22 28 23Q35 12 53 16L45 19Q65 14 72 24Q84 21 87 41L84 56L78 47L78 36L71 27Q60 35 50 24Q40 36 27 28L19 35L17 52L12 43L18 37Z',s) +
      P('M14 28Q18 17 31 19Q39 6 52 13L45 14L53 15L38 19L40 15L30 22L30 25L23 23ZM57 13Q71 6 77 22Q87 19 87 31L79 25L72 26L70 19Z',h) +
      L('M40 28Q31 29 34 22M66 28Q58 27 61 21',2,K);
    if(cut==='side') return P('M17 58Q8 44 14 29Q22 5 56 8Q68 5 75 14Q95 23 84 59L77 49L72 31L62 23Q50 43 24 40L22 50Z',f,3.6) +
      P('M15 40Q45 36 63 17Q83 21 83 52L76 40L74 30L61 21Q49 40 22 38L17 50Z',s) +
      P('M18 33Q29 11 49 13L41 20L57 14L51 22L34 29L38 22L28 29L29 24ZM69 14Q82 15 84 36L75 24L78 26Z',h);
    return P('M22 64Q13 60 17 48Q-1 37 11 22Q16 9 39 12Q56 2 70 12Q94 13 87 39L83 59L77 50L73 32L60 24Q52 42 29 43L26 40Z',f,3.6) +
      P('M10 27Q26 45 46 25L37 26L57 14L55 19L68 19L83 29L83 48L75 31L59 21Q47 43 27 39L22 52L19 45Q9 39 10 27Z',s) +
      P('M14 31Q9 17 35 16L29 21L51 11L43 19L50 17Q36 29 24 24L30 20L18 23Z',h) +
      L('M24 32Q31 36 39 31M69 15Q83 18 83 30',2.1,h);
  }
  function woman(locks, cut='part', kind='wave', look='wink', colors=skin, style='bold', iris='#2b8e83', trim='') {
    return back(locks,kind) + face(colors) + features(colors,true,look,style,iris) + tresses(locks,cut) + trim;
  }
  const antenna = (color=gold, left='M27 31Q25 21 12 8',x=12,y=8) => S(L(left,5,K)+L(left,2.2,color)+C(x,y,3,color,2));
  cast[5] = () => woman(raven,'bob','bob','wink',skin,'raised','#784336') +
    S(P('M14 45L20 51L18 65L11 61Z',gold,2.3) + bolt(15,57,2.2)) + antenna();
  cast[15] = () => woman(redhead,'bob','bob','gloss',skin,'bold','#2eb48c') +
    S(C(17,69,3,gold,1.9)) + L('M51 34L56 23L58 34',1.5,wine);
  cast[25] = () => woman(forest,'curl','bush','joy',jade,'raised','#13876a') +
    S(P('M17 55Q26 62 19 71L24 68Q21 84 11 74Q15 73 13 66Q10 63 17 55Z',forest[0],2.2)+
      L('M16 61Q21 65 17 68',1.8,forest[2]));
  cast[8] = () => woman(auburn,'part','wave','gloss',skin,'bold','#bf2966') +
    P('M11 9L33 17L50 33L67 17L89 9L85 58L74 80L70 65L77 47L75 28L50 45L25 28L23 47L30 65L26 80L15 58Z',red,3.4) +
    S(P('M15 15L25 20L19 22L21 49L18 45Z','#ff9465') +
      P('M18 57L26 70L28 65L21 48L24 27L50 42L49 37L20 21Z',wine)) +
    P('M44 31L50 24L56 31L50 42Z','#ff3555',2.2) + gleam(50,31,4,'#ffef97');
  cast[80] = () => man(swept,raven,skin,'flat','raised','#4671c9',
    streaks(snow[0])+stache()+goatee()+S(L('M28 65L35 62M37 49L39 51',1.5,'#703f47'))) +
    P('M38 11Q48 6 56 10L51 14L63 13L50 18L41 17Z',raven[2]);

  // 索尔与埃里克的战盔共用羽翼，鼻甲、胡须单独装配。
  const wing = P('M24 35Q13 22 4 7L4 28Q4 44 18 52L18 62L27 46Z',ice,3.3) +
    P('M8 25Q16 34 18 35L19 31L23 40L17 46Z',steel) +
    L('M6 26Q14 35 21 39M9 37L18 43',1.8,slate);
  function thor(eric) {
    const b = ['#ffcf48','#d98224','#fff397'];
    return back(b,'straight') + face() + (eric?mouth.flat:features(skin,false,'smirk','bold','#31b4e4','#6f381e')) +
      S(P('M15 36H24Q18 54 26 68Q31 81 19 91L19 83L9 89Q13 80 12 68Z',b[0],2.7) +
        L('M18 55Q19 69 16 79',2.3,b[2])) +
      (eric ? beard('#d47923',b[0])+stache('#df8328') +
        S(P('M17 39L48 43L50 58L36 63L25 64L19 56Z',steel,2.6)) +
        inkEyes('#c1f6ff')+P('M44 39H56L55 60L50 66L45 60Z',ice,2.2) : '') +
      P('M12 47Q11 8 50 8Q89 8 88 47L73 39Q50 32 27 39Z',steel,3.6) +
      P('M24 32Q28 13 52 12L37 19L45 18L35 27Z',W) +
      P('M61 12Q82 16 85 41Q79 37 70 32L72 28Z',slate) +
      P('M14 39Q50 17 86 39L85 46Q50 26 15 46Z',ice,2.3) +
      L('M58 12L64 29',1.8,slate) + S(wing + bolt(19,47,5,slate)) +
      (eric?'':P('M46 29L50 23L54 29L50 35Z',W,1.9));
  }
  cast[2] = () => thor(false);
  cast[51] = () => thor(true);

  function hulk(scarlet) {
    const [f,s,h]=scarlet?['#fa3c37','#a71940','#ff8858']:['#78d34c','#258a49','#d3f66e'];
    const head='M14 38L20 20H80L86 38V64Q86 76 74 79L67 88L56 92H44L33 88L26 79Q14 76 14 64Z';
    return S(P('M23 53Q4 43 7 61Q8 71 20 68Z',f,3.4) + L('M11 57L18 62L13 63',2,s)) +
      P(head,f,3.7) + P('M15 43L27 34L39 37L45 32L66 34L74 30L81 49L71 54L80 65L68 74L66 83L43 90L56 90L68 85L74 78L84 70V24L17 26Z',s) +
      P('M23 63L35 66L26 70ZM37 34L54 30L62 33L55 37H43ZM35 80L50 83L62 80L55 86L41 85Z',h) + P(head,'none',3.6) +
      P('M13 49L9 28L13 29L10 20L20 21L19 12L27 15L38 8L42 11L54 6L60 10L76 8L74 14L88 15L84 24L91 25L86 50L78 37L76 31L69 35L68 26L59 31L53 27L53 33L38 29L39 35L29 29L25 36L23 32Z',K,2.8) +
      P('M15 30L23 21L27 27L35 16L39 24L46 14L49 22L61 16L60 22L79 18L74 28L69 22L53 24L46 21L39 27L30 25L29 30L24 26L19 34Z',scarlet?'#6a2939':'#295543') +
      S(P('M19 45L31 43L47 50L48 57L43 61L28 63L19 56Z',s)+
        P('M17 38L31 39L44 46L47 43L48 53L36 51L24 47Z',K) +
        L('M27 36L37 39M20 59L27 63M31 64L26 68',1.9,s)) +
      eyelids(S(P('M21 45L45 52Q41 62 29 58L23 54Z',scarlet?'#ffbd26':W,2.5) +
        E(35,53,4.5,4.7,K)+C(35,53,3,scarlet?gold:'#7eba2b')+C(35,53,2,K)+C(34,52,1.5,W))) +
      P('M44 57L39 64L50 67L61 64L56 57L54 62H46Z',s) +
      L('M41 64L46 63L50 65L54 63L59 64',2.1) +
      P('M25 76Q27 64 41 68Q50 70 59 68Q73 64 75 76L66 79L51 77L34 79Z',W,3.2) +
      L('M30 74L41 72L49 74L59 72L70 74M38 69V73M45 74V77M55 74V77M62 69V73',1.65) +
      L('M42 82Q51 85 58 82',2,s);
  }
  cast[3] = () => hulk(false);
  cast[83] = () => hulk(true);

  function vision(junior) {
    const [f,s,h] = junior ? ['#9dd236','#205854','#eff98a'] : ['#36a25e','#155348','#93e160'];
    return dome([f,s,h]) + S(P('M14 43L8 48V62L18 68L24 55Z',s,2.7) + L('M13 50V59',2,gold)) +
      P('M50 30Q69 8 77 32L81 59L71 77L59 88L50 90L41 88L29 77L19 59L23 32Q31 8 50 30Z',red,3.6) +
      P('M51 31L60 27L68 26L74 42L70 61L61 77L47 88L59 87L70 75L79 58L76 35L71 24Q62 19 51 31Z',wine) +
      S(P('M22 36L31 26L44 33L31 32L26 46Z','#ff9954') +
        P('M24 50L43 54L42 60L31 64L37 74L26 65Z',wine) +
        L('M24 40L35 41L45 48',2.6,'#671536') + L('M25 56L36 61L34 65',1.8,'#731636')) +
      eyelids(slash(junior?'#ffee52':ice)) +
      P('M49 53L44 65L52 66L57 64L51 62Z',wine)+L('M46 65L51 66L55 65',2) +
      L('M41 75L45 74H55L59 75',2.3)+L('M46 80H54',1.6,'#ff8a68') +
      P(junior?'M46 12H54L58 35L50 44L42 35Z':'M50 15L59 29L50 43L41 29Z',gold,2.7) +
      P('M50 19L50 38L44 29Z','#fff7b5') + luminous(gleam(49,28,6));
  }
  cast[13] = () => vision(false);
  cast[68] = () => vision(true);

  function ant(id) {
    const silver = id===72 ? [ice,slate,W] : metal;
    const shell = dome(silver) +
      S(P('M13 38L8 41L7 63L17 69L23 57Z',slate,2.8) +
        P('M9 43L14 46L15 59L9 55Z',id===58?red:ice,1.9) +
        P('M19 38L29 25L39 31L42 43L31 39Z',ice) +
        L('M19 39L31 37L44 46',1.9,slate)) +
      antenna(id===72?K:slate, 'M28 32L17 7',17,7) + S(bolt(28,32,3));
    if(id===4) return shell + P('M19 64Q26 55 39 61L50 58L61 61Q74 55 81 64L78 74Q67 89 50 91Q33 89 22 74Z',slate,2.9) +
      jaw()+mouth.stern + S(P('M19 46Q32 38 45 50L44 55Q28 63 19 46Z',K,2.5)) +
      eyelids(S(P('M23 46L42 52Q31 59 23 46Z',W)+C(33,51,3,K))) +
      P('M42 48L50 51L58 48L60 58L50 65L40 58Z',steel,1.9)+L('M32 62L42 59L50 65L58 59L68 62',2.3) +
      P('M44 60L50 51L53 60Z',W) + P('M31 83Q50 88 69 83L61 91H39Z',slate,2.7);
    const modern=id===58;
    return shell +
      P('M42 11H58L57 23L52 35H48L43 23Z',modern?red:black,2.1) + L('M46 14L49 26',2.3,W) +
      S(P('M16 44L26 42L46 50L44 62L31 68L19 60Z',slate,2.8) +
        luminous(P(modern?'M21 40Q30 46 43 49L42 58Q21 68 21 40Z':'M17 43L45 50L44 55L30 60L20 55Z',modern?red:K,3.6) +
        (modern?P('M23 44L31 49L27 56Z','#ffba8b')+L('M32 58L40 54',1.5,wine):L('M23 48L40 53',1.7,W))) +
        P('M20 62L30 65L42 61L50 64V88L39 87L27 78Z',steel,2.6) + L('M28 70L36 73L40 69',2.2,slate) +
        bolt(29,76,5,black)) +
      P('M44 50L50 43L56 50L57 62L50 69L43 62Z',ice,2.5) +
      P('M49 47L55 53L54 61L50 65Z',slate) +
      (modern?P('M42 66H58L63 73L59 90L50 94L41 90L37 73Z',black,3) +
        P('M42 69H58L55 86H45Z',steel,1.7)+L('M46 73L47 82M54 73L53 82',2.6)+L('M46 89H54',2.6,red)
        : C(50,79,13,slate,3)+C(50,79,8,K)+L('M45 75H55M44 79H56M45 83H55',1.7,steel));
  }
  [4,58,72].forEach(id => { cast[id] = () => ant(id); });

  // 双层眼罩、护目镜与额饰。眼罩背后的脸省去被挡住的双眼。
  const maskShapes = {
    narrow:'M13 42L28 40L50 48L72 40L87 42L78 61L64 64L50 58L36 64L22 61Z',
    swept:'M8 31L35 41L50 50L65 41L92 31L81 60L69 65L50 60L31 65L19 60Z',
    peak:'M14 42L27 28L50 47L73 28L86 42L81 61L67 66L50 58L33 66L19 61Z',
    round:'M14 39L28 36L50 44L72 36L86 39L82 59L67 65L50 58L33 65L18 59Z'
  };
  function mask(tones=night,shape='swept',glass=W) {
    const [f,s,h]=tones;
    return P(maskShapes[shape],f,3.3) +
      S(P('M18 43L31 43L45 50L35 49L22 50Z',h) + P('M21 54L35 59L49 53L49 58L33 63L24 60Z',s))+
      (glass===W?eyelids(slash(),f===W?K:ice):luminous(slash(glass)));
  }
  function shades(lens='#ad1846',shine='#ff545f',frames=K) {
    return L('M15 48L50 50L85 48',4,frames) +
      S(P('M14 43L31 41L48 44L45 56Q42 64 28 62Q17 61 14 43Z',lens,3.7,frames) +
        luminous(P('M18 46L33 44L24 55L21 53ZM37 44L41 45L34 54L30 54Z',shine)) +
        L('M19 46L27 45',1.6,W));
  }
  function blind(locks,cut,kind,look,cover,colors=skin) {
    return back(locks,kind) + face(colors) + nose(colors) + mouth[look] + tresses(locks,cut) + cover;
  }
  const jewel = (gem='#27d9bf') => P('M14 28L43 35L50 24L57 35L86 28L82 35L58 40L50 47L42 40L18 35Z',gold,2.4) +
    P('M50 29L55 37L50 43L45 37Z',gem,1.7) + gleam(49,36,3);
  const earrings = (gem=gold) => S(C(15,67,3.4,gem,2.2)+P('M15 70L20 76L15 84L10 76Z',gem,2)+gleam(15,76,3));
  const highEars = (f=black,h=slate) => S(P('M15 34L13 9L35 25Z',f,3.4)+P('M17 25L17 15L26 23Z',h));
  cast[9] = () => man(swept,snow,skin,'smirk','mad','#449fbe',streaks(steel)) +
    S(P('M25 26Q9 23 5 6Q13 13 26 11Q37 12 47 27L37 23L43 29L31 26Z',W,2.6) +
      P('M11 13Q33 17 36 23L24 20L28 23Q19 23 11 13Z',steel));
  cast[10] = () => dome(purple) +
    P('M44 11L50 4L56 11L54 40L50 47L46 40Z','#633095',2.5) + L('M49 11V32',2,'#d081ff') +
    jaw() + mask(['#7840be','#462276','#cf87fb'],'narrow') + mouth.flat + stache('#442038');
  cast[11] = () => man(whorl,chestnut,skin,'grin','raised','#724028',
    beard(chestnut[1],chestnut[2])+S(P('M16 36L24 31L25 63L19 56Z',chestnut[1],2))) +
    P('M15 29Q50 21 85 29L83 36Q50 30 17 36Z',gold,2.2) +
    S(C(27,31,2.1,ochre)+L('M31 29L41 28',1.8,W));
  cast[14] = () => dome(night) + jaw() + P('M41 13L50 5L59 13L52 44H48Z',gold,2.6) +
    P('M50 8V39L55 17Z',ochre) +
    P('M13 43L32 36L50 46L68 36L87 43L79 61L64 60L50 67L36 60L21 61Z',gold,2.5) +
    inkEyes(ice)+mouth.stern;
  cast[16] = () => woman(raven,'part','straight','wink',['#ffd499','#db965d','#ffffd7'],'raised','#3e9a69') +
    P('M28 18L50 7L72 18Q61 24 50 40Q39 24 28 18Z',black,2) +
    P('M38 17L50 12L57 14L48 18L49 28Z',raven[2]) +
    antenna(black,'M39 22Q35 7 18 6',18,6) + S(C(16,71,4,'#47c66b',1.9));
  const blueFur=['#398cc8','#1c4e8f','#7de0fb'];
  const catLocks=(f,s,h)=>S(P('M50 23L35 13L30 18L6 8Q9 25 15 33L10 33L22 54L26 41L29 47L31 30L50 35Z',f,3.2)+
    P('M10 14L34 25L25 24L29 32L22 28L24 39Z',h)) + P('M39 26L50 20L61 26L53 36L50 40L47 36Z',f);
  cast[17] = () => man(catLocks,['#16356a',K,'#3768a0'],blueFur,'snarl','mad','#e2c93b',
    S(P('M15 48L23 60L34 67L26 66L30 75L15 70L17 66L7 66Z','#19376a',2.3) +
      L('M14 63L21 67L19 62',1.7,blue)) + P('M43 61H57L54 66H46Z','#162849',1.7),true);
  cast[18] = () => face(skin,false,true) + features(skin,true,'gloss','raised','#25b99b') + earrings(steel) +
    L('M48 35L50 29L52 35',1.8,'#c86739');
  cast[19] = () => back(redhead) + highEars(black,'#f17552') + face() + nose() + mouth.wink +
    P('M15 44L14 14L26 23Q50 7 74 23L86 14L85 44L79 54L50 46L21 54Z',black,3.4) +
    S(P('M18 34L21 24L25 31L32 29L39 36L28 34Z','#537494')) + mask(night,'narrow');
  cast[20] = () => face()+nose()+mouth.smirk+whorl(...chestnut)+mask(night,'narrow') +
    P('M16 35L23 13Q33 6 50 13Q67 6 77 13L84 35Z',black,3.5) +
    P('M28 29L32 14L47 18L39 20L38 30Z','#3978ad')+L('M22 29H78',5,'#89513d') +
    P('M3 26Q25 42 50 31Q75 42 97 26L93 41Q75 37 50 44Q25 37 7 41Z','#232942',3) +
    L('M10 35Q26 40 43 36',1.9,steel);
  cast[21] = () => face() + nose() + mouth.grin + whorl(...raven) +
    P('M23 21Q9 27 17 33Q27 36 25 27Q32 38 41 30Q45 38 53 35L57 27L48 21Z',raven[0],2.4) +
    L('M22 25Q18 29 23 29M32 25Q32 30 38 27',2.4,raven[2])+shades();
  cast[22] = () => blind(blonde,'swoop','wave','wink',mask());
  cast[23] = () => face(brown) + nose(brown)+mouth.stern + waves(...raven) +
    S(P('M24 41L4 30L12 46L21 50L15 52L29 59Z',ice,2.5)+L('M9 36L20 43',2,slate)) +
    mask([ice,steel,W],'narrow',gold) + P('M45 52L50 43L55 52L50 63Z',gold,2);
  cast[24] = () => woman(ginger,'curl','bush','snarl',['#ffab47','#d66529','#ffe395'],'bold','#267c39') +
    S(P('M18 33L12 14L29 21Z','#c4552a',2.8)+P('M19 27L16 19L23 22Z','#ffccb6')) +
    S(P('M15 36L28 45L17 44ZM20 59L34 64L21 64ZM22 68L34 71L26 73ZM30 31L40 43L34 32Z',K) +
      L('M26 66L8 64M29 70L9 72',1.6)) +
    P('M43 63L50 61L57 63L50 68Z','#552034',1.9);

  // 石块、兜帽与铜盔各有独立外形。
  const shawl = ([f,s,h]) => P('M50 5Q74 5 85 26L94 67L87 86L70 90L50 95L30 90L13 86L6 67L15 26Q26 5 50 5Z',f,3.7) +
    P('M58 10L78 26L87 67L82 78L65 86L49 91L23 81L12 69L17 50L24 54L29 74L49 79L73 68L69 38Z',s) +
    P('M16 54Q21 14 49 10L37 19L41 19L26 32Z',h) +
    P('M18 63Q18 38 34 27L50 42L66 27Q82 38 82 63L70 79L50 88L30 79Z',K,2.8) +
    S(L('M11 66L19 77L36 86',2.5,s)+L('M18 44L20 33L31 18',2.1,h));
  cast[26] = () => blind(raven,'curl','bush','gloss',mask([W,steel,W],'peak',W),deep) +
    S(C(21,71,4,gold,2) + L('M28 34L41 44',3.8,W)) + L('M38 16Q33 14 29 19M60 17Q64 13 69 17',2.1,slate);
  cast[27] = () => man(swept,auburn,skin,'grin','raised','#329680',
    S(P('M13 31L26 25L20 35L21 53L15 44Z',auburn[1],2)),true) +
    P('M30 22L22 16L40 17L47 12L55 16L73 13L65 21Q53 19 50 29Q43 19 30 22Z',redhead[0]) +
    L('M37 18L46 16L53 20',2.2,redhead[2]);
  cast[28] = () => blind(blonde,'part','wave','gloss',
    S(P('M10 26L29 36L47 49L27 53L18 50Z',black,2.8)+L('M16 33L31 42',2.1,steel)) +
    mask(night,'swept','#96eaff') + S(P('M22 45L34 48L27 53Z',W)));
  cast[30] = () => man(swept,raven,skin,'stern','mad','#70947a',
    P('M24 29L35 24L50 35L65 24L76 29L59 29L50 40L41 29Z',K) +
    S(P('M15 28L23 30L19 61L16 53Z',black,1.7) + L('M25 65L34 63M36 69L32 75',1.7,'#9d503b')),true);
  cast[31] = () => {
    const rock='#e66e29', sand='#ffad40', umber='#91412b';
    return P('M10 36L18 22L35 11H65L82 22L90 36L93 57L87 74L72 87L57 92H43L28 87L13 74L7 57Z',rock,3.9) +
      P('M13 35L20 24L34 15L59 13L70 21L45 27L36 35L24 37ZM17 60L32 55L38 63L23 68ZM38 80L57 77L65 83L51 89L41 86Z',sand) +
      P('M82 28L78 42L90 51L76 55L68 69L73 78L55 90L70 86L85 73L91 57Z',umber) +
      S(L('M28 17L34 27L23 38L11 34M34 27L49 23M10 55L20 58L18 70L28 74L30 86M31 56L37 63L28 74M39 76L47 82L42 90',2.1,'#733635')) +
      L('M50 13L47 24L54 36M55 79L57 86L65 89',2,'#733635') +
      P('M15 44L50 48L85 44L74 61L56 59L50 62L44 59L26 61Z',K) +
      eyelids(S(P('M20 48L44 53Q36 62 24 55Z',W)+C(34,54,4.5,K)+C(34,54,2.9,blue)+C(33,53,1.6,W))) +
      P('M6 40L16 33L31 35L40 32L50 36L60 32L69 35L84 33L94 40L90 48L72 47L50 54L28 47L10 48Z',sand,3.4) +
      S(P('M10 41L25 40L43 45L49 51L25 45L11 46Z',rock)+L('M27 36L23 42L29 46M39 34L38 41L44 48',1.8,'#7b3527')) +
      P('M44 52H56L62 63L54 68H46L38 63Z',rock,2.2)+P('M46 55L53 55L49 61L42 62Z',sand) +
      P('M26 76L34 70L50 71L66 70L74 76L57 75L50 77L43 75Z',K,1.6) + L('M40 81H60',2,umber);
  };
  cast[32] = () => face(skin,false,true) + features(skin,false,'flat','mad','#6358c4') +
    S(P('M17 56Q6 35 8 16L15 23L18 14L27 23L21 32Z',black,3) +
      L('M14 24L18 33L19 26',2,slate)+L('M27 65L36 63M37 70L33 78',1.8,'#954938')) +
    stache()+goatee();
  cast[33] = () => shawl([ice,'#95abce',W])+luminous(slash('#9df6ff','#26334e'))+
    P('M58 16Q47 15 47 24Q47 31 56 32Q43 37 40 24Q42 11 58 16Z',W,1.7,slate) +
    L('M22 74L49 90L73 79M25 79L44 91',2.2,W);
  cast[34] = () => woman(raven,'part','straight','gloss',tan,'bold','#a45818') + jewel() + earrings() +
    S(P('M13 26L24 23L40 35L24 33Z','#ef5327',2.3));
  cast[36] = () => dome(['#b6442e','#642239','#ff9954']) +
    S(P('M26 39Q4 30 5 11Q13 19 32 20L42 33Z',gold,3) +
      P('M10 18Q20 28 29 30L25 36Q14 30 10 18Z',ochre)+bolt(20,42,8,gold)) +
    P('M36 10L50 6L64 10L57 27H43Z',gold,2.4) + L('M44 13L50 17L56 13',2.6,W) +
    P('M22 39L50 42L78 39L76 72L63 84H37L24 72Z',skin[0],3) +
    eyelids(S(eye('#b9571b')))+brows(false,'mad')+nose()+mouth.stern+L('M38 85H62',4,'#621e2a');
  cast[37] = () => man(whorl,chestnut,skin,'flat','raised','#387caa',streaks(snow[0]) +
    S(L('M26 62L31 64M33 70L31 75',1.7,'#b46a5d'))) + L('M38 32Q44 38 50 30',3.2,chestnut[1]);
  cast[38] = () => woman(blonde,'curl','wave','wink',skin,'soft','#2784c0') +
    S(C(16,71,3.5,ice,2)) + gleam(22,25,6);
  cast[40] = () => man(quiff,blonde,skin,'smirk','bold','#208cc5') +
    P('M15 28L27 24L32 31L68 31L73 24L85 28L80 41L71 36H29L20 41Z',black,2.8) +
    P('M32 29H68V35H32Z',gold,1.9)+L('M49 28L53 26L55 34',2.7,W);
  cast[41] = () => man(whorl,blonde,skin,'flat','soft','#4c93c5') +
    S(P('M11 58L16 55L19 61L15 62Z',ochre)+L('M27 26L39 23',1.8,'#d26526')) +
    P('M53 11L47 20L69 13L62 23L75 18L66 28L53 29L47 25L41 25Z',gold);
  cast[42] = () => woman(raven,'swoop','wave','gloss',skin,'raised','#379d5c') +
    S(P('M14 65L19 72L14 78L9 72Z','#37bd85',2.4) + gleam(14,71,2.7));
  cast[43] = () => dome(ruby) +
    P('M38 10Q50 6 62 10L60 35L84 34L85 49L77 66L50 91L23 66L15 49L16 34L40 35Z',ice,3.8) +
    S(P('M18 38L26 39L24 49L37 70L49 85L25 64L17 49Z',steel)) +
    luminous(P('M46 16L52 15L53 34L60 38L52 36L46 44Z',W) + gleam(36,52,6));
  cast[45] = () => man(waves,chestnut,skin,'teeth','mad','#786029',
    S(L('M25 63L32 64L27 67M41 36L46 40',2,'#9a5338'))) +
    P('M15 40L24 51L22 61L31 76L29 80L20 72L13 59Z','#edac5a')+
    C(14,53,2,'#986134')+C(19,58,1.3,ochre)+C(21,66,2.7,'#b37236')+C(28,69,1.8,'#986134')+C(19,52,1,W);
  cast[46] = () => dome(yellow) +
    S(P('M19 31L27 20L39 40L35 24L41 16L48 46L43 58L34 64L18 58Z',K) +
      P('M16 51L27 62L31 70L27 79L17 65Z',K)) +
    eyelids(slash(gold)) + P('M38 61L50 56L62 61L73 73L66 83H34L27 73Z',deep[0],2.9) +
    nose(deep) + mouth.teeth + P('M43 85H57L50 91Z',K);
  cast[47] = () => dome(purple) +
    P('M19 30Q50 20 81 30L86 50L78 61L67 84L58 90H42L33 84L22 61L14 50Z',steel,3.3) +
    P('M71 30L82 35L84 50L77 61L67 82L57 88L63 73L61 63L68 53Z',slate) +
    P('M19 32Q25 16 46 13L41 22H59L55 13Q75 16 81 32L71 30H29Z',violet,2.3) +
    P('M19 42Q50 39 81 42L78 55Q65 60 51 55Q35 60 22 55Z',K,2.5) +
    luminous(S(P('M22 46L46 47L44 53L24 52Z',red)+L('M25 48L36 49',1.7,ice))) +
    S(L('M22 58L36 63L34 74M44 59L42 65',2.1,slate)) + P('M39 71H61V77H39Z',K) +
    L('M41 74H59',1.6,'#cf81eb') + L('M46 83H54',2.5,ice);
  cast[48] = () => blind(ginger,'part','straight','gloss',
    P('M16 29L37 37L50 47L63 37L84 29L82 56L72 67L60 65L50 60L40 65L28 67L18 56Z',black,3.2)+
    eyelids(S(P('M19 38L44 53Q39 68 27 60L21 53Z',W,2.9)+P('M23 51L31 58L40 57Q30 65 23 51Z',ice))));

  const crest = (f=gold) => P('M50 12L55 23L66 18L62 30L72 35L57 36L50 49L43 36L28 35L38 30L34 18L45 23Z',f,2.5);
  cast[49] = () => man(quiff,raven,tan,'smirk','bold','#4f9acf',
    S(P('M13 56L20 57L28 83L18 78Z',ice,2.1))) +
    P('M37 27Q62 25 54 39L46 44L49 37L41 37Z',black,2) +
    S(L('M12 29L6 47L13 43L8 65L20 48',4,navy) + L('M12 29L6 47L13 43L8 65L20 48',2.1,'#85edff'));
  cast[50] = () => woman(ginger,'swoop','straight','wink',skin,'soft','#3a904f') +
    S(P('M11 44L18 48L14 53L20 58L17 75L14 70L14 65L9 61Z',K,2) +
      L('M12 56L17 58',2.4,'#ffb72e')) + P('M64 11L73 22L72 29L65 24Z',black);
  cast[52] = () => S(P('M15 29L8 10L33 25L39 56L23 71L10 56Z',slate,3.4)) +
    dome(['#547ead','#21314c','#a1d6ef']) +
    P('M16 26L50 43L84 26L80 61L50 92L20 61Z',ice,3.4)+
    P('M50 43L82 30L76 59L50 87Z',steel) + P('M17 37L50 49L83 37L77 56L50 61L23 56Z',K) +
    luminous(S(P('M23 44L48 51V55L28 52Z','#ff3596')+L('M31 49L43 52',1.7,'#ffebe7'))) +
    S(P('M21 55L43 63L50 84L36 64Z',slate) + L('M27 33L47 45',1.8,steel));
  cast[53] = () => blind(redhead,'swoop','wave','joy',
    S(P('M8 23L34 41L19 53L17 41Z',gold,2.5)+P('M14 31L22 45L27 40Z',ochre)) +
    mask(yellow,'swept',ice) + P('M47 47L50 41L53 47L50 57Z',gold,1.6));
  cast[54] = () => man(quiff,chestnut,skin,'stern','bold','#5284b6',
    S(P('M16 36L22 30L24 52L19 62Z',chestnut[1],2.3))) +
    P('M22 24L38 19L61 24Q48 34 52 46Q42 41 42 34L37 38L27 33Z',chestnut[0],2.1) +
    L('M27 25Q39 21 52 28L47 28',2.6,chestnut[2]);
  cast[55] = () => face(deep)+nose(deep)+mouth.grin+waves(...raven)+
    shades('#742043','#ff695d','#291430') + L('M22 42L46 45L50 49L54 45L78 42',2.3,red) +
    P('M41 33L50 31L59 33L50 42Z',gold,2.2);
  cast[56] = () => blind(raven,'part','straight','gloss',
    P('M11 26L31 34L50 46L69 34L89 26L85 57L78 60L73 43L50 56L27 43L22 60L15 57Z',ice,3) +
    eyelids(S(eye('#986037',true))) +
    P('M45 44L50 37L55 44L50 53Z',steel,2.2)+earrings(ice),tan);
  cast[57] = () => dome(ocean) +
    P('M50 28Q35 19 22 31L22 64L30 78L44 90H50Z',skin[0],2.6) +
    P('M50 28L60 16L78 30L80 63L70 78L56 90H50Z',black,3) +
    P('M53 27L60 21L73 30L55 33L61 37L51 42Z',slate) +
    eyelids(eye('#4d86b1')) + P('M20 37L42 42L47 47L32 43Z',K) +
    luminous(P('M54 49L77 42L76 51L62 60L55 55Z',wine,2.4)+C(65,51,5.4,red)+gleam(65,51,5)) +
    L('M43 63L50 66L56 64M37 74L43 72L51 73',2.2) +
    L('M53 73L59 71L64 72M76 58L69 62L63 65L69 71M55 79H61',2.2,slate);
  cast[59] = () => back(blonde,'wave') + dome(ruby) +
    P('M11 43Q4 27 16 15L24 20L29 9L45 14L57 6L61 14L80 13L78 20Q95 28 85 44L74 30L62 32L53 40L46 34L31 30L19 39Z',gold,3.4) +
    P('M16 31L24 23L28 26L34 17L46 24L55 12L55 24L65 20L61 28L48 31L42 25L37 27L30 25Z','#ffffa3') +
    mask([wine,'#5f1431',red],'narrow','#ffeba2') +
    S(P('M15 58L27 63L36 81L42 72L47 89L31 83Z',K)) + L('M44 72H56',2,K);
  cast[60] = () => face(brown,false,true)+features(brown,false,'stern','mad','#8b4623') +
    beard('#341f31','#754342') + stache('#472b33') + S(L('M25 63L31 65',2.3,'#6f302d'));
  cast[62] = () => back(blonde,'straight') + face()+features(skin,false,'stern','raised','#299dc5')+
    tresses(blonde,'part') + S(P('M19 40Q28 56 18 73L24 80L17 89L14 86L16 68L12 64Z',gold,2.5)+
      L('M17 48L18 58L15 63',2.3,blonde[2])) + bristle;
  cast[63] = () => shawl(night) +
    P('M20 45L37 38L50 49L63 38L80 45L73 61L50 65L27 61Z','#253651',2.3) +
    eyelids(slash('#ffe690'),gold) +
    P('M23 62L50 54L77 62L69 79L50 89L31 79Z',black,2.7) +
    L('M23 64L50 57L77 64',2.2,'#be9547') + S(L('M29 69L47 75M34 76L44 80',1.8,K));
  cast[64] = () => P('M37 16L36 4H64L63 16Z',steel,3.1) +
    dome(night) + P('M38 12L42 24L50 30L58 24L62 12V6H38Z',ice,2.3) +
    S(L('M43 9L44 21M47 9V24',1.9,slate)) +
    P('M18 39L50 47L82 39L76 74L66 85L50 92L34 85L24 74Z',skin[0],3.1) +
    P('M14 35L50 44L86 35L83 63L70 73L62 61L50 55L38 61L30 73L17 63Z',black,2.6) +
    eyelids(slash()) + P('M11 29L40 35L50 30L60 35L89 29L84 43L56 49L54 67L50 73L46 67L44 49L16 43Z',gold,2.8) +
    S(L('M17 36L41 42',2.4,W)) + mouth.stern + bristle;
  cast[65] = () => man(fringe,raven,skin,'grin','soft','#825941') +
    P('M42 29Q29 38 29 57L23 47L23 31L32 27Z',raven[0],1.8) + L('M26 39L29 33',1.7,slate);
  cast[66] = () => back(metal,'bob') + face(metal) +
    P('M19 51L28 24L50 34L72 24L81 51L75 69L59 85H41L25 69Z',ice,2.6) +
    S(P('M25 30L39 38L45 47L29 43L21 56Z',slate)+P('M24 58L39 62L42 72L30 66Z',steel) +
      L('M31 68L35 77L43 81',2.1,slate)) +
    P('M11 51Q2 13 32 11Q48 4 66 11Q96 15 89 51L78 58L76 39L67 25L50 36L33 25L24 39L22 58Z',steel,3.3) +
    S(P('M14 39Q17 15 34 15L47 27L32 21L22 32Z',W)+L('M19 48L22 31L31 25',2.1,slate)) +
    luminous(slash(gold))+P('M50 49L45 66L55 66Z',slate) +
    P('M39 73L46 71L50 72L54 71L61 73L51 79L44 77Z','#48234c') + L('M44 74H55',1.7,ice);
  cast[67] = () => blind(blonde,'part','bob','joy',mask(night,'narrow')) +
    S(P('M15 37L28 34L17 58Z',gold,2.3)+C(16,68,3.2,red,2));
  cast[70] = () => blind(raven,'part','wave','gloss',
    P('M20 27L39 34L50 26L61 34L80 27L86 47L77 61L61 65L50 60L39 65L23 61L14 47Z',red,3.4) +
    P('M42 29L50 25L58 29L50 45Z',gold,2.3) +
    eyelids(S(P('M19 40L44 51Q42 62 31 59L23 54Z',W,2.9))));
  const braid = (f,s,h) => S(P('M14 49Q8 59 14 65Q7 72 15 79Q12 87 21 93L25 89Q32 84 26 78Q31 71 25 65Q29 58 20 51Z',f,2.9) +
    P('M14 57L23 61L16 65L25 72L17 77L25 82L22 89L14 83L17 79L11 70L16 65Z',s) +
    L('M15 61L23 65L16 70L25 77L17 81',1.9,h)+L('M17 86L25 86',3.2,K));
  cast[71] = () => woman(blonde,'part','straight','gloss',skin,'mad','#2376bb',
    braid(...blonde)+P('M14 28L50 33L86 28L81 36L50 41L19 36Z',black,2.2) + C(50,36,4,steel,1.8)) +
    P('M76 59L67 63L63 69L70 65Z',black);

  // 漫画表最后两行。81 是封底条码，跳过。
  cast[73] = () => woman(blonde,'part','straight','wink',skin,'raised','#468ed3') +
    S(P('M19 40Q21 49 16 57Q13 75 23 78L19 70Q23 62 22 48L26 36Z',blonde[0],1.9) +
      L('M19 48L18 63',2.2,blonde[2])) + L('M39 15L34 21',2.4,ochre);
  cast[74] = () => dome(yellow) + jaw() + mouth.stern +
    P('M13 41L50 47L87 41L82 66L72 79L68 63L50 66L32 63L28 79L18 66Z',navy,3.2) +
    luminous(slash('#a0ebff')) + crest(red) + P('M50 16L54 32L50 43L46 32Z','#ff8567') +
    S(P('M13 44L22 48L21 60L15 56Z',blue,2.1)) +
    P('M44 46H56L55 60L50 66L45 60Z',gold,2.3);
  cast[75] = () => P('M31 32L9 8L7 17L28 39L7 28L3 38L26 44Z',gold,2.6) + dome(yellow) +
    jaw() + mouth.smirk + P('M16 43Q33 32 49 53L51 53Q67 32 84 43L80 58L66 64L50 59L34 64L20 58Z',black,2.8) +
    eyelids(slash()) + S(L('M21 40L31 39L38 44',2.1,ochre)) +
    L('M41 14L37 20M54 15L49 25',1.7,'#ffef99');
  cast[76] = () => woman(['#47293a','#23172d','#86504c'],'side','straight','gloss',skin,'raised','#76577a') +
    P('M26 25Q22 54 32 59Q22 82 30 87L21 83L16 67L19 38Z','#40263b',2.3) +
    L('M21 43L23 57L20 66',2.5,'#825152') + L('M43 73L53 74L57 73',3.2,'#8a1c40');
  cast[77] = () => shawl(['#598245','#253e35','#a8c868']) +
    P('M26 43L45 36L50 40L66 35L77 43L73 67L58 83L44 84L29 72Z',skin[0],3) +
    P('M53 41L66 36L76 43L72 66L57 82L63 71L60 63L67 55Z','#8f5240') +
    eyelids(slash('#fff9e5')+S(C(34,53,3.7,K)+C(33,52,1.2,W))) + nose()+ mouth.stern +
    S(L('M28 60L38 65L35 73',2.1,'#944937')) +
    P('M16 51Q23 16 56 21Q75 22 83 47L70 38L53 43L37 35Z','#283c28',2.2);
  cast[78] = () => man(waves,raven,skin,'flat','raised','#4b8967',
    L('M41 34L57 33M44 38H54M32 69L35 66M64 66L67 69',1.8,'#c57452') +
    S(P('M21 77L17 68L11 77L18 87L38 92L31 84Z','#527945',2.4)));
  cast[79] = () => dome(night)+jaw()+mouth.smirk+
    S(P('M14 40L28 29L47 43L38 41L31 37Z',slate) +
      P('M16 44L31 41L45 47L44 58Q27 70 18 56Z',K,2.9) +
      luminous(P('M20 47Q34 41 42 51Q39 61 27 58Q21 56 20 47Z',W))) +
    P('M45 48L55 48L58 61L50 64L42 61Z',black) + P('M47 58L50 51L53 60Z',slate);
  cast[82] = () => back(raven,'bob')+man(fringe,raven,skin,'stern','mad','#91512a')+
    S(P('M13 33L22 30L21 61L17 54Z',raven[0],2.2) + L('M26 61L34 64',1.9,'#af6448')) +
    P('M46 17L53 21L60 15L62 28L56 35L53 30L44 40L37 33Z',raven[0],1.9) + L('M48 23L55 25L58 21',2.1,raven[2]);
  cast[85] = () => back(snow,'wave')+face(deep)+tresses(snow,'part')+
    P('M15 36L27 17L50 24L73 17L85 36L69 27L50 35L31 27Z',black,2.6) +
    P('M24 23L50 32L76 23L54 36L50 42L46 36Z',gold,2.2)+C(50,34,3.2,red,1.7) +
    brows(true,'bold',W)+eyelids(slash(W))+nose(deep)+mouth.gloss+earrings(gold);
  cast[86] = () => woman(raven,'side','crop','gloss',skin,'raised','#637e91') +
    P('M20 31L14 17L31 20L37 8L47 11L63 4L60 12L75 9L69 22L50 25L39 34L43 28L29 32Z',raven[0],2.8) +
    P('M21 21L34 23L41 14L42 20L57 11L52 18L64 14L57 21L39 25L36 29Z',raven[2]) +
    S(C(15,66,3,steel,1.9));
  cast[87] = () => dome(ruby) + jaw()+beard(chestnut[1],chestnut[2]) + mouth.stern +
    S(P('M17 29L27 17L44 26L44 13H50V47L15 50L16 41L31 40Z',ice,2.1) +
      P('M21 24L32 15L41 13L41 35Z',navy,1.5) +
      L('M22 28L38 40',3.2,red)) +
    P('M47 11H53V41H84V46H16V41H47Z',red) +
    eyelids(slash(W)) + P('M45 47H55L54 60L50 65L46 60Z',red,1.8);

  // 电影群像与补充的角色。留出星爵发顶，采用大镜片和下颌部的半盔。
  cast[89] = () => face(deep,false,true)+eyelids(eye('#8e5138')) + brows(false,'mad') + nose(deep) +
    mouth.stern + stache('#261926') + goatee() +
    L('M29 21L73 55L84 39',4.8) + L('M21 42L58 48',3.1) +
    P('M54 43L78 42L82 48L76 62Q53 69 54 43Z',black,3.3) +
    L('M59 47L74 46',2.3,slate) + L('M64 34L76 41M67 66L74 69',2.3,'#e58d63');
  cast[90] = () => {
    const grape=['#a071ce','#673774','#e99ee0'];
    return dome(grape) +
      S(P('M15 43L9 49L13 65L20 68Z',grape[0],2.6)+
        P('M16 27L8 33L9 47L20 41L28 25L41 20L38 12L22 17Z',gold,2.5) +
        P('M21 44L36 48L46 52L45 59L33 62L24 56Z',grape[1]) +
        L('M28 33L41 36M16 52L22 55M26 61L32 65',2,grape[1]))+
      brows(false,'mad') +
      eyelids(S(P('M23 47L43 53Q40 58 31 57Z',W,1.9)+C(35,53,3.8,K)+C(34,52,1.5,blue))) +
      P('M16 61L32 70L50 73L68 70L84 61L80 76L65 89L56 94H44L35 89L20 76Z',grape[0],3.4) +
      P('M20 69L30 80L50 87L70 80L80 69L77 77L63 88L55 91L42 91L29 83Z',grape[1]) +
      S(L('M25 70L31 81M34 75L38 85M42 77L44 89',2.1,'#48234d')) +
      L('M50 78V90',2.2,'#48234d') +
      nose(grape) + P('M30 65Q50 74 70 65L63 72Q50 79 37 72Z',W,2.5) +
      L('M40 29L50 32L60 29M45 24H55',2,grape[1]);
  };
  cast[91] = () => dome(night) + quiff(...chestnut) +
    S(P('M14 43L8 39L8 59L17 65L22 58Z',steel,2.3)+L('M12 45V54',2.2,slate)) +
    P('M17 38L39 35L50 45L61 35L83 38L84 56L71 71L61 87L50 92L39 87L29 71L16 56Z',slate,3) +
    P('M18 40L36 38L50 47L64 38L82 40L75 46L50 55L25 46Z',steel) +
    S(C(31,51,14,black,3.3)+luminous(C(31,51,10,red,1.9,wine)+ C(31,51,6,wine)+
        P('M23 51Q25 43 33 44L28 48L26 54Z','#ffd4b0')+C(35,55,2.2,'#ff9955')) +
      P('M18 59L34 67L39 78L30 79L23 72Z',black,2.4) + L('M24 65L31 70',2.5,gold)) +
    P('M50 50L55 62L65 72L59 89H41L35 72L45 62Z',steel,2.5) +
    P('M50 55L55 66H45Z',slate) +
    P('M40 71H60L56 85H44Z',black,2.2)+ L('M44 75H56M45 79H55M47 83H53',1.8,slate);
  cast[92] = () => woman(['#622648','#301d42','#dc4866'],'part','wave','gloss',
    ['#92d547','#3d9d50','#eaff84'],'bold','#ae783d',
    S(L('M22 41Q29 30 44 39M23 62L31 64L35 62',2,ice) +
      P('M14 43L21 36L17 54Q15 66 22 69Q25 78 14 81Q19 77 12 69Z','#ac2352') +
      L('M15 61L19 70',2,'#f66283'))) +
    P('M38 72L47 70L50 72L54 70L62 72Q52 85 38 72Z','#3a2143') + L('M44 74L54 75',1.8,'#9c5078');

  function rocket() {
    const clay='#a76542', cream='#ffebbc';
    return S(P('M28 37L11 35Q3 23 6 11Q25 10 35 27Z',clay,3.4)+
      P('M25 27L12 29L11 16Q22 17 25 27Z','#512536',2)+
      L('M13 21L18 26',2.3,'#f7a982')) +
      P('M12 38L23 25L35 21L31 12L46 16L56 7L60 17L70 13L66 23L78 25L88 38L93 50L86 50L96 60L85 63L90 70L77 71L72 80L65 77L55 88H45L35 77L28 80L23 71L10 70L15 63L4 60L14 50L7 50Z',clay,3.6) +
      P('M17 43L24 31L39 27L48 20L44 29L60 20L55 31L69 28L54 41L49 53L43 38L29 33Z','#d28947') +
      S(P('M13 40L27 32L42 39L48 61L36 73L18 67L24 64L12 61L17 55L10 49L22 46Z',cream) +
        P('M13 49L29 38L45 48L46 57L35 65L14 59L20 54Z','#321f2c') +
        P('M25 31L45 41L44 45L29 38L17 39Z',K) +
        L('M28 66L9 65M31 71L14 75',1.7)) +
      eyelids(S(E(34,51,9,8,K,1.6)+C(34,51,6.4,'#b97331')+
        C(34,50,5.3,K)+C(31,48,2.5,W)+C(37,53,1.2,W)),cream) +
      P('M50 55Q59 54 68 64L67 70L59 80L50 85L41 80L33 70L32 64Q41 54 50 55Z',cream,2.2) +
      P('M33 67L42 69L50 66L58 69L67 67Q59 82 50 80Q41 82 33 67Z',K) +
      S(P('M36 69L43 70L41 76Z',W)) + P('M42 77L50 73L58 77Q50 82 42 77Z','#f24e60') +
      P('M41 58Q50 55 59 58L54 64L50 66L46 64Z',K,2.2) + L('M45 59H50',1.7,steel);
  }
  cast[93] = rocket;
  cast[94] = () => P('M11 36L9 13L25 21L32 9L43 16L52 6L62 17L76 10L77 27L89 18L86 50L82 72L68 85L50 92L32 85L18 72Z','#b87539',3.8) +
    P('M14 23L27 28L29 20L39 28L53 13L49 33L65 20L60 31L73 27L75 44L81 32L78 66L66 80L50 87L33 80L21 66Z','#e3a85b') +
    P('M21 47L18 29L25 33L32 25L35 41L39 32L40 52Z','#975437') +
    P('M65 28L68 40L75 50L84 34L78 67L64 81L50 87L59 74L71 63Z','#9f5e38') +
    L('M16 28L20 44M34 16L34 27L40 32L41 41M52 17L48 27L48 44M68 22L65 32M80 37L78 49M22 66L34 79L40 80M55 79L56 86M64 72L61 79',2.1,'#723c29') +
    L('M26 33L29 43M54 30L53 42M60 23L57 32M47 76L47 83',2.8,'#ffdb86') +
    eyelids(S(E(33,55,11.4,12,K,1.9,'#6e3e29')+E(33,58,7,5,'#794729')+
      C(33,54,7.7,K) + C(29,51,3.6,W) + C(36,57,1.8,W))) +
    L('M41 69Q51 77 59 69',3.1) +
    S(P('M20 62L30 69L23 69Z','#ee8557')) +
    P('M64 27Q49 20 61 5Q74 14 64 27Z','#72c948',2.6)+
    P('M22 29Q8 31 5 17Q19 15 22 29Z','#55b85a',2.5) +
    L('M62 14L64 23M11 21L18 26',2,'#d4ff72');

  const ash=['#8aa49a','#426d6e','#b7d89f'];
  cast[95] = () => face(ash,false,true) +
    S(P('M21 28L35 24L40 30L27 35L29 40L40 37L48 44L25 47L27 57L36 63L24 64L27 74L19 67L18 48L24 39Z','#bc333e') +
      L('M44 25L38 20L30 23M32 69L37 67',2.7,wine)) +
    features(ash,false,'teeth','mad','#b84622')+L('M40 29L50 33L60 29M47 38H53',2.1,ash[1]);
  const cobalt=['#4999d5','#33529f','#95efff'];
  cast[96] = () => face(cobalt,false,true) +
    P('M50 16L59 17L64 30L69 21L80 34L87 52L82 66L69 70L64 81L54 90L56 59L44 52L54 39Z','#614392',2.2) +
    P('M60 19Q76 21 82 38L77 42L61 42L55 32Z',steel,2.6) +
    P('M71 36L82 42L83 62L72 65L64 75L60 65L55 56Z',slate,2.4) +
    L('M65 23L67 36L77 36M81 53L76 63L68 66L66 72',2.2,ice) +
    P('M18 40L30 22L27 39L45 46L45 57L37 62L32 56Z','#4e3086') +
    eyelids(S(eye('#6953b2',true))) + brows(true,'bold') + nose(cobalt) +
    C(60,32,2.9,blue,1.8)+bolt(78,65,3.2) + P('M38 72L48 70L52 71L61 72Q51 82 38 72Z','#3f2356')+L('M44 73H55',1.6,'#9a69b8');

  const knot = (f=black,h=slate) => P('M29 23Q22 14 31 10Q34 3 44 6Q49 1 58 6Q73 4 71 14Q77 19 67 24Z',f,3.1) +
    L('M32 17Q33 11 40 10M39 17Q40 11 46 9M49 16L55 9M57 17L63 11',2.4,h);
  const beads = S(C(28,64,2.1,W)+C(33,66,1.7,W)+C(37,69,1.3,W)+C(19,62,1.2,W)+C(22,65,1.6,W));
  cast[97] = () => face(brown)+features(brown,true,'joy','raised','#925935') +
    P('M16 57Q7 18 50 15Q93 18 84 57L72 37L60 30L50 35L37 29L27 37Z',black,3.6)+
    S(L('M17 40Q26 20 44 24M20 47Q27 27 41 28M27 25L39 21M42 29L50 23',2.3,'#5c5576'))+
    knot()+L('M34 18Q50 21 66 18',3.3,gold) +
    beads + C(50,42,2.2,W)+C(50,36,1.7,W)+S(C(14,69,3.9,'#7becff',2.3));
  cast[98] = () => face(deep,false,true)+features(deep,true,'gloss','mad','#ab6939') +
    P('M18 39Q21 16 50 13Q79 16 82 39L70 27L62 25L50 33L38 25L30 27Z',gold,2.3) +
    P('M37 19L50 27L63 19L50 17Z',ochre) + S(L('M19 36L17 50L19 58M24 32L22 42',1.9,gold)+
      C(15,68,3.6,gold,1.9)+C(16,76,2.8,ochre,1.8)) + L('M46 23L50 26L54 23',1.8,ice);
  const sable = ['#4b3040','#271c30','#80515a'];
  cast[99] = () => back(sable,'wave')+face()+features(skin,false,'stern','mad','#426487') +
    beard('#493040','#8c5e58') + stache('#553440') + tresses(sable,'part') +
    P('M18 34L28 29L24 46L28 64L20 75L22 63L16 50Z',sable[0],2.1) +
    L('M28 64L33 63M66 64L71 63',1.7,'#a24c45');
  cast[100] = () => back(raven,'straight') + face() + features(skin,false,'smirk','raised','#27b66d') +
    swept(...raven) +
    P('M15 30L33 24L50 36L67 24L85 30L81 45L74 35L64 32L50 43L36 32L26 35L19 45Z',gold,2.5) +
    S(P('M28 36Q6 33 9 16Q12 6 26 3Q10 21 36 25Z',gold,3.1) +
      P('M14 11Q8 25 28 32L30 26Q17 24 14 11Z',ochre) +
      L('M13 16Q11 26 23 29',1.9,'#fffab9')) +
    P('M43 30L50 20L57 30L50 41Z','#14985e',2.4) + gleam(49,30,4);
  cast[101] = () => woman(blonde,'side','wave','wink',skin,'bold','#437fcb') +
    P('M11 42Q4 17 29 14L24 8L42 10Q57 4 74 8L65 13Q47 36 29 37L20 47L23 35Z',gold,3.3) +
    P('M15 32Q22 14 47 15L39 19L60 12L49 21L53 19L34 30L37 24Z','#fff3a6') +
    S(P('M12 55Q23 67 10 80Q17 77 19 87Q23 81 23 74L20 61Z',blonde[0],2.3) + L('M17 63L18 70',1.8,W)) +
    gleam(80,31,7) + gleam(22,24,4);

  // 身高表中的角色。
  cast[102] = () => face()+features(skin,false,'stern','mad','#768ba1')+
    P('M9 53Q8 8 50 8Q92 8 91 53L88 78L65 87L58 68L68 62L76 46L58 40L50 53L42 40L24 46L32 62L42 68L35 87L12 78Z',red,3.6) +
    P('M35 16L50 24L65 16L61 29L50 42L39 29Z','#732c77',2.4) +
    L('M17 73L16 42L42 33L50 45L58 33L84 42L83 73',4.1,'#672179') +
    S(P('M22 30L29 20L37 18L30 29L34 27L29 32Z','#ff7956')+
      L('M24 47L31 62L42 67L35 86',3.1,'#56206b'));
  cast[103] = () => dome(ocean)+jaw()+mouth.stern+
    S(P('M13 41L8 47L10 59L19 66L24 58Z',gold,2.8) + C(15,54,3.6,ochre,1.7)) +
    P('M16 41Q50 36 84 41L86 58L62 61L50 65L38 61L14 58Z',gold,3.6)+
    P('M19 47Q50 43 81 47L78 55H22Z',K,2.1)+luminous(P('M22 48Q50 45 78 48L76 53H24Z',red)+
      L('M26 50H74',1.9,'#ffb56a')+gleam(62,50,9,'#ffedf9'))+
    P('M25 43L41 42L31 46Z','#fff791');
  cast[104] = () => face(skin,false,true)+features(skin,false,'smirk','raised','#438bba')+
    S(L('M28 64L32 65M34 68L31 74',1.7,'#b76043'))+
    L('M39 30Q47 27 60 31M42 25Q50 23 55 25',1.6,'#de8761');
  cast[105] = () => face(['#3569bb','#183878','#70cce5'],true) + whorl(...raven) +
    S(P('M14 40L5 31L9 59L21 68L19 57L24 48Z','#285095',2.7)+
      P('M8 39L12 55L18 61L16 50Z',navy)) +
    P('M19 24L36 14L51 17L64 12L85 26L69 24L58 37L52 30L42 42L29 32L24 47Z',raven[0],2.5) +
    L('M29 25L39 22L44 32L54 22L59 25',2.7,raven[2]) +
    eyelids(slash(gold))+nose(cobalt)+mouth.snarl+
    L('M28 63L34 65M66 65L72 63',1.9,navy);
  cast[106] = () => woman(redhead,'curl','wave','wink',skin,'bold','#1bc33c') +
    S(P('M13 38Q6 32 14 12L19 26L26 14L27 26L34 21L28 36Z',redhead[0],2.5) +
      P('M15 29L16 20L21 30L24 24L27 31Z',gold)+
      L('M18 45Q25 39 38 45',2.2,ochre)) +
    P('M39 12Q51 9 56 21L51 18L50 29L45 19L43 24Z',gold,1.5) +
    luminous(S(gleam(23,38,4,'#fff788')));
  cast[107] = () => man(waves,raven,metal,'stern','mad','#afcdf1',
    S(L('M22 46L27 42L44 38M18 58L25 62L39 62M23 69L40 69M32 80L46 79M45 34L45 39',1.8,slate) +
      P('M25 37L32 36L30 41L26 43ZM24 63L29 65L33 75L29 72Z',ice)) +
    L('M48 82L58 81',1.9,W));
  const moss = ['#409053','#144937','#80d164'];
  cast[108] = () => shawl(moss) +
    P('M23 37L31 27L50 37L69 27L77 37L80 60L70 77L50 88L30 77L20 60Z',steel,3.3) +
    P('M64 33L72 31L75 47L72 60L56 72L56 82L69 74L78 59L75 39Z',slate) +
    S(P('M24 40L46 48V58L29 56L23 50Z',K,1.6) +
      luminous(P('M28 46L43 51L42 54L31 52Z','#c7f76d')) +
      L('M23 57L36 62L35 72M27 38L44 45',2.1,slate) +
      bolt(29,35,2.3) + bolt(28,62,2.2)) +
    P('M50 44L56 66H44Z',ice,2.1) + P('M36 65H64L61 78H39Z',slate,2.3) +
    L('M41 69L42 75M47 69V75M53 69V75M59 69L58 75',2.3,K);
  cast[109] = () => dome(metal) +
    P('M20 39Q24 16 50 13L39 21L56 19L41 26L28 31Z',W) +
    P('M57 13Q80 22 82 38L66 33L74 45L63 42L58 31L64 30Z',slate) +
    S(P('M16 47L28 58L44 63L33 70L31 80L22 72Z',slate)+
      P('M23 61L36 66L29 67L35 74L28 71Z',ice)+L('M21 42L39 44L45 49',2.3,slate)) +
    eyelids(slash(W)) + nose(metal)+mouth.flat + L('M42 80L49 83L58 82',2.6,W) + gleam(34,21,6);

  cast[110] = () => face(['#7ab944','#398646','#bcc64b'],true) +
    P('M13 46Q7 24 20 24Q17 10 38 12Q57 1 84 11L94 23L77 22L86 34L83 47L72 34L51 42L28 32Z',violet,3.5) +
    P('M18 37Q23 27 44 30L38 24Q61 13 80 16L60 18L65 23L50 25L57 29L45 36L28 29Z','#bd71f9')+
    S(P('M5 34L24 47L17 60L11 60Z','#8cc956',2.8) + P('M10 41L17 50L14 56Z','#28763a') +
      L('M27 36L39 40L46 47M32 60L23 63',2.4,'#245a30')) +
    eyelids(slash(gold)+S(C(34,53,3.5,'#be1d2b')+C(34,53,1.8,K))) +
    P('M45 47L50 56L55 47L56 61L50 68L44 61Z','#b9d750',1.9)+
    P('M21 59L36 65L50 69L64 65L79 59L68 76L57 82H43L32 76Z',K,2.1)+
    S(P('M26 63L34 67L33 73ZM35 67L43 69L40 74ZM43 69L50 70L48 74ZM35 75L38 71L42 78ZM43 79L47 74L50 79Z','#fff5b9'));
  cast[111] = () => face()+nose()+mouth.smirk + bowl(...chestnut) +
    S(P('M12 45L19 43L25 55L13 59Z',black,2.5)) +
    L('M32 50H68',6) + S(C(32,51,14.5,black,3) + C(32,51,11,'#207a59',2.2) +
      luminous(P('M23 51Q25 42 34 43L26 55ZM29 58L37 45L41 48L33 58Z','#8cee76')+C(27,46,2.1,W))) +
    L('M42 79H53',2.1,skin[1]);
  cast[112] = () => back(redhead,'wave')+face(cobalt) + tresses(redhead,'part')+
    S(P('M18 41L29 37L43 46L29 41L23 46Z',redhead[1]) + C(27,62,1.8,navy)+C(22,60,1.6,navy))+
    eyelids(slash(gold)+S(E(34,53,1.6,3.7,K))) + nose(cobalt)+mouth.gloss +
    P('M42 23Q42 16 50 16Q58 16 58 23L56 30L54 31V34H46V31L44 30Z',ice,2) +
    S(C(47,25,2,K)) + P('M49 31L50 28L51 31Z',K);
  function flames() {
    return P('M16 73Q1 59 9 31L18 44Q11 26 31 11L32 26Q44 20 47 4Q61 8 64 24L75 9Q86 25 82 39L92 31Q97 67 78 78L59 90L41 90Z','#ef3823',3.6) +
      P('M17 60L14 42L23 48L22 34L29 24L32 36L40 29L48 10Q60 21 57 34L74 20L75 45L88 41L82 64L68 77L53 84L36 84Z','#ff9736') +
      P('M19 61L30 47L30 36L41 40L52 22L52 36L69 29L66 50L79 44L78 61L65 74L38 77Z','#ffe53b');
  }
  cast[113] = () => flames() +
    P('M20 55Q19 32 40 32L50 30L60 32Q81 32 80 55L77 66L68 68L66 80L57 90H43L34 80L32 68L23 66Z','#fff2cb',3.4) +
    P('M58 34L77 46L77 61L68 68L65 78L56 86L44 86L57 81L61 66L69 61L67 47Z','#dab995') +
    P('M50 57L44 69L50 67L56 69Z',K,2.2)+
    S(P('M22 45L37 48L46 52L42 60L34 64L25 59Z',K,1.9)+
      luminous(P('M27 51L33 53L31 48L40 55L35 59L30 58Z',red) + C(34,55,2.1,gold))) +
    P('M32 70L40 74L50 73L60 74L68 70L63 81L50 84L37 81Z',K) +
    L('M38 74L40 78M44 75L45 80M50 75V81M56 75L55 80M62 74L60 78',2.4,'#fff2cb');
  cast[115] = () => man(whorl,ginger,skin,'oh','mad','#33af83',
    S(P('M15 31L7 16L23 26L24 52L20 66L16 52Z',ginger[0],2.3)+
      P('M10 23L20 32L20 46Z',ginger[2]) + L('M30 65L35 67L31 72',1.9,skin[1]))) +
    P('M32 11L41 15L53 7L59 12L68 8L62 22L45 26L33 22Z',ginger[0]) +
    L('M32 18L41 20L50 15L54 17',2.2,ginger[2]) +
    S(L('M22 73L23 79M15 70Q12 76 19 84',2.6,ochre));
  cast[116] = () => dome(night) + jaw()+mouth.stern + eyelids(slash())+
    S(L('M22 45Q12 6 50 6Q24 16 31 40M13 47Q17 26 50 27',5.2)+
      L('M22 45Q12 6 50 6Q24 16 31 40M13 47Q17 26 50 27',2.9,steel) +
      P('M15 41L22 36L29 38L34 45L28 47Z',ice,2.2)) +
    C(50,28,7.3,slate,2.4) + luminous(C(50,28,4.4,ice)+gleam(50,28,7,W)) +
    P('M45 48L50 54L55 48L54 60L50 64L46 60Z',slate,1.7);
  cast[117] = () => flames() +
    P('M20 60L24 37L39 44L47 28L52 40L72 30L80 60L69 78L58 89L50 92L42 89L31 78Z','#ffd63c',2.8,'#a02e28') +
    P('M22 60L33 69L31 55L45 70L50 58L58 68L68 49L65 66L78 55L69 76L56 86L43 86L31 76Z','#ff8322') +
    S(P('M19 38L36 45L45 51L33 50Z','#be3526')) +
    luminous(slash('#fffeca','#b73b29')) + L('M45 64L51 65L55 63',2.4,'#af3425')+
    P('M35 71L45 74L63 69L58 77L43 79Z','#fff8c7',2.1,'#b9321d') +
    P('M44 48Q39 27 52 14L50 33L62 23L55 41L51 37Z','#fff7a1');
  cast[119] = () => man(fringe,blonde,['#8acf55','#479253','#f2f576'],'smirk','bold','#175038','',true) +
    S(P('M11 38L19 46L15 59L6 48Z','#94ca42',2.4)) +
    L('M37 84L43 81M44 86L48 82M53 86L57 81M59 84L62 79',1.8,'#3c8650');
  cast[120] = () => face(deep) + mouth.stern+nose(deep)+waves(...raven)+
    mask(night,'narrow') + S(L('M22 44L28 43L35 45',1.8,steel));
  cast[121] = () => blind(raven,'side','straight','wink',
    shades('#5c2681','#dd8dff','#301632') + S(C(14,68,3.4,ice,1.8))) +
    L('M32 29L52 20M75 25L81 32',2.4,'#785599');
  cast[122] = () => blind(snow,'swoop','wave','wink',mask(night,'swept','#a4f7fa'))+
    S(P('M19 34L26 24L15 49L9 54L5 47Z',snow[0],2.2) + C(20,70,3.5,steel,2));
  cast[123] = () => dome(night) +
    eyelids(S(P('M11 32L24 39L36 43L47 53L42 59Q31 64 22 54L18 57L13 42L18 46Z',W,2.9) +
      P('M15 38L22 44L36 54L27 53L22 47Z',steel)),ice,'M22 46Q28 49 33 47M78 46Q72 49 67 47') +
    P('M13 51Q50 75 87 51L81 70L64 84L46 87L30 78L18 69Z','#681127',2.9) +
    P('M21 60L50 66L79 60L69 76L50 83L33 78Z',K) +
    S(P('M16 55L23 59L26 68ZM24 60L32 63L32 72ZM32 63L41 65L39 75ZM41 65L50 66L47 76ZM23 69L29 68L32 76ZM32 76L34 70L40 79ZM41 80L44 74L48 82Z',W,1.1)) +
    P('M45 80Q60 69 72 80Q88 93 94 73Q94 99 71 92Q55 82 45 88Z','#f53359',2.5) +
    L('M56 80Q65 79 74 86L83 89',2.1,'#ff9092');

  cast[124] = () => blind(auburn,'swoop','bush','gloss',
    mask(['#573382','#361842','#c263ab'],'swept')) +
    S(P('M9 42Q3 22 22 18Q32 10 43 10Q26 17 24 28Q11 31 16 44L17 67Q14 74 20 77Q26 79 25 71Q25 66 23 66Q15 59 27 60Q36 67 33 78Q27 92 13 86Q3 82 9 66Z',redhead[0],2.7) +
      L('M18 25Q8 32 13 46L14 66Q6 83 21 83Q29 82 29 72',2.4,'#ff8151'));
  cast[125] = () => back(blonde,'wave')+face() +
    S(P('M17 34L30 43L37 29L39 45L49 49L41 56L42 63L33 60L23 75L23 58L14 50L21 48Z','#3c91dd',1.9,navy) +
      P('M26 47L34 38L33 54L26 64Z','#adfaff')) +
    features(skin,true,'joy','raised','#6998d3') + tresses(blonde,'part') +
    S(gleam(24,54,4)+C(16,70,3.5,ice,1.9));
  cast[126] = () => knot() +
    rise(4,G('translate(4 0) scale(.92 .94)',woman(raven,'bob','bob','gloss',skin,'bold','#6e3e86'))) +
    P('M16 41L10 21L27 27L35 10L44 14L62 11L78 18L89 9L81 32L68 19L52 24L41 16L26 33Z',black,2.7) +
    S(P('M23 34L29 31L24 51L26 68L16 79L18 70L17 52Z',raven[0],2.2)+
      L('M21 40L21 62L18 68',2.5,'#83559b')+C(19,70,2.7,steel,1.3)) +
    P('M39 72L46 70L50 72L54 70L61 72Q52 82 39 72Z','#64255e',1.5) +
    L('M46 73L53 74',1.8,'#a063c4') + P('M61 63L65 61L68 66L64 68Z',K);
  cast[127] = () => {
    const cosmic=['#283a9d','#201857','#7169dd'];
    return back(cosmic,'wave') + P(base,'#28317d',3) + tresses(cosmic,'side') +
      P('M11 46Q30 28 50 44Q64 56 84 53Q69 67 48 54Q31 42 11 46ZM33 75Q52 69 74 78Q67 85 47 82Z','#594cc6') +
      eyelids(S(P('M22 47Q41 44 43 54Q39 65 28 59L23 54Z',ice,1.7,'#69adff'))) +
      L('M42 70Q51 76 58 69',2.1,'#82dcff') +
      luminous(gleam(42,29,8)+gleam(76,63,6)+gleam(22,70,4)+gleam(66,18,4)+gleam(16,40,3)+
        gleam(56,80,4)+gleam(64,38,3)+gleam(87,41,4)) +
      S(C(16,49,1.3,W)+C(30,63,1.3,ice)+C(23,30,1.9,'#7ef8ff')+C(42,65,1,W)+C(34,40,1.2,'#ffb8fa')+C(41,15,1.3,'#d773ef'));
  };
  cast[128] = () => woman(chestnut,'swoop','bob','wink',skin,'soft','#87432e') +
    S(P('M16 57Q5 57 9 69Q3 82 19 81L25 76Q16 77 19 69Z',chestnut[0],2.6)+
      L('M14 65Q8 75 18 77',1.9,chestnut[2])+C(19,69,3.6,ice,1.8)) +
    P('M26 32Q10 26 24 14Q39 4 51 15Q56 23 45 29Q28 37 29 24Q34 17 40 23Q29 20 28 28Z',chestnut[0],2.5) +
    L('M21 23Q27 13 38 14Q45 15 44 21',2.6,chestnut[2]) +
    P('M39 73L47 70L50 72L55 69L62 71Q55 82 44 78Z','#cb1435')+
    L('M42 73L52 74L60 71',1.8,'#71142c')+L('M47 77H52',1.4,'#ff958b');
  cast[129] = () => P('M44 26Q47 1 70 7Q94 11 89 42Q86 70 95 84Q71 88 69 57Z',raven[0],3.4) +
    P('M69 10Q87 16 83 40L78 27L76 35L71 22Z',raven[2]) +
    face(brown)+features(brown,true,'gloss','mad','#89543b')+
    P('M15 54Q8 31 20 20Q31 5 53 11Q86 9 85 47L81 58L75 43L71 32L57 30L50 35L40 30L29 31L24 41L22 53Z',raven[0],3.6) +
    S(L('M18 37Q26 22 44 24M25 23L36 18L46 17M31 24L42 20',2.3,raven[2]) +
      P('M23 57L31 62L37 74L30 70Z',ice) +
      P('M37 60L42 63L44 68Z',ice)+C(17,68,3,steel,2.3)) +
    P('M47 31H53L50 44Z',ice) + L('M63 10L70 16',3,gold);

  // 返回内联内容，避免为重复出现的角色注入全局 SVG id。
  const saved = new Map();
  function draw(id) {
    if (typeof id === 'string' && /^\d+$/.test(id)) id = Number(id);
    if (!Number.isInteger(id) || !cast[id]) return '';
    if (!saved.has(id)) {
      const art = cast[id]();
      saved.set(id, '<g stroke="none" stroke-linejoin="round" stroke-linecap="round">' + art + '</g>');
    }
    return saved.get(id);
  }
  root.HeroHeads = Object.freeze({ draw });
})(globalThis);
