const svg=(body,w=100,h=100)=>'<svg aria-hidden="true" viewBox="0 0 '+w+' '+h+'" fill="none" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
const paths={fork:'M7 3v6q0 6 5 6t5-6V3M12 3v19',
 back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
 lock:'M7 10V7a5 5 0 0110 0v3M5 10h14v11H5zM12 15v2',
 reset:'M4 10a8 8 0 118 10M4 4v6h6',
 undo:'M3 9h10q8 0 8 10M9 3L3 9l6 6',
 rotate:'M4 11a8 8 0 108-7h-2M13 1L9 4l4 4',
 hint:'M9 17c0-4-4-4-4-9a7 7 0 0114 0c0 5-4 5-4 9zM10 21h4',
 remove:'M5 5l14 14M19 5L5 19',help:'M8 8a4 4 0 118 0c0 4-4 3-4 7M12 19v.3',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',
 star:'M12 2l3 6.6 7.2 1-5.3 5 .1.1 1.3 7.1-6.3-3.5-6.4 3.5 1.4-7.2-5.2-5 7.2-1z'
};
const icon=k=>svg('<path d="'+paths[k]+'" stroke="currentColor" stroke-width="2.5" fill="'+(k==='star'?'#ffd23c':'none')+'"/>',24,24);
const duck=svg(`<ellipse cx="60" cy="95" rx="52" ry="7" fill="#008aa4" opacity=".3"/>
<g stroke="#743f28" stroke-width="3"><path fill="#ffcf27" d="M23 53Q0 4 48 5Q85 6 77 49Q96 59 111 42Q123 88 79 94H40Q7 90 23 53Z"/>
<path fill="#ff8734" d="M29 39Q17 46 5 40Q-1 60 31 54Q40 47 29 39Z"/>
<path d="M53 66Q73 76 91 64Q84 91 57 81" fill="#ffb21a"/></g>
<ellipse fill="#fff" cx="42" cy="32" rx="10" ry="12"/><ellipse fill="#18304c" cx="39" cy="33" rx="6" ry="8"/><circle cx="37" cy="30" r="2" fill="white"/>
<ellipse cx="52" cy="48" rx="8" ry="5" fill="#ff9959"/><path d="M31 16Q42 9 55 14" stroke="#fff7af" stroke-width="5"/>
<path d="M4 89q10 6 20 0t20 0M87 93q10 6 20 0t10 0" stroke="white" stroke-width="5"/>`,122,104);
