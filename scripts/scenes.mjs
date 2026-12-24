// Run from the project root with node scripts/scenes.mjs /path/to/icons.json
// Uses the icons.json from @iconify-json/noto 1.2.10. No runtime dependency.
import { readFileSync, writeFileSync } from 'node:fs';
const { icons } = JSON.parse(readFileSync(process.argv[2]));
const ink = '#233654', blue = '#247bd2', coral = '#ef5a46', teal = '#118777';
const path = (d, fill, stroke = 'none', width = 0) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const line = (d, color = ink, width = 3) => path(d, 'none', color, width);
const oval = (x,y,r,h,color) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${color}"/>`;
const dot = (x,y,r,c) => oval(x,y,r,r,c);
const box = (x,y,w,h,r,c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const group = (transform, body) => `<g transform="${transform}">${body}</g>`;
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const text = (x,y,size,s,color=ink) => `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold">${escape(s)}</text>`;
function prop(name,x,y,size) {
  if (name === '-') return '';
  if (!icons[name]) throw Error(name);
  const body = icons[name].body.replace(/(id="|url\(#|href="#)/g, '$1p'+x+'y'+y+'-');
  return `<svg x="${x-size/2}" y="${y-size/2}" width="${size}" height="${size}" viewBox="0 0 128 128" overflow="hidden">${body}</svg>`;
}

// Assign a recurring cast by situation. A reaction always uses the same person twice.
const cast = [
  ['#ffbf86','#426cd8','#233654','crop'],
  ['#bd7048','#008f87','#233654','bun'],
  ['#e99864','#a54470','#55342c','bob'],
  ['#995538','#6552b8','#241c2d','curls'],
  ['#ffcd9e','#147e96','#657184','glasses'],
  ['#cf8258','#b54c32','#40283d','cap'],
  ['#f1af77','#326b86','#473328','braid'],
  ['#935639','#b35230','#303044','specs'],
];
const contexts = [
  ['school', 6,4,'cite debate guideline clause conduct assign theme theory topic index approach policy source obvious elicit esoteric expert evaluation connoisseur sage fawning assiduous austere castigation demonstrate interpretation philosophy condone attribute liberal presumption scope symbolic criteria differentiation paradigm pedagogy'],
  ['field', 5,3,'attitude participation persistent involved potential pursue partisan strategy goad fervor audacious magnanimity denigrate disparage motivation positive negative'],
  ['street', 2,5,'available annual prior restrict regime levy encounter accompany flout technique voluntary issue authority relevant justification response anticipate domestic implication context circumstance resident impose pose appropriate guarantee'],
  ['desk', 7,2,'commission technical administration panel retain undertake aware compensation colleague entity subordinate discretion exploitation consent reject commitment constraint claim sanction specify administration discretion require explicit request validity rational default integrity invoke benefit resolution'],
  ['home', 1,6,'traditional imply ensure ambiguous infer normal assume family insinuate flexibility quotation foretell odd aspect convention restraint euphemism for example'],
];
function setting(word, item) {
  const specific=contexts.find(([, , ,names])=>names.split(' ').includes(word));
  if(specific) return specific;
  if(/book|memo|pencil|graduation|school|student/.test(item))return contexts[0];
  if(/ball|trophy|sport|medal|running|climb/.test(item))return contexts[1];
  if(/sun|weather|cloud|automobile|train|bus|money|tree|bank|coin|umbrella|airplane/.test(item))return contexts[2];
  if(/card|computer|phone|briefcase|office|receipt|envelope|clipboard|handshake/.test(item))return contexts[3];
  if(/tea|coffee|food|house|bread|apple|cookie|drink|cake|soup|gift|beverage|fruit/.test(item))return contexts[4];
  return ['studio',0,1];
}
function backdrop(place) {
  const horizon=box(3,60,234,99,24,'#e8f3ff');
  if(place==='school') return box(12,65,216,86,10,'#bed8d2')+box(17,70,206,74,6,'#5c918a')+line('M91 85h51m-51 10h24','#c7e1dc',3)+box(10,145,220,10,5,'#ca965b');
  if(place==='field') return horizon+box(5,101,230,59,19,'#9dd1ac')+line('M120 102v56','#fff')+oval(120,130,43,22,'none').replace('fill="none"','fill="none" stroke="white" stroke-width="2"');
  if(place==='street') return horizon+box(6,91,228,63,10,'#d6e5ee')+box(75,72,31,74,2,'#bfd7e9')+box(125,83,39,65,2,'#adccdf')+box(6,147,228,12,5,'#879bad');
  if(place==='desk') return box(6,62,228,95,16,'#e2efff')+line('M90 62v87m60 -87v87M7 87h225','#fff',4)+box(6,144,228,16,5,'#ae8062');
  if(place==='home') return box(6,62,228,95,16,'#ffead2')+box(90,68,60,54,4,'#bde8ff')+line('M120 68v53M90 92h60','#fff',4)+box(6,146,228,14,5,'#c48354');
  return base;
}

// Each character faces the middle. Gestures and expressions carry the reaction.
function character(mood, right, person) {
  const [skin,shirt,hairColor,style]=cast[person];
  const alt=style==='bun'||style==='braid';
  const angry = mood==='angry', sad = ['sad','fear','unsure','angry'].includes(mood);
  const closed = ['laugh','calm','ignore'].includes(mood);
  const talking = ['ask','shock','fear','shout'].includes(mood);
  const eyes = closed ? line('M-12 1q4 4 8 0M6 1q4 4 8 0') :
    dot(-6,1,2.8,ink)+dot(11,1,2.8,ink);
  const brows = angry ? 'M-13 -9l10 5M6 -4l10 -5' : sad ? 'M-13 -5l9 -4M7 -9l8 4' :
    mood==='stop' ? 'M-13 -9l10 5M6 -4l10 -5' : mood==='ask' ? 'M-13 -8l9 -2M7 -6h8' : 'M-12 -6h7M7 -6h7';
  const mouth = talking ? oval(3,12,4,5,ink) : mood==='laugh' ? path('M-7 8h20Q4 29 -7 8',ink) :
    line(sad?'M-4 14q7 -7 14 0':['plain','ignore','stop'].includes(mood)?'M-3 12h12':'M-4 10q7 8 14 0');
  const cut = alt ? dot(-19,-25,16,ink)+dot(-14,-19,15,ink)+dot(3,-22,14,ink)+dot(16,-17,11,ink) :
    path('M-26 3Q-37 -30 -9 -29Q7 -29 17 -35L14 -27Q31 -25 24 -9Q10 -13 -6 -8L-17 -10L-21 5Z',ink);
  const curls=['curls','specs'].includes(style);
  const hair=(curls ? [-20,-10,0,10,20].map(x=>dot(x,-22+Math.abs(x)*.35,10,hairColor)).join('') : '')+
    cut.replaceAll(ink,hairColor)+(style==='cap'?box(-26,-30,49,18,8,shirt)+box(-25,-17,60,7,3,shirt):'');
  const glasses=['glasses','specs'].includes(style) ? line('M-15 -3h16v5q0 6 -8 6t-8 -6ZM5 -3h16v5q0 6 -8 6t-8 -6ZM1 0h4',ink,2) : '';
  const hand = mood==='offer' ? 'M15 36Q30 57 48 34' : mood==='stop' ? 'M15 36Q39 62 37 8' :
    mood==='unsure' ? 'M13 41Q32 51 12 20' : 'M15 36L24 57';
  const endpoint = mood==='offer'?[48,34]:mood==='stop'?[37,8]:mood==='unsure'?[12,20]:[24,57];
  return group(right?'translate(187 96) scale(-1 1)':'translate(53 96)',
    (alt||style==='bob'?box(-27,-22,51,61,18,hairColor):'')+
    path('M-30 61Q-29 23 -6 24H6Q29 23 30 61Z',shirt)+
    line('M-15 38L-22 57',shirt,15)+line(hand,shirt,13)+
    box(-7,15,14,17,6,skin)+dot(-23,3,6,skin)+oval(0,0,24,25,skin)+hair+
    group(mood==='ignore'?'scale(-1 1)':'',line(brows,ink,2.5)+eyes+mouth+glasses)+
    dot(...endpoint,7,skin));
}
function balloon(s,right) {
  if (s==='-') return '';
  const x=right?179:61, color=right?'#ccf3e9':'#d8e7ff';
  const rows=s.split('/');
  return box(x-56,3,112,48,17,color)+path(`M${x-10} 48l13 12 5 -12Z`,color)+
    rows.map((row,i)=>text(x,rows.length===1?33:23+i*20,Math.min(18,Math.floor(174/row.length)),row)).join('');
}
const arrow = line('M102 85h36m-12 -12 12 12 -12 12',blue,6);
const base=box(5,62,230,100,48,'#f0f6ff')+oval(120,157,105,7,'#d3e4f5');
function conversation([left,right,item,a,b],word) {
  const [place,one,two]=setting(word,item);
  return backdrop(place)+character(left,false,one)+character(right,true,two)+balloon(a,false)+balloon(b,true)+prop(item,120,116,51);
}
function change([first,last,a,b,relation]) {
  return base+prop(first,53,90,84)+prop(last,187,90,84)+
    (relation ? text(120,96,30,relation,teal):arrow)+
    text(58,35,Math.min(18,Math.floor(176/a.length)),a)+text(182,35,Math.min(18,Math.floor(176/b.length)),b);
}
function reaction([first,last,item,a,b],word) {
  const [,person]=setting(word,item);
  return base+character(first,false,person)+character(last,true,person)+arrow+prop(item,120,130,46)+balloon(a,false)+balloon(b,true);
}
// Short visual examples for comparisons, processes and decisions.
function example([item, heading, caption, color]) {
  const accent = {red: '#b63536', blue: '#1e589f', green: '#086e60'}[color] || ink;
  return box(4,4,232,162,22,'#edf4fc') +
    box(12,12,216,104,16,'#fff') + prop(item,120,65,96) +
    box(26,103,188,29,14,accent)+text(120,123,16,heading,'white')+
    text(120,154,Math.min(17,Math.floor(360/caption.length)),caption);
}
function steps(args) {
  const [a,b,c,one,two,three,caption] = args;
  const stage = (item,i) => {
    const x=43+i*77, label=[one,two,three][i];
    return dot(x,67,35,'white')+prop(item,x,67,62)+
      text(x,124,Math.min(16,Math.floor(122/label.length)),label);
  };
  return box(3,7,234,156,19,'#e5f2fe')+[a,b,c].map(stage).join('')+
    [81,158].map(x=>dot(x,67,10,blue)+line(`M${x-2} 63l4 4 -4 4`,'white',2.6)).join('')+
    text(120,148,Math.min(17,Math.floor(360/caption.length)),caption,teal);
}
// One speaker at a counter, with the evidence or the object of their choice.
function counter([mood,item,phrase,caption],word) {
  const phraseLines=phrase.split('/');
  return box(5,7,230,156,22,'#e5f3f1')+
    box(91,14,135,56,15,'#fff')+path('M94 45l-20 20 32-7','white')+
    phraseLines.map((s,i)=>text(158,phraseLines.length===1?48:37+i*21,Math.min(18,Math.floor(206/s.length)),s)).join('')+
    group('translate(9 -15)',character(mood,false,setting(word,item)[1]))+
    box(8,126,224,37,13,ink)+prop(item,163,99,61)+
    text(120,151,Math.min(17,Math.floor(355/caption.length)),caption,'white');
}
function comparison([a,b,left,right,caption]) {
  const pane=(x,item,label,fill)=>box(x,7,111,119,17,fill)+prop(item,x+55,55,78)+
    text(x+55,113,Math.min(17,Math.floor(174/label.length)),label);
  return pane(6,a,left,'#e6f2ff')+pane(123,b,right,'#ffebd5')+
    text(120,151,Math.min(18,Math.floor(386/caption.length)),caption);
}

// Classroom-style cutaways. The drawing is the example, the caption gives context.
function board([picture,caption]) {
  const gray='#a8bed2', yellow='#ffb531';
  const tile=(x,y,c)=>box(x,y,24,24,5,c);
  const grid=(color)=>Array.from({length:20},(_,i)=>dot(48+i%5*36,28+Math.floor(i/5)*25,9,color(i))).join('');
  const bars=(values,c)=>values.map((v,i)=>box(29+i*38,116-v,28,v,4,c(i))).join('');
  const strokes=(rows)=>rows.map((c,i)=>box(42,17+i*18,i===5?92:155,9,4,c)).join('');
  const wall=box(64,17,112,103,6,'#8eb4d0');
  const frame=box(58,14,124,108,8,ink)+box(66,22,108,92,4,'#fff');
  const figures={
    area:box(53,20,135,90,3,'#92dfcc')+line('M53 50h135M53 80h135M98 20v90M143 20v90',teal)+text(120,72,20,'9 units²'),
    formula:box(53,30,135,75,4,'#b7e7fd')+text(120,75,24,'A = l × w')+text(120,24,19,'l')+text(39,72,18,'w'),
    same:bars([75,75,75,75,75],()=>teal),
    few:bars([12,15,100,12,10],i=>i===2?coral:gray),
    biggest:bars([45,99,25,36,51],i=>i===1?blue:gray),
    near:grid(i=>i===19?gray:teal),
    most:grid(i=>i<16?blue:gray),
    all:grid(()=>teal),
    one:grid(i=>i===7?coral:gray),
    odd:grid(i=>i===13?coral:blue),
    many:grid(i=>[blue,teal,coral,yellow][i%4]),
    middle:dot(120,66,55,blue)+dot(120,66,38,'#b5deff')+dot(120,66,19,coral),
    section:box(36,16,168,102,6,gray)+box(92,16,56,102,0,blue)+line('M92 16v102M148 16v102','#fff',4),
    inside:frame+dot(120,68,20,coral),
    outside:frame+dot(203,68,18,coral),
    sole:dot(120,68,27,blue)+text(120,76,23,'1','#fff'),
    apart:tile(28,53,blue)+tile(108,53,blue)+tile(188,53,blue),
    joined:tile(84,53,teal)+tile(108,53,teal)+tile(132,53,teal)+line('M28 65h41l-10 -10m10 10 -10 10M212 65h-41l10 -10m-10 10 10 10',ink,4),
    blend:dot(49,66,23,blue)+text(87,74,23,'+')+dot(123,66,23,yellow)+text(160,74,23,'=')+dot(196,66,23,teal),
    divide:dot(120,32,22,ink)+line('M120 54v9M56 83V63h128v20')+dot(56,99,20,blue)+dot(184,99,20,coral),
    base:wall+box(40,107,160,18,4,coral)+line('M120 34v57m-12 -12 12 12 12 -12','#fff',6),
    brace:wall+path('M171 47v73h43Z',coral)+path('M69 47v73H26Z',coral),
    rigid:line('M24 64H216',teal,13)+line('M120 12v36m-9 -10 9 10 9 -10',ink,5)+path('M24 75l-12 37h24ZM216 75l-12 37h24Z',blue),
    balance:box(102,87,36,35,3,ink)+box(32,77,176,12,4,teal)+tile(39,52,blue)+tile(177,52,blue),
    risk:box(18,72,109,55,3,ink)+box(94,14,57,57,4,coral)+line('M166 40q26 12 26 55m-9 -10 9 10 9 -10',coral,4),
    thin:line('M23 67H217',coral,1.5)+dot(25,67,14,teal)+dot(215,67,14,teal),
    tangent:dot(120,74,49,'#8bcfff')+line('M25 25H215',coral,5)+dot(120,25,6,ink),
    gas:grid(i=>i%6===0?blue:'none'),
    pores:Array.from({length:6},(_,i)=>tile(18+36*i,52,gray)).join('')+[48,120,192].map(x=>line(`M${x} 18v88m-8 -10 8 10 8 -10`,blue,4)).join(''),
    oneline:strokes([gray,gray,coral,gray,gray,gray]),
    first:strokes([coral,gray,gray,gray,gray,gray]),
    paragraph:strokes([gray,gray,blue,blue,blue,gray]),
    initial:strokes([blue,blue,gray,gray,gray,gray]),
    final:strokes([gray,gray,gray,gray,blue,blue]),
    chronology:[1,2,3,4].map((n,i)=>dot(36+i*56,65,22,blue)+text(36+i*56,73,24,String(n),'#fff')).join(''),
    fraction:bars([8,8,8,8,8],()=>coral)+line('M25 15v103h194',ink),
    converge:dot(120,68,16,coral)+[0,90,180,270].map(a=>group('rotate('+a+' 120 68)',line('M120 10v33m-8 -8 8 8 8 -8',ink,5))).join(''),
    route:line('M34 91L120 33L206 91',teal,6)+[[34,91,'A'],[120,33,'B'],[206,91,'C']].map(([x,y,t])=>dot(x,y,20,blue)+text(x,y+7,20,t,'#fff')).join(''),
    shared:[0,1,2].map(i=>group('translate('+i*75+' 0)',dot(45,41,16,ink)+box(23,57,44,27,11,blue)+dot(32,103,10,yellow)+dot(58,103,10,yellow))).join(''),
    north:path('M64 28L97 12L113 25L158 14L185 41L153 73L165 100L133 121L89 104L77 68L49 59Z',gray)+path('M64 28L97 12L113 25L158 14L185 41L164 61L118 53L77 68L49 59Z',teal)+text(116,45,17,'NORTH','#fff'),
    pendulum:line('M68 15H172',ink,7)+line('M120 16L57 85M120 16L183 85',gray,3)+dot(57,85,12,gray)+dot(183,85,12,gray)+line('M120 17V106',ink,4)+dot(120,106,15,blue)+line('M34 95Q120 157 206 95M34 95l4 14M34 95l15 -1M206 95l-5 14M206 95l-15 -1',teal,4),
    group:line('M120 43V64M49 88V64H191V88',ink,4)+box(63,7,114,40,8,blue)+text(120,33,19,'Parent Co.','#fff')+box(7,83,86,35,7,teal)+box(148,83,86,35,7,coral)+text(50,106,18,'A Ltd','#fff')+text(191,106,18,'B Ltd','#fff'),
    states:box(18,7,204,115,10,blue)+text(120,32,17,'National powers','#fff')+box(25,47,92,67,7,'#fff')+box(123,47,92,67,7,'#fff')+text(71,86,18,'State A')+text(169,86,18,'State B'),
    form:box(28,7,184,114,10,'#fff')+text(120,35,18,'Age: 28')+line('M49 46H191',gray,2)+box(43,58,16,16,3,teal)+line('M46 65l4 5 7 -8','#fff',2)+text(109,73,18,'Female')+box(43,87,16,16,3,gray)+text(99,102,18,'Male'),
    tangle:[0,1,2,3,4,5,6,7].map(i=>group('rotate('+(i*23)+' 120 67)',box(60,42,120,55,3,[yellow,teal,gray,'#fff'][i%4])+line('M74 56h65M74 68h90M74 80h44',ink,3))).join('')+text(202,86,38,'?',coral),
    hide:prop('money-bag',78,89,53)+prop('person-running',125,61,84)+prop('deciduous-tree',187,69,94)+line('M22 46h52M34 57h27',gray,4),
    clot:dot(53,66,40,'#f9cbd1')+dot(184,66,40,'#f9cbd1')+line('M103 66h30l-8 -9m8 9 -8 9',ink,4)+[0,1,2,3,4,5].map(i=>group('rotate('+i*60+' 53 66)',oval(53,42,10,6,coral))+group('rotate('+i*60+' 184 66)',oval(184,53,12,9,'#ad3340'))).join('')+dot(184,66,9,'#ad3340'),
    catalyst:prop('test-tube',49,34,49)+prop('test-tube',49,96,49)+text(142,40,19,'Alone: slow')+text(142,103,19,'+ Pt: faster'),
    community:prop('houses',64,65,96)+prop('ballot-box-with-ballot',178,65,91),
    blendStyles:prop('violin',42,63,70)+prop('guitar',122,63,70)+prop('drum',199,63,70),
    memorial:prop('candle',65,68,77)+prop('memo',152,68,83),
    lament:prop('candle',65,68,77)+prop('violin',152,68,83),
    growth:[0,1,2,3,4].map(i=>Array.from({length:2**i},(_,j)=>dot(30+i*45,112-j*6.2,3.2,teal)).join('')+text(30+i*45,132,14,String(2**i))).join(''),
    crash:line('M26 12v109h192',gray)+line('M36 23l28 7 32 -9 23 6 12 76 32 5 39 -7',coral,6)+text(174,52,17,'−80%',coral),
    gentle:line('M26 12v109h192',gray)+line('M36 30l44 8 39 8 39 10 48 11',blue,6)+text(108,91,17,'Year by year'),
    forecast:line('M21 14v107h207',gray)+line('M34 103l32 -17 31 -9 26 -25',blue,5)+
      '<path d="M123 52L161 36L202 19" fill="none" stroke="#118777" stroke-dasharray="7 6" stroke-width="5"/>'+
      text(61,37,15,'Past')+text(184,77,15,'Future?'),
    blocks:line('M18 80H215',gray,27)+line('M29 80h72l-9 -9m9 9 -9 9',ink,5)+prop('construction',151,64,73)+prop('person-walking',44,41,45),
    range:line('M33 74h174',gray,14)+[0,1,2,3,4,5].map(i=>line(`M${33+35*i} 62v23`,ink)+text(33+35*i,108,16,String(i*10))).join('')+path('M126 54l-9 -16h18Z',coral)+text(128,27,18,'≈ 27',coral),
    ratioShare:dot(78,66,50,teal)+path('M78 66V16A50 50 0 0 1 128 66Z',yellow)+text(177,54,19,'1 in 4')+text(177,84,24,'25%'),
    parallelTime:box(29,22,135,31,8,blue)+box(85,76,130,31,8,teal)+text(96,44,16,'Class 1–3','#fff')+text(150,98,16,'Work 2–4','#fff')+line('M86 57h77',coral,6),
    targetTime:prop('calendar',53,68,77)+text(163,55,18,'30 days')+text(163,84,19,'60 words'),
    votes:box(22,32,196,27,8,teal)+box(22,81,49,27,8,coral)+text(118,51,17,'80 votes','#fff')+text(126,102,17,'20 votes'),
    portion:prop('pizza',60,70,93)+text(172,59,18,'1 slice')+text(172,87,17,'for Sam'),
    exact:prop('alarm-clock',56,66,77)+text(170,54,16,'Departure')+text(170,85,22,'08:03:15'),
    transfer:prop('outbox-tray',46,65,67)+prop('envelope',121,63,49)+prop('inbox-tray',196,65,67)+line('M57 107h130l-9 -8m9 8 -9 8',teal,4),
    drop:dot(61,63,45,blue)+text(61,69,17,'100%', '#fff')+dot(183,63,18,coral)+text(183,69,14,'15%','#fff')+line('M114 63h35l-7 -6m7 6 -7 6'),
    triangle:line('M43 109L120 27L196 109Z',gray,7)+prop('person',120,27,49)+prop('angry-face',43,106,39)+prop('angry-face',196,106,39)+prop('handshake',120,100,54),
    vision:prop('eye',50,68,65)+line('M88 67h38l-7 -8m7 8 -7 8',teal)+text(178,41,34,'E')+text(178,71,21,'F P')+text(178,95,16,'T O Z'),
    hidden:prop('fog',54,65,85)+prop('sun',184,42,42)+prop('house',184,86,64)+line('M96 66h36l-7 -8m7 8 -7 8',teal),
    exactChoice:prop('house',43,77,63)+prop('house',120,77,63)+prop('house',197,77,63)+text(43,124,15,'10')+text(120,124,15,'12')+text(197,124,15,'14')+path('M110 21h20l-10 19Z',coral),
    survey:box(35,8,170,118,10,'white')+text(120,34,17,'How often?')+['Daily','Weekly','Never'].map((s,i)=>dot(58,54+i*26,8,gray)+text(118,59+i*26,15,s)).join('')+dot(58,80,5,blue),
    newIdea:prop('candle',42,67,57)+prop('light-bulb',119,67,60)+prop('flashlight',194,67,54)+text(81,71,18,'→')+text(157,71,18,'→'),
    direction:line('M30 32v67h176',gray,16)+prop('person-walking',30,30,42)+prop('school',202,65,53)+line('M58 99h92l-8 -8m8 8 -8 8',teal),
    samePath:line('M23 88H215',gray,10)+prop('person-walking',32,63,48)+prop('house',202,62,58)+line('M64 88h98l-10 -10m10 10 -10 10',teal,5),
    strut:line('M39 111V31H203',ink,14)+line('M40 103L126 31',coral,12)+line('M149 90L103 69l12 -6m-12 6 5 13',blue,4),
    walk:oval(122,123,62,5,'#cbdced')+line('M116 81l-24 36h-9M120 81l20 6 14 24 9 -4',ink,10)+line('M113 58L88 74l14 9M119 57l17 5 13 -12',blue,10)+dot(152,47,6,'#f8b679')+line('M111 58L119 77',blue,25)+group('rotate(-18 106 32)',dot(106,31,21,'#ffbd83')+path('M85 36Q71 2 119 9L127 4L124 23L96 23L92 37Z',ink)+line('M110 30q4 2 8 0M113 40q4 3 8 -1',ink,2.6))+line('M72 63l-18 5M75 76l-13 6',yellow,4),
    barrier:path('M11 60Q33 47 59 60T108 60V118H11Z',blue)+path('M79 118L95 30H118L140 118Z',ink)+path('M151 114V73H204V114Z',yellow)+path('M142 75L177 42L213 75Z',coral)+box(172,87,12,27,2,ink)+line('M12 119H225',teal,5),
    shard:path('M32 28H104L94 108Q68 121 42 108Z',blue)+path('M68 28L96 28L82 67L63 54Z','#eff6ff')+path('M151 47L179 47L165 86L146 73Z',blue)+line('M100 51L133 62l-6 -9m6 9 -11 5',coral,3),
    cliff:path('M10 32H91L85 112H10ZM145 32H181L176 50L155 66L149 111H145Z','#b8794b')+path('M91 79Q117 65 123 79V112H85ZM155 79Q184 65 194 79T231 79V112H149Z',blue)+line('M101 43H132l-8 -8m8 8 -8 8',ink,4),
    frame:line('M47 121V50L120 12L193 50V121ZM47 50H193M120 12V121M47 121L120 50L193 121',teal,6),
    spread:[0,1,2,3,4,5,6,7,8].map((i)=>dot(49+(i%3)*9,58+Math.floor(i/3)*9,4,blue)+dot(157+i%3*29,32+Math.floor(i/3)*34,4,blue)).join('')+line('M90 66H133l-11 -10m11 10 -11 10',ink,4),
    drift:line('M23 104L50 24L97 86L34 66L148 39L205 106L122 98L187 17',blue,5)+dot(23,104,9,teal)+dot(187,17,9,coral),
    mix:dot(58,65,39,blue)+tile(121,24,yellow)+tile(156,78,coral)+dot(191,29,11,blue)+dot(205,102,9,teal)+tile(167,42,ink)+line('M106 66H142l-7 -7m7 7 -7 7',ink,3),
    deep:box(29,12,182,113,8,'#7ed3f2')+box(29,49,182,76,6,blue)+box(29,92,182,33,5,'#21427e')+line('M120 23V112l-10 -10m10 10 10 -10','#fff',5),
    whim:prop('cloud',42,45,53)+prop('cloud',196,78,57)+prop('fish',113,76,85)+path('M127 64Q168 9 110 16Q68 15 127 64Z',coral)+line('M127 60L124 68',ink,2),
    ratio:dot(53,37,16,yellow)+dot(34,98,16,yellow)+dot(72,98,16,yellow)+text(155,43,21,'1 h = $10')+text(155,104,21,'2 h = $20'),
    firstChoice:[1,2,3].map((n,i)=>dot(53+i*67,68,28,i===0?coral:gray)+text(53+i*67,76,24,String(n),'#fff')).join(''),
    secondChoice:[1,2,3].map((n,i)=>dot(53+i*67,68,28,i===1?coral:gray)+text(53+i*67,76,24,String(n),'#fff')).join(''),
  };
  if (!figures[picture]) throw Error(picture);
  return box(3,3,234,164,20,'#eff6ff')+figures[picture]+text(120,151,Math.min(18,Math.floor(360/caption.length)),caption);
}

const scenes = {easy:{},gre:{}};
const art = 'public/art/scenes';
let kind,deck;
for (const row of readFileSync('scripts/scenes.txt','utf8').trim().split('\n')) {
  if (!row || row.startsWith('#')) continue;
  if (row.startsWith('[')) {
    [deck,kind]=row.slice(1,-1).split(' ');
    continue;
  }
  const [words,...args] = row.split('|');
  if (kind === 'storyset') {
    scenes[deck][words] = 'scenes/storyset/' + words + '.webp';
    continue;
  }
  const render = {conversation, change, reaction, board, steps, comparison, example, counter}[kind];
  if (!render || args.length !== ({ board:2, steps:7, counter:4, example:4 }[kind] || 5) && !(kind==='change' && args.length===4)) throw Error(row);
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 170">'+render(args,words)+'</svg>';
  const file = deck+'-'+words.split(',')[0].toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.svg';
  writeFileSync(art+'/'+file,svg);
  for (const word of words.split(',')) {
    if (scenes[deck][word]) throw Error(word);
    scenes[deck][word]='scenes/'+file;
  }
}
writeFileSync('src/lib/scenes.js','// Generated by scripts/scenes.mjs\nexport const scenes = '+JSON.stringify(scenes,null,2)+';\n');
