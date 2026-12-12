const shapes={
 logo:'<g stroke-width="2.35"><path d="M0 9h7M2 13h5m-3 4h4"/><circle cx="14.5" cy="12" r="8.25"/><path d="m9 6 11 12M8 18 20 6M7 10a7 7 0 0 1 9 10m-3-16a7 7 0 0 0 9 10" stroke-width="1.55"/></g>',
 ball:'<circle cx="12" cy="12" r="9.5"/><path d="M5.2 5.2 18.8 18.8M5.2 18.8 18.8 5.2M2.7 10a9 9 0 0 1 11.3 11M10 2.8A9 9 0 0 0 21.2 14"/>',
 settings:'<path d="m9 3 1-1h4l1 3 2 1 3-.5 2 3.5-2 2v2l2 2-2 3.5-3-.5-2 1-1 3h-4l-1-3-2-1-3 .5L2 15l2-2v-2L2 9l2-3.5 3 .5 2-1z"/><circle cx="12" cy="12" r="3.3"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8M18.8 4.8a10 10 0 0 1 0 14.4"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
 help:'<circle cx="12" cy="12" r="9.4"/><path d="M9.3 9a2.8 2.8 0 1 1 4.3 2.3c-1.2.9-1.6 1.2-1.6 2.3M12 17h.01"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
 tank:'<path d="m7 3 2-1a3 3 0 0 0 6 0l4 2-1 4 2 3v10H4V11l2-3-1-4z"/><path d="M10 10h4l-3 7"/>',
 cup:'<path d="M7 3h10v6c0 3-1.8 6-5 6S7 12 7 9zM7 5H2q0 7 5.8 7M17 5h5q0 7-6 7M12 15v5M7 21h10"/>',
 chart:'<path d="M4 21v-8h4v8zm6-12h4v12h-4zm6-6h4v18h-4z"/>',
 speed:'<path d="m1 4h6l6 8-6 8H1l6-8zm10 0h6l6 8-6 8h-6l6-8Z" fill="currentColor" stroke="none"/>',
 right:'<path d="m9 5 7 7-7 7"/>',back:'<path d="M20 12H3m8-8-8 8 8 8"/>',
 pause:'<path d="M8 6v12m8-12v12" stroke-width="4" stroke-linecap="square"/>',
 rotate:'<path d="M16 7q-2-1-4-1C1 6-1 16 10 17m-3-4 4 4-4 4M15 17c8-1 10-8 1-10"/><path d="m18 3-4 4 4 4"/>',
 zoom:'<circle cx="10" cy="10" r="7"/><path d="M15 15l6 6m-14-11h6m-3-3v6"/>',
 check:'<path d="m4 12 5 5L20 6" stroke-width="3"/>',
 camera:'<path d="M3 6h5l1-3h6l1 3h5v14H3z"/><circle cx="12" cy="13" r="4"/>',
 play:'<path d="m7 4 13 8-13 8Z" fill="currentColor" stroke="none"/>',
 repeat:'<path d="M4 11a8 8 0 1 1 2 7m-2-14v7h7"/>',
 close:'<path d="M5 5 19 19M19 5 5 19"/>',
 home:'<path d="M2 11 12 2l10 9M5 9v12h5v-7h4v7h5V9"/>',
 fire:'<path d="M8 11c3-3 3-6 3-9 6 4 9 9 8 14a7 7 0 1 1-14-2q0-3 3-6z"/>',
}
export const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.95" stroke-linecap="round" stroke-linejoin="round">${shapes[k]||''}</svg>`
export function icons(){document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))}

