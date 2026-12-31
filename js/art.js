const svg=(body,w=100,h=100)=>'<svg aria-hidden="true" viewBox="0 0 '+w+' '+h+'" fill="none" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
const paths={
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
function dish(type,rot=0){
 const {w,h}=shape(type),{w:rw,h:rh}=shape(type,rot);
 const drawings={
 M:'<circle cx="78" cy="50" r="14" fill="#fff"/><circle cx="42" cy="50" r="34" fill="#fff"/><circle cx="42" cy="50" r="25" fill="#ffdfa2"/>',
 A:'<circle cx="50" cy="50" r="44" fill="#faffff"/><circle cx="50" cy="50" r="34" fill="#bbe5ff" stroke="#419beb"/><circle cx="50" cy="51" r="29" fill="#edfaff" stroke="none"/><path d="M27 49q1-12 13-18" stroke="white" stroke-width="6"/>',
 B:'<path fill="#fff9ed" d="M10 34Q13 78 36 81v6h28v-6Q87 78 90 34"/><ellipse cx="50" cy="34" rx="40" ry="17" fill="#ffc6ac"/><path d="M20 36Q45 17 80 36" stroke="#ed8368"/><path d="M16 55Q50 77 84 55" stroke="#f48368" stroke-width="7"/>',
 V:'<path fill="#d8fffe" d="M19 21l8 59q23 14 46 0l8-59"/><ellipse cx="50" cy="21" rx="31" ry="10" fill="#99ebe7"/><path d="M30 48q18 7 40 0l-4 26q-16 7-32 0" fill="#63dbec" stroke="none"/><path d="M33 40l3 23" stroke="white" stroke-width="6"/>',
 F:'<path fill="#fafaff" d="M8 34h32q9 0 11 12l39-2q9 6 0 12l-39-2q-2 12-11 12H8M10 45h26M10 55h26"/>',
 T:'<path fill="#fff0fb" d="M31 12h38q13 43-16 46v24l16 6H31l16-6V58Q18 55 31 12Z"/><path fill="#ea83c3" stroke="none" d="M33 31h34q0 23-17 23T33 31"/>',
 G:'<rect x="4" y="22" width="92" height="56" rx="9" fill="#ffe6a1"/><rect x="14" y="17" width="72" height="66" rx="9" fill="#fffbf2"/><rect x="22" y="25" width="56" height="50" rx="7" fill="#ffd896"/>',
 C:'<rect x="3" y="38" width="94" height="22" rx="6" fill="#405069"/><circle cx="50" cy="50" r="39" fill="#fff"/><circle cx="50" cy="50" r="33" fill="#ef5775"/><circle cx="50" cy="50" r="8" fill="#485977"/><path d="M26 47q1-15 17-20" stroke="#ffafab"/>',
 D:'<rect x="4" y="40" width="92" height="20" rx="4" fill="#ffda99" stroke-width="2"/><path d="M12 48h40m-12 5h28m16-5v4" stroke="#b07138" stroke-width="2"/>',
 P:'<path d="M21 66V18H91" stroke-width="9"/><path d="M21 60V18H91" stroke="#4a5265" stroke-width="6"/><circle cx="21" cy="49" r="15" fill="#525971" stroke="white" stroke-width="2"/><path d="M12 49q0-8 8-9" stroke="#a7bad0"/>',
 L:'<path d="M25 65V25H84" stroke-width="12"/><path d="M25 65V25H84" stroke="#fff" stroke-width="7"/><circle cx="25" cy="72" r="18" fill="#eefaff"/><circle cx="25" cy="72" r="11" fill="#94d2eb" stroke="none"/>',
 S:'<path d="M50 50V11" stroke-width="10"/><path d="M50 50V11" stroke="#fff" stroke-width="5"/><path d="M7 39h86Q86 64 50 64T7 39" fill="#fcffec"/><path d="M28 47h.1m12 0h.1m12 0h.1m12 0h.1m9 0h.1M37 55h.1m12 0h.1m12 0h.1"/>'
 };
 return svg(`<g transform="translate(${50*rw} ${50*rh}) rotate(${90*rot}) scale(${Math.max(w,h)*({B:.63,C:.79,G:.89,T:.83,S:.96}[type]||1)}) translate(-50 -50)" stroke="#274060" stroke-width="3">${drawings[type]}</g>`,100*rw,100*rh);
}
