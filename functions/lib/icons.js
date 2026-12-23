// Line icons on a 24px grid. Posts use them as :name: and the page ships one sprite.
export const ICONS={
plus:'M12 5v14M5 12h14',pen:'M4 20l1-4L16.5 4.5l3 3L8 19zM14 7l3 3',list:'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',
down:'M12 4v11M7 11l5 5 5-5M5 20h14',key:'M14 10a4.5 4.5 0 1 0-3.2 3.2L13 15.5h2.5V18H18v2.5h3V17l-7-7zM8.5 8.5h.01',chat:'M4 5h16v11h-8l-4.5 4v-4H4z',
bolt:'M13 3L5 13.5h6L10 21l9-11h-6.5z',idea:'M9 18h6M10 21h4M8.5 15a6 6 0 1 1 7 0c-.6.5-.8 1.2-.8 3H9.3c0-1.8-.2-2.5-.8-3z',x:'M6 6l12 12M18 6L6 18',
check:'M5 12.5l4.5 4.5L19.5 7',warn:'M12 4L2.8 20h18.4zM12 10v4.5M12 17.3h.01',next:'M9 5l7 7-7 7',
link:'M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1.500 1.500M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1.500-1.500',
clock:'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 7.5V12l3 2',cal:'M4.5 6h15v14h-15zM4.5 10.5h15M8.5 3.5V7M15.5 3.5V7',
star:'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z',heart:'M12 20S4 15 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 15 12 20 12 20z',
file:'M6 3.5h8l4 4v13H6zM14 3.5v4h4',code:'M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14',search:'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20 20',
user:'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4.5 20c.8-4 3.700-5.500 7.500-5.500s6.700 1.500 7.500 5.500',mail:'M3.500 6h17v12.500h-17zM3.500 7l8.500 6.500L20.500 7',
lock:'M6 11h12v9.500H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3',mountain:'M2.500 19.500L9.500 7l4 6.500 2-3 6 9zM7.500 10.500l2 1.500 2-1.500',tree:'M12 3l4.500 6h-2.500l4.500 6h-13L10 9H7.500zM12 15v6',
chart:'M4 4v16h16M8 16v-4M12.500 16V8M17 16v-6',repeat:'M5 10a7 7 0 0 1 12-3.500L19.500 9M19.500 4v5h-5M19 14a7 7 0 0 1-12 3.500L4.500 15M4.500 20v-5h5',
};
export const icon=k=>`<svg class="i" aria-hidden="true"><use href="#i-${k}"/></svg>`;
export const sprite='<svg width="0" height="0" style="position:absolute" aria-hidden="true">'+Object.entries(ICONS).map(([k,d])=>`<symbol id="i-${k}" viewBox="0 0 24 24"><path d="${d}"/></symbol>`).join('')+'</svg>';
