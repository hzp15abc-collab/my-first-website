/* 小图标用同一组粗墨线。棋盘的每种底色还有一个不同轮廓。 */
(function(root){
  'use strict';
  const svg={
    arrow:'<path d="M19 12H5m7-7-7 7 7 7"/>',
    close:'<path d="M5 5l14 14M19 5 5 19"/>',
    next:'<path d="m9 4 8 8-8 8"/>',
    prev:'<path d="m15 4-8 8 8 8"/>',
    go:'<path d="m4 4 7 8-7 8m9-16 7 8-7 8"/>',
    play:'<path d="M5.5 3v18L21 12z" fill="currentColor" stroke-width="1.5"/>',
    gear:'<path d="m10 2-.8 2.5-2.2 1L4.5 5 2.3 8.8l1.8 2v2.4l-1.8 2L4.5 19l2.5-.5 2.2 1L10 22h4l.8-2.5 2.2-1 2.5.5 2.2-3.8-1.8-2v-2.4l1.8-2L19.5 5l-2.5.5-2.2-1L14 2z"/><circle cx="12" cy="12" r="3.5"/>',
    sound:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="M16 8q4 4 0 8m3-11q6 7 0 14"/>',
    mute:'<path d="M3 9h4l5-5v16l-5-5H3z" fill="currentColor"/><path d="m16 9 6 6m0-6-6 6"/>',
    music:'<path d="M9 18V5l12-2v12M9 9l12-2"/><ellipse cx="6" cy="18" rx="3.2" ry="2.5" fill="currentColor"/><ellipse cx="18" cy="15" rx="3.2" ry="2.5" fill="currentColor"/>',
    grid:'<rect x="2.5" y="2.5" width="7.5" height="7.5" rx="1.2"/><rect x="14" y="2.5" width="7.5" height="7.5" rx="1.2"/><rect x="2.5" y="14" width="7.5" height="7.5" rx="1.2"/><rect x="14" y="14" width="7.5" height="7.5" rx="1.2"/>',
    plus:'<path d="M5 12h14M12 5v14"/>',
    lock:'<rect x="4.5" y="10" width="15" height="11" rx="2" fill="currentColor"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/><path stroke="#fff" d="M12 14v3"/>',
    question:'<circle cx="12" cy="12" r="9.7"/><path d="M8.8 9a3.2 3.2 0 1 1 5.2 2.6q-2 1.2-2 2.4m0 3.2v.1"/>',
    teach:'<path d="m2 9 10-5 10 5-10 5z" fill="#fff"/><path d="M6 11v6q6 5 12 0v-6m4-2v7"/>',
    book:'<path d="M3 5Q7 3 12 6q5-3 9-1v14q-4-1-9 1-5-2-9-1z" fill="#fff"/><path d="M12 6v14m-6-9h3m-3 3h3m6-4h3"/>',
    manual:'<path d="M5 20V4a1.5 1.5 0 0 1 1.5-1.5H20v19H6.5A1.5 1.5 0 0 1 5 20Z" fill="#fff"/><path d="M2 7h5m-5 5h5m-5 5h5m3-10h6m-6 4h4"/>',
    share:'<path d="M2 20c2-7 8-8 12-7v5l8-8-8-8v5C7 7 2 11 2 20Z" fill="#fff"/>',
    bag:'<path d="M4 8h16l2 13H2z" fill="#fff"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    cards:'<path d="m4 4 9-2 4 16-10 2z" fill="#fff"/><path d="m10 5 12 1.5-2 15L8 20z" fill="#fff"/><path d="m15.5 10 1 2 2 .5-1.7 1.4.1 2.2-2-1.2-2 .8.6-2-1.3-1.6 2-.2z" fill="currentColor" stroke-width="1"/>',
    home:'<path d="m2 11 10-9 10 9m-17-2v12h5v-7h4v7h5V9"/>',
    clock:'<circle cx="12" cy="13" r="8.5"/><path d="M9 2h6m-3 6v5l3.2 2M19 6l2-2"/>',
    search:'<circle cx="10.3" cy="10.3" r="7.2"/><path d="m16 16 6 6"/>',
    target:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/>',
    locate:'<circle cx="10" cy="10" r="7.5" fill="#77d7ff"/><path d="M16 16l5.5 5.5" stroke-width="4.3"/><path d="M16 16l5.5 5.5" stroke="#ffba27" stroke-width="2"/><path d="M6 10a4 4 0 0 1 4-4" stroke="#fff" stroke-width="2"/>',
    hint:'<path d="M9 16c0-3-4-4-4-8a7 7 0 0 1 14 0c0 4-4 5-4 8Z" fill="#ffdb34"/><path d="M9.5 19h5M11 22h2M3 3l1.5 1.5M21 3l-1.5 1.5"/><path d="m9 9 3 3 3-3m-3 3v4" stroke-width="1.6"/>',
    scan:'<path fill="#ae98ff" d="m3 4 8-2 1 1 9 1-1 10-8 8-8-8z"/><path d="M6 11q6-8 12 0-6 7-12 0Z" fill="#fff" stroke-width="1.6"/><circle cx="12" cy="11" r="2" fill="currentColor" stroke="none"/>',
    undo:'<path d="M2 10 11 2v5c8 0 11 4 11 13-3-5-6-7-11-7v5z" fill="#80d287"/>',
    restart:'<path d="M4 11a8.5 8.5 0 1 1 2 7M3 4v7h7"/>',
    check:'<path d="m4 12 5 5L20 6"/>',
    heart:'<path d="M12 21C9 18.5 2 14 2 8.1 2 2 9 1 12 6.5 15 1 22 2 22 8.1 22 14 15 18.5 12 21Z" fill="var(--heart,#f63742)" stroke-width="1.8"/><path d="M5.4 8q0-2 2-2" stroke="#fff" stroke-width="1.5"/>',
    star:'<path d="m12 1 3.2 6.8L23 9l-5.5 5.4L19 22l-7-3.6L5 22l1.5-7.6L1 9l7.8-1.2Z" fill="var(--star,#ffd326)" stroke-width="1.8"/>',
    bolt:'<path d="M13 1 3 14h7l-1 9L21 9h-8l2-8Z" fill="currentColor" stroke-width="1.7"/>',
    chip:'<path d="m12 1 9.5 5.5v11L12 23l-9.5-5.5v-11Z" fill="#ffbe13" stroke-width="1.5"/><path d="m12 3.8 7 4v8.4l-7 4-7-4V7.8Z" fill="#ffde45" stroke="#dc7514" stroke-width="1.2"/><path d="m13.3 5.5-6 7.5h4l-1 5.5 6.5-8h-4.4z" fill="#7b3c0a" stroke="none"/><path d="M4.7 7.7 12 3.5" stroke="#fff5ba" stroke-width="1.2"/>',
    smile:'<circle cx="12" cy="12" r="9"/><path d="M9 9v1m6-1v1m-7 4q4 5 8 0"/>',
    shield:'<path d="M12 2 4 5v6q0 7 8 11 8-4 8-11V5Z"/><path d="m8 11 3 3 5-5"/>',
    badge:'<circle cx="12" cy="10" r="7"/><path d="M8 16 6 22l6-3 6 3-2-6"/>',
    copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16H3V3h13v1"/>',
    xmark:'<path d="M3 4Q6 1 12 9Q19 1 21 4Q23 6 15 12Q23 19 21 21Q19 23 12 15Q5 23 3 21Q1 19 9 12Q1 6 3 4Z" fill="currentColor" stroke-width=".6"/>',
    boom:'<path d="m12 1 2 7 7-5-4 7 6 2-6 2 4 7-7-5-2 7-2-7-7 5 4-7-6-2 6-2-4-7 7 5Z" fill="currentColor"/>',
  };
  const symbols = [
    '<path d="M15 2 4 14h7l-2 8L21 9h-8z"/>',
    '<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',
    '<path d="M12 2 3 5v6q0 7 9 11 9-4 9-11V5zM7 8h10M12 8v8"/>',
    '<circle cx="12" cy="12" r="9"/><path d="m12 6 6 10H6z"/>',
    '<path d="M6 7h12l3 5-9 10-9-10Zm-3 5h18M9 7l-1 5 4 10 4-10-1-5"/>',
    '<path d="M12 2c2 6-4 7-1 10 2 0 4-4 4-6 9 10 2 16-3 16S2 18 6 10c1 3 2 2 2 2-2-3 1-8 4-10Z"/>',
    '<path d="m12 2 9 5v10l-9 5-9-5V7zm0 20V12l9-5M3 7l9 5"/>',
    '<path d="M2 6q5-2 10 2 5-4 10-2l-2 11-5 1-3-3-3 3-5-1zM6 10l3 2m9-2-3 2"/>',
    '<path d="M12 4v16M4 12h16M6 6l12 12M18 6 6 18"/><circle cx="12" cy="12" r="7"/>',
    '<path d="M3 6h18v8H3zm3-3v14m12-14v14m-8-3v8h4v-8"/>'
  ];
  function icon(name,cls='') {
    const symbol=Number.isInteger(name);
    return `<svg aria-hidden="true" class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${symbol?2:2.25}" stroke-linecap="round" stroke-linejoin="round">${symbol?symbols[name]:svg[name]||''}</svg>`;
  }
  // 页面菜单的三枚大插图。用独立矢量图保证小屏与高像素比下的线条。
  const art={
    daily:`<path d="M12 19h48v44H12z" fill="#d8daeb"/><rect x="9" y="13" width="49" height="44" rx="5" fill="#fffbea"/><path d="M9 27v-9q0-5 5-5h39q5 0 5 5v9Z" fill="#fa423a"/><path d="M21 8v10m24-10v10" stroke-width="6"/><path d="M21 8v9m24-9v9" stroke="white" stroke-width="2"/><path d="m23 41 7 7 14-14" fill="none" stroke-width="6"/><path d="m56 30 3 7 9 2-8 5-1 9-5-7-9-1 6-6-2-8z" fill="#ffdd29" stroke-width="2.6"/>`,
    weekly:`<path d="M17 19H6q0 22 20 21m27-21h12q0 22-21 21" fill="#ffe479"/><path d="M32 39h8l2 12 7 3v5H21v-5l8-3z" fill="#f68b12"/><path d="M15 13h41c0 15-6 33-20 33S15 28 15 13Z" fill="#ffc31e"/><path d="M21 17c0 10 3 16 6 19" stroke="#fff7cf" stroke-width="3" fill="none"/><path d="m36 19 3 6 7 1-5 5 1 7-6-3-6 3 2-7-5-5 6-1z" fill="#fff8d4" stroke-width="2.5"/><rect x="18" y="54" width="35" height="9" rx="2" fill="#f63e30"/><path d="M56 3v12M50 9h12" stroke="#fff" stroke-width="3"/>`,
    master:`<circle cx="34" cy="37" r="25" fill="#fffbea"/><path d="M29 5h11m-6 1v6m18 5 5-6m-3-2 6 5M14 17l-4-5" fill="none" stroke-width="5"/><circle cx="34" cy="37" r="19" fill="#2b2d50"/><path d="M33 22v5m0 20v5M20 37h5m17 0h5" stroke="#fff" stroke-width="2.5"/><path d="m42 17-20 23h10l-5 20 22-27H37Z" fill="#ffdc34" stroke-width="2.5"/>`
  };
  function sticker(name) {
    return `<svg viewBox="0 0 72 72" fill="none" aria-hidden="true" stroke="#111625" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round" class="sticker">${art[name]}</svg>`;
  }
  root.Ink={icon,sticker};
})(globalThis);
