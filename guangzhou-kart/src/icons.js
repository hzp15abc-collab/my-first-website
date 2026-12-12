const symbols={
 music:'<path d="M9 16V5l11-2v11M9 9l11-2"/><ellipse cx="6" cy="17.7" rx="3.2" ry="2.7" fill="currentColor"/><ellipse cx="17" cy="15.6" rx="3.2" ry="2.7" fill="currentColor"/>',
 gift:'<path d="M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C1-2 2 11 12 9ZM12 9C23-2 22 11 12 9Z"/>',
 jump:'<path d="m3 13 9-8 9 8m-18 6 9-8 9 8" stroke-width="3"/>',
 help:'<path d="M7.7 8.2a4.35 4.35 0 0 1 8.6.6c0 3.4-4.3 3-4.3 6M12 19h.01" stroke-width="2.8"/>',
 gear:'<path d="m9 4 1-2h4l1 2 2 .9 2.5-.3 2 3.6-1.6 2.1v3.4l1.6 2.1-2 3.6-2.5-.3-2 .9-1 2h-4l-1-2-2-.9-2.5.3-2-3.6 1.6-2.1v-3.4L2.5 8.2l2-3.6L7 5Z"/><circle cx="12" cy="12" r="3.5"/>',
 flag:'<path d="M4 21V4h16v12H4"/><path fill="currentColor" stroke="none" d="M4 4h4v4H4zm8 0h4v4h-4zm-4 4h4v4H8zm8 0h4v4h-4zM4 12h4v4H4zm8 0h4v4h-4z"/>',
 cube:'<path d="M2.8 6.7 12 2l9.2 4.7v10.6L12 22l-9.2-4.7ZM3 7l9 4.7L21 7m-9 4.7v10M7.5 4.5l9 4.6"/>',
 next:'<path d="m9 5 7 7-7 7"/>',back:'<path d="m15 5-7 7 7 7"/>',move:'<path d="M8 8c-9 3-5 8 4 8s13-5 6-8m-3-2 3 2-3 2M8 13l4 3-4 3"/>',
 x:'<path d="M6 6l12 12m0-12L6 18"/>',pause:'<path d="M8.5 5v14m7-14v14" stroke-width="4"/>',
 sound:'<path d="M3 9h4l5-5v16l-5-5H3ZM16 9q3 3 0 6m3-9q5 6 0 12"/>',
 silent:'<path d="M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m0-6-6 6"/>',
 left:'<path d="m5 12 13-9v18Z" fill="currentColor"/>',right:'<path d="M19 12 6 3v18Z" fill="currentColor"/>',
 tyre:'<path d="M4 20c0-6 13-4 13-11m-7 11c0-4 11-4 11-10M5 16l-3-3m9-4 4-5 6 3-1 2-4 3Z"/>',
 tick:'<path d="M4 12l5 5L20 6" stroke-width="3.4"/>',
 pin:'<path d="M20 10q0 5-8 12-8-7-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
};
export const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="none" stroke-width="2">'+symbols[name]+'</svg>';
export function icons(){document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))}
