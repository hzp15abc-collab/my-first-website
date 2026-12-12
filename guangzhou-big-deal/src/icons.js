const paths={
 back:'M15 5l-7 7 7 7',
 next:'M9 5l7 7-7 7',
 close:'M5 5l14 14M5 19L19 5',
 play:'M7 4l12 8-12 8z',
 menu:'M4 6h16M4 12h16M4 18h16',
 gear:'M10 2h4l.7 2.7 1.7.9 2.7-.8 2 3.4-2 2 .1 3.3 2 2-2 3.5-2.9-.8-1.6.9L14 22h-4l-.7-2.9-1.6-.9-2.9.8-2-3.5 2-2v-3.3l-2-2 2-3.4 2.7.8 1.8-.9z M15.3 12a3.3 3.3 0 1 1-6.6 0 3.3 3.3 0 1 1 6.6 0',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.9q-1 .5-1 2M12 17v.2',
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3z M9 2v17M15 5v17',
 coin:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 7l3 4 3-4M9 11h6m-6 3h6m-3-3v6',
 wallet:'M4 7l14-4v4M4 7H20V20H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2 M21 11h-5a2 2 0 0 0 0 5h5z',
 trophy:'M6 3h12v5q0 7-6 7T6 8zM6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 15v5m-5 1h10',
 cards:'M11 5l9 2q2 .4 1.5 2.4L19 20q-.5 2-2.5 1.5l-9-2q-1.5-.4-1.1-2L9 6.7Q9.3 4.6 11 5z M5 16l-2-10q-.5-2 1.5-2.3L14 2l.4 1M14 10l1.6 4-3 2-1.5-4z',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q6 7 0 14',
 muted:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6l-6 6',
 log:'M4 3h16v18H4zM8 8h8m-8 4h8m-8 4h4',
 rotate:'M20 8q3 2 2 4-1 4-10 4-10 0-10-4 0-2 3-4m11 4l4-4-4-3M12 5v5m0 9v1',
 cross:'M12 2v5M12 17v5M2 12h5m10 0h5M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0 M12 12v.3',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 shop:'M4 10v11h16V10M4 3h16l2 6q-2 5-6.6 1-3 4-6.8 0Q4 14 2 9z M9 21v-6h5v6',
 sun:'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 cloud:'M6 16a4 4 0 1 1 0-8 6 6 0 0 1 12 1 4 4 0 0 1 0 7z M8 19l-1 2m6-2-1 2m6-2-1 2',
 pin:'M19 10q0-7-7-7T5 10q0 5 7 12 7-7 7-12M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 save:'M4 3h13l4 4v14H3V3zM8 3v6h8V3M7 21v-8h10v8',
 bid:'M9 3l3-2 8 8-3 3zM8 4L4 8l8 8 4-4M8 13l-6 6m8 2h12m-11-3h9',
 user:'M17 8a5 5 0 1 1-10 0 5 5 0 1 1 10 0M3 21q1-7 9-7t9 7',
}
export const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true" class="ico"><path d="${paths[k]||paths.next}"/></svg>`
export const face=i=>`<i class="face" style="--crop:${['466%;50% 20%','442%;2% 31%','472%;20% 6%','472%;80% 6%','432%;98% 38%'][i].replace(';',';background-position:')}"></i>`
export const btn=(a,s,cl='',i='',d=false,aria='')=>`<button type="button" data-a="${a}" class="${cl}" data-i="${i}" ${d?'disabled':''} ${aria?'aria-label="'+aria+'"':''}>${s}</button>`
export const roundBtn=(a,k,l)=>btn(a,icon(k),'round','',false,l)
