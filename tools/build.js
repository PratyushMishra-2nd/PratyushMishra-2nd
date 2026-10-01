/* Network — profile art generator.
   Hero transit map + station plates, each in two inks.
   Run: node tools/build.js        Output: assets/*.svg
   ---------------------------------------------------------------------- */
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, '..', 'assets');
fs.mkdirSync(OUT, { recursive: true });

/* ── inks ─────────────────────────────────────────────────────────────── */
const LIGHT = { id:'light', bg:'#FCFBF8', panel:'#F2F0EA', ink:'#14171A', soft:'#5F6970', faint:'#8E979D',
  hair:'#DAD7CE', agents:'#D8501F', retrieval:'#12707F', systems:'#2B4894', ground:'#B98200', production:'#14171A' };
const DARK  = { id:'dark',  bg:'#0C0F13', panel:'#131820', ink:'#EDEBE4', soft:'#95A0A8', faint:'#5F6A73',
  hair:'#222932', agents:'#FF6B3D', retrieval:'#3FB6C6', systems:'#6E8EE8', ground:'#E5AC2E', production:'#EDEBE4' };

const SANS = `'Inter','Helvetica Neue',Helvetica,Arial,sans-serif`;
const MONO = `ui-monospace,'SFMono-Regular',Menlo,Consolas,'Liberation Mono',monospace`;
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

const T = (x,y,s,o={}) => `<text x="${x}" y="${y}" font-family="${o.mono?MONO:SANS}" font-size="${o.size||10}"`
  + (o.weight?` font-weight="${o.weight}"`:``) + (o.ls!==undefined?` letter-spacing="${o.ls}"`:``)
  + ` fill="${o.fill}"` + (o.anchor?` text-anchor="${o.anchor}"`:``) + (o.op!==undefined?` opacity="${o.op}"`:``)
  + `>${esc(s)}</text>`;
const L = (x1,y1,x2,y2,o={}) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${o.s}" stroke-width="${o.w||1}"${o.d?` stroke-dasharray="${o.d}"`:``} fill="none"/>`;
const R = (x,y,w,h,o={}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.f||'none'}"${o.s?` stroke="${o.s}"`:``} stroke-width="${o.w||1}"${o.d?` stroke-dasharray="${o.d}"`:``}${o.rx?` rx="${o.rx}"`:``}${o.op!==undefined?` opacity="${o.op}"`:``}/>`;
const C = (cx,cy,r,o={}) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${o.f||'none'}"${o.s?` stroke="${o.s}"`:``} stroke-width="${o.w||1}"${o.d?` stroke-dasharray="${o.d}"`:``}/>`;
const ARR = (x1,y1,x2,y2,o={}) => {
  const a = Math.atan2(y2-y1,x2-x1), h=4.5;
  const p1=[x2-h*Math.cos(a-0.4), y2-h*Math.sin(a-0.4)], p2=[x2-h*Math.cos(a+0.4), y2-h*Math.sin(a+0.4)];
  return L(x1,y1,x2,y2,o) + `<path d="M${x2} ${y2}L${p1[0].toFixed(1)} ${p1[1].toFixed(1)}M${x2} ${y2}L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}" stroke="${o.s}" stroke-width="${o.w||1}" fill="none"/>`;
};
const wrap = (W,H,body,label) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${body}</svg>\n`;

/* A readout: one number, one caption. Used where a claim has a measurement. */
const readout = (P, x, y, value, caption, col) =>
  T(x, y, value, { size: 22, weight: 800, ls: -0.4, fill: col, mono: true })
  + T(x, y + 16, caption, { size: 8.5, weight: 700, ls: 1.4, fill: P.faint });

/* ══ HERO · THE NETWORK ════════════════════════════════════════════════ */
const LINES = [
  { key:'agents',    name:'AGENTS',     y:186, x0:150, x1:742, ticks:5, kink:{ at:606, dy:28 } },
  { key:'retrieval', name:'RETRIEVAL',  y:240, x0:150, x1:820, ticks:4, kink:null },
  { key:'systems',   name:'SYSTEMS',    y:294, x0:150, x1:772, ticks:6, kink:{ at:668, dy:-28 } },
  { key:'ground',    name:'GROUNDWORK', y:348, x0:150, x1:700, ticks:5, kink:null },
];
/* The work that pays. Drawn heavier because it is, and closed because it has
   to be — the stubs run off the line and terminate blind. */
const MAINLINE = { key:'production', name:'IN PRODUCTION', y:432, x0:150, x1:836 };
const STATIONS = [
  { line:'agents',    x:300, label:'BROWSER AGENT',  place:'above' },
  { line:'agents',    x:500, label:'SIGNALLENS',     place:'above' },
  { line:'retrieval', x:520, label:'LEXGUARD',       place:'below' },
  { line:'systems',   x:330, label:'DILIGENCEREADY', place:'below' },
  { line:'systems',   x:596, label:'TYPEAHEAD',      place:'below' },
];

function linePath(l) {
  if (!l.kink) return `M${l.x0} ${l.y}H${l.x1}`;
  const k = l.kink, e = Math.abs(k.dy);
  return `M${l.x0} ${l.y}H${k.at}L${k.at + e} ${l.y + k.dy}H${l.x1}`;
}

function hero(P) {
  const W = 880, H = 540;
  let s = R(0,0,W,H,{f:P.bg});

  s += T(40,52,'PRATYUSH MISHRA',{size:12,weight:700,ls:5.6,fill:P.ink});
  s += T(40,92,'FOUR LINES AND A MAINLINE',{size:31,weight:800,ls:-0.6,fill:P.ink});
  s += T(840,52,'BANGALORE · 2024—2026',{size:9.5,ls:1.5,fill:P.faint,anchor:'end',mono:true});
  s += T(40,116,'Co-founder and engineer at Trackaroo. Computer science at Scaler School of Technology.',{size:12.5,fill:P.soft});
  s += L(40,136,840,136,{s:P.hair,w:1.4});

  LINES.forEach(l => {
    s += `<path d="${linePath(l)}" fill="none" stroke="${P[l.key]}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += T(136,l.y+4,l.name,{size:9,weight:700,ls:1.2,fill:P[l.key],anchor:'end'});
    const endY = l.kink ? l.y + l.kink.dy : l.y;
    s += C(l.x1,endY,4.6,{f:P.bg,s:P[l.key],w:3});
  });

  // minor ticks — unnamed work, the part that grows over time
  LINES.forEach(l => {
    const span = (l.kink ? l.kink.at : l.x1) - l.x0;
    for (let i = 1; i <= l.ticks; i++) {
      const x = l.x0 + span * (i / (l.ticks + 1));
      if (STATIONS.some(st => st.line === l.key && Math.abs(st.x - x) < 40)) continue;
      s += L(x, l.y - 9, x, l.y + 9, { s: P.bg, w: 2.4 });
      s += C(x, l.y, 3.2, { f: P.bg, s: P[l.key], w: 2 });
    }
  });

  STATIONS.forEach(st => {
    const l = LINES.find(x => x.key === st.line);
    const up = st.place === 'above';
    const ly = up ? l.y - 28 : l.y + 30;
    const w = st.label.length * 7.6 + 16;
    s += L(st.x, l.y + (up ? -12 : 12), st.x, ly + (up ? 5 : -9), { s: P.ink, w: 1.2 });
    s += R(st.x - w/2, ly - 12, w, 17, { f: P.bg });   // halo, so type never sits on a line
    s += T(st.x, ly, st.label, { size: 13, weight: 800, ls: .4, fill: P.ink, anchor: 'middle' });
    s += C(st.x, l.y, 10.5, { f: P.bg, s: P.ink, w: 3 });
    s += C(st.x, l.y, 4.2, { f: P[st.line] });
  });

  // the mainline — heavier, below a separator, closed at every stub
  s += L(40,392,840,392,{s:P.hair,d:'6 5'});
  s += T(40,410,'CLOSED TO THE PUBLIC',{size:9,weight:700,ls:2.2,fill:P.faint,mono:true});
  s += `<path d="M${MAINLINE.x0} ${MAINLINE.y}H${MAINLINE.x1}" fill="none" stroke="${P.production}" stroke-width="11" stroke-linecap="round"/>`;
  s += T(136,MAINLINE.y+4,MAINLINE.name,{size:9,weight:700,ls:1.2,fill:P.production,anchor:'end'});
  [300, 360, 620, 680, 740].forEach(x => {
    s += L(x, MAINLINE.y + 6, x, MAINLINE.y + 24, { s: P.production, w: 2.2 });
    s += R(x - 4, MAINLINE.y + 24, 8, 8, { f: P.production });
  });
  {
    const x = 470, ly = MAINLINE.y - 30, w = 'TRACKAROO'.length * 8.6 + 18;
    s += L(x, MAINLINE.y - 14, x, ly + 5, { s: P.production, w: 1.2 });
    s += R(x - w/2, ly - 13, w, 18, { f: P.bg });
    s += T(x, ly, 'TRACKAROO', { size: 14, weight: 800, ls: 1.2, fill: P.production, anchor: 'middle' });
    s += C(x, MAINLINE.y, 12, { f: P.bg, s: P.production, w: 3.4 });
    s += C(x, MAINLINE.y, 4.6, { f: P.production });
  }
  s += T(840,MAINLINE.y+50,'stubs terminate blind — the internals are not public',{size:10,fill:P.faint,anchor:'end',mono:true});

  // a service running the retrieval line
  const svc = LINES[1];
  s += `<circle r="5.4" fill="${P.ink}"><animateMotion dur="9s" repeatCount="indefinite" path="${linePath(svc)}"/></circle>`;

  s += L(40,494,840,494,{s:P.hair});
  LINES.forEach((l,i) => {
    const x = 40 + i*206;
    s += R(x,510,20,5,{f:P[l.key],rx:2.5});
    s += T(x+28,516,l.name,{size:9.5,weight:700,ls:1.2,fill:P.ink});
    const counts = { agents:'3 public', retrieval:'3 public', systems:'2 public', ground:'2 public' };
    s += T(x+28,531,counts[l.key],{size:9.5,fill:P.faint,mono:true});
  });
  return wrap(W,H,s,'A transit map of four public bodies of work — agents, retrieval, systems, groundwork — above a closed production mainline, Trackaroo. Named stations: SignalLens, DiligenceReady, Browser Agent, LexGuard, Typeahead.');
}

/* ══ STATION PLATES ════════════════════════════════════════════════════ */
/* The drawing is the working part of the thing, not a screenshot of it.
   Where a claim has a measurement behind it, the measurement is shown. */
const PLATES = {

'station-01-signallens': (P) => {
  const W=880,H=330; let s=R(0,0,W,H,{f:P.bg});
  s += R(0,0,10,H,{f:P.agents});
  s += T(44,54,'STATION 01 · AGENTS LINE',{size:9.5,weight:700,ls:2.4,fill:P.agents,mono:true});
  s += T(44,90,'SignalLens',{size:26,weight:800,ls:-0.3,fill:P.ink});
  s += T(44,120,'An always-on analyst for competitors, partners and regulators. It plans what to',{size:12.5,fill:P.soft});
  s += T(44,140,'watch, waits for a human to approve, then re-checks, verifies with quoted sources',{size:12.5,fill:P.soft});
  s += T(44,160,'and routes a card that says why the change matters to your company.',{size:12.5,fill:P.soft});
  s += T(44,196,'Python · FastAPI · Postgres job queue · NVIDIA NIM · Next.js',{size:10.5,fill:P.faint,mono:true});

  s += readout(P, 44, 250, '12 mo', 'HISTORY REPLAYED', P.agents);
  s += readout(P, 190, 250, 'CODE', 'DECIDES EVIDENCE STATUS', P.ink);
  s += readout(P, 384, 250, '359', 'BACKEND TESTS', P.ink);
  s += T(44,306,'A page-change alert says something moved. The work is deciding whether it matters.',{size:11.5,fill:P.soft});

  const px = 500, py = 70;
  ['PLAN','APPROVE','WATCH','VERIFY'].forEach((v,i) => {
    const x = px + i*84, hi = i===1;
    s += R(x,py,70,34,{s:hi?P.agents:P.ink,w:hi?2:1.5,rx:3});
    s += T(x+35,py+21,v,{size:9,weight:700,ls:1,fill:hi?P.agents:P.ink,anchor:'middle',mono:true});
    if (i<3) s += ARR(x+70,py+17,x+84,py+17,{s:P.soft});
  });
  s += ARR(px+287,py+34,px+287,py+64,{s:P.soft});
  s += R(px+232,py+64,110,34,{s:P.ink,w:1.5,rx:3});
  s += T(px+287,py+85,'ROUTE',{size:9,weight:700,ls:1,fill:P.ink,anchor:'middle',mono:true});
  s += T(px+12,py+78,'human gate',{size:10,fill:P.agents,mono:true});
  s += T(px+12,py+94,'before anything runs',{size:10,fill:P.faint,mono:true});
  s += R(px-2,py+120,346,36,{s:P.hair,w:1.3,d:'5 4',rx:3});
  s += T(px+171,py+142,'every run traced: tool, model, latency, tokens',{size:10,fill:P.faint,anchor:'middle',mono:true});
  return wrap(W,H,s,'SignalLens. An always-on agent that plans what to watch, waits for human approval, verifies changes with quoted sources and routes them to the team that owns them.');
},

'station-02-diligenceready': (P) => {
  const W=880,H=330; let s=R(0,0,W,H,{f:P.bg});
  s += R(0,0,10,H,{f:P.systems});
  s += T(44,54,'STATION 02 · SYSTEMS LINE',{size:9.5,weight:700,ls:2.4,fill:P.systems,mono:true});
  s += T(44,90,'DiligenceReady',{size:26,weight:800,ls:-0.3,fill:P.ink});
  s += T(44,120,'Books, GSTR-2B and the bank never agree. This reconciles them nightly for the CA',{size:12.5,fill:P.soft});
  s += T(44,140,'firms who carry thirty to eighty SMEs each, and puts a statutory deadline and a',{size:12.5,fill:P.soft});
  s += T(44,160,'rupee figure on every exception, traceable to the file line that produced it.',{size:12.5,fill:P.soft});
  s += T(44,196,'Python · FastAPI · Postgres 17 · Next.js · Step Functions · Lambda · Cedar',{size:10.5,fill:P.faint,mono:true});

  s += readout(P, 44, 250, 'R1–R13', 'RULES IN THE ENGINE', P.systems);
  s += readout(P, 196, 250, '0', 'FIGURES FROM A MODEL', P.ink);
  s += readout(P, 352, 250, '01:00', 'NIGHTLY RUN, IST', P.ink);
  s += T(44,306,'Deterministic code decides. The model only extracts and explains, and a guard checks it.',{size:11.5,fill:P.soft});

  const px = 520, py = 62;
  ['BOOKS','GSTR-2B','BANK'].forEach((v,i) => {
    const y = py + i*46;
    s += R(px,y,84,30,{s:P.ink,w:1.5,rx:3});
    s += T(px+42,y+19,v,{size:9,weight:700,ls:1,fill:P.ink,anchor:'middle',mono:true});
    s += ARR(px+84,y+15,px+150,py+61,{s:P.soft});
  });
  s += C(px+162,py+61,12,{f:P.bg,s:P.systems,w:2.4});
  s += C(px+162,py+61,4.4,{f:P.systems});
  s += T(px+162,py+94,'match',{size:10,fill:P.faint,anchor:'middle',mono:true});
  s += ARR(px+174,py+61,px+226,py+61,{s:P.soft});
  s += R(px+226,py+44,84,34,{s:P.systems,w:2,rx:3});
  s += T(px+268,py+65,'SQL ₹',{size:9,weight:700,ls:1,fill:P.systems,anchor:'middle',mono:true});
  s += R(px-2,py+150,314,36,{s:P.hair,w:1.3,d:'5 4',rx:3});
  s += T(px+155,py+172,'numeric guard rejects any invented figure',{size:10,fill:P.faint,anchor:'middle',mono:true});
  return wrap(W,H,s,'DiligenceReady. Books, GSTR-2B and bank data reconciled nightly by a deterministic rule engine; every rupee is a SQL aggregate and the model only explains.');
},

'station-03-browser-agent': (P) => {
  const W=880,H=300; let s=R(0,0,W,H,{f:P.bg});
  s += R(0,0,10,H,{f:P.agents});
  s += T(44,54,'STATION 03 · AGENTS LINE',{size:9.5,weight:700,ls:2.4,fill:P.agents,mono:true});
  s += T(44,90,'Browser Agent',{size:26,weight:800,ls:-0.3,fill:P.ink});
  s += T(44,120,'It reads the screenshot, decides, and clicks. No hand-written selectors and no',{size:12.5,fill:P.soft});
  s += T(44,140,'recorded script — the page is re-read every turn, so a moved button does not break',{size:12.5,fill:P.soft});
  s += T(44,160,'the run. You bring your own key; the browser runs where you can watch it work.',{size:12.5,fill:P.soft});
  s += T(44,196,'Python · browser automation · Gemini or OpenAI',{size:10.5,fill:P.faint,mono:true});
  s += T(44,254,'The interesting failure is when it is right about what to do and wrong about where it is.',{size:11.5,fill:P.soft});

  const bx=530, by=64;
  s += R(bx,by,296,150,{s:P.ink,w:1.5,rx:3});
  s += L(bx,by+24,bx+296,by+24,{s:P.ink,w:1.5});
  [12,24,36].forEach(dx=>s+=C(bx+dx,by+12,2.6,{f:P.faint}));
  s += R(bx+26,by+52,150,15,{s:P.hair,w:1.4,rx:2});
  s += R(bx+26,by+52,150,15,{s:P.agents,w:2,rx:2});
  s += R(bx+26,by+92,214,15,{s:P.hair,w:1.4,rx:2});
  s += C(bx+244,by+40,9,{s:P.soft,w:1.4}); s += C(bx+244,by+40,3,{f:P.soft});
  s += L(bx+244,by+50,bx+192,by+56,{s:P.soft,d:'3 3'});
  s += `<path d="M${bx+182} ${by+52}l12 10-5 1.3 2.8 5.4-2.8 1.5-3-5.4-4 3.2z" fill="${P.agents}"/>`;
  s += T(bx+148,by+186,'look → reason → act, once per turn',{size:10,fill:P.faint,anchor:'middle',mono:true});
  return wrap(W,H,s,'Browser Agent. Reads a screenshot, reasons, clicks. Look, reason, act, once per turn.');
},

'station-04-lexguard': (P) => {
  const W=880,H=330; let s=R(0,0,W,H,{f:P.bg});
  s += R(0,0,10,H,{f:P.retrieval});
  s += T(44,54,'STATION 04 · RETRIEVAL LINE',{size:9.5,weight:700,ls:2.4,fill:P.retrieval,mono:true});
  s += T(44,90,'LexGuard',{size:26,weight:800,ls:-0.3,fill:P.ink});
  s += T(44,120,'A contract goes in. Clauses come out, scored for risk and explained in language a',{size:12.5,fill:P.soft});
  s += T(44,140,'person will actually read, with a cited chat over the document and a comparison',{size:12.5,fill:P.soft});
  s += T(44,160,'against a benchmark. Every stage streams to the page as it finishes.',{size:12.5,fill:P.soft});
  s += T(44,196,'FastAPI · Next.js · Gemini · Cloud Run · SSE · pytest in CI',{size:10.5,fill:P.faint,mono:true});

  s += readout(P, 44, 250, '4', 'SECURITY CONTROLS', P.retrieval);
  s += readout(P, 210, 250, 'SSE', 'STAGED STREAMING', P.ink);
  s += readout(P, 384, 250, 'CI', 'TESTED ON EVERY PUSH', P.ink);
  s += T(44,306,'Untrusted text goes to a model. That is a security problem before it is a product.',{size:11.5,fill:P.soft});

  const px = 470, py = 74;
  ['EXTRACT','SCORE','EXPLAIN','CITE'].forEach((v,i) => {
    const x = px + i*92;
    s += R(x,py,78,34,{s:i===3?P.retrieval:P.ink,w:1.5,rx:3});
    s += T(x+39,py+21,v,{size:9,weight:700,ls:1,fill:i===3?P.retrieval:P.ink,anchor:'middle',mono:true});
    if (i<3) s += ARR(x+78,py+17,x+92,py+17,{s:P.soft});
  });
  s += R(px-2,py+56,354,52,{s:P.hair,w:1.3,d:'5 4',rx:3});
  s += T(px+12,py+78,'fail-closed auth · token bucket per user and IP',{size:10,fill:P.faint,mono:true});
  s += T(px+12,py+96,'owner-scoped reads · prompt-injection handling',{size:10,fill:P.faint,mono:true});
  [0,1,2,3,4].forEach(i => s += R(px+306+i*9, py+130, 5, 11, { f: i<3?P.retrieval:P.hair, rx:1 }));
  s += T(px+176,py+164,'each stage streams as it lands',{size:10,fill:P.faint,anchor:'middle',mono:true});
  return wrap(W,H,s,'LexGuard. Staged contract analysis — extract, score, explain, cite — streamed over server-sent events behind four security controls.');
},

'station-05-typeahead': (P) => {
  const W=880,H=330; let s=R(0,0,W,H,{f:P.bg});
  s += R(0,0,10,H,{f:P.systems});
  s += T(44,54,'STATION 05 · SYSTEMS LINE',{size:9.5,weight:700,ls:2.4,fill:P.systems,mono:true});
  s += T(44,90,'Distributed Search Suggestion System',{size:26,weight:800,ls:-0.3,fill:P.ink});
  s += T(44,120,'Type three letters, get the ten queries people actually search. Counts spread over a',{size:12.5,fill:P.soft});
  s += T(44,140,'150-node hash ring across three Redis shards, duplicate writes batched away, and a',{size:12.5,fill:P.soft});
  s += T(44,160,'PostgreSQL fallback that keeps answering when the cache does not.',{size:12.5,fill:P.soft});
  s += T(44,196,'Java 17 · Spring Boot 3 · Redis · PostgreSQL · React · Docker',{size:10.5,fill:P.faint,mono:true});

  s += readout(P, 44, 250, '1.78ms', 'SERVER P95', P.systems);
  s += readout(P, 168, 250, '8.1K/s', 'REQUESTS SERVED', P.ink);
  s += readout(P, 300, 250, '99.4%', 'CACHE HIT RATE', P.ink);
  s += readout(P, 416, 250, '1.3M', 'QUERIES INDEXED', P.ink);
  s += T(44,306,'Figures from local load tests, not a production claim. The design decisions are the project.',{size:11.5,fill:P.soft});

  const cx=690, cy=158, r=68;
  s += C(cx,cy,r,{s:P.ink,w:1.6});
  for (let i=0;i<12;i++){ const a=i*Math.PI/6, x=cx+r*Math.cos(a), y=cy+r*Math.sin(a);
    const shard = i%4===0;
    s += C(x,y,shard?7:4.2,{f:shard?P.systems:P.bg,s:shard?P.systems:P.ink,w:1.6}); }
  s += T(cx,cy-2,'150 vnodes',{size:10,fill:P.faint,anchor:'middle',mono:true});
  s += T(cx,cy+15,'3 shards',{size:10,fill:P.faint,anchor:'middle',mono:true});
  s += R(cx-37,40,74,26,{s:P.ink,w:1.5,rx:3});
  s += T(cx,58,'sho',{size:13,fill:P.ink,anchor:'middle',mono:true});
  s += ARR(cx,68,cx,cy-r-6,{s:P.systems,w:1.4});
  s += L(cx,cy+r+4,cx,cy+r+22,{s:P.hair,w:1.4,d:'4 3'});
  s += T(cx,cy+r+36,'fallback: PostgreSQL',{size:9.5,fill:P.faint,anchor:'middle',mono:true});
  return wrap(W,H,s,'Distributed Search Suggestion System. A prefix query hits a 150-node hash ring across three Redis shards, 1.78 millisecond p95 in local load tests.');
},

'station-06-trackaroo': (P) => {
  const W=880,H=350; let s=R(0,0,W,H,{f:P.bg});
  s += R(0,0,10,H,{f:P.production});
  s += T(44,54,'MAINLINE · IN PRODUCTION',{size:9.5,weight:700,ls:2.4,fill:P.faint,mono:true});
  s += T(44,90,'Trackaroo',{size:26,weight:800,ls:-0.3,fill:P.ink});
  s += T(44,120,'Co-founder and engineer since December 2024. A dealership operations platform in',{size:12.5,fill:P.soft});
  s += T(44,140,'daily commercial use — CRM, bookings, banking, warranty, vehicle operations — where',{size:12.5,fill:P.soft});
  s += T(44,160,'I own the backend and the schema, the scheduled and asynchronous work, and a good',{size:12.5,fill:P.soft});
  s += T(44,180,'share of the console and mobile app sitting on top of them.',{size:12.5,fill:P.soft});
  s += T(44,216,'Java 17 · Spring Boot · PostgreSQL · Redis · React 19 · React Native · Prometheus · Sentry',{size:10.5,fill:P.faint,mono:true});

  s += readout(P, 44, 272, '30s→<1s', 'REPORT LATENCY, N+1 REMOVED', P.production);
  s += readout(P, 244, 272, '119/342', 'FLYWAY MIGRATIONS AUTHORED', P.ink);
  s += readout(P, 444, 272, 'GRANT', 'GENAI ACCELERATOR, SELECTED', P.ink);
  s += T(44,328,'The code, the schema and the customers stay closed. What I learned from them shows up on the lines above.',{size:11.5,fill:P.soft});

  // the shape is public, the parts are not
  const bx=624, by=64;
  s += R(bx,by,202,150,{s:P.production,w:1.6,rx:3});
  [[14,14,82,34],[106,14,82,34],[14,60,50,34],[74,60,42,34],[126,60,62,34],[14,106,174,22]].forEach(c =>
    s += R(bx+c[0],by+c[1],c[2],c[3],{f:P.production,s:P.production,w:1.2,rx:2}));
  s += T(bx+101,by+176,'shape published · contents withheld',{size:10,fill:P.faint,anchor:'middle',mono:true});
  return wrap(W,H,s,'Mainline, in production — Trackaroo. Co-founder and engineer since December 2024 on a dealership operations platform. Report latency cut from thirty seconds to under one second; 119 of 342 Flyway migrations authored. Shape published, contents withheld.');
},
};

/* ── emit ─────────────────────────────────────────────────────────────── */
let n = 0;
for (const P of [LIGHT, DARK]) {
  fs.writeFileSync(path.join(OUT, `hero-network-${P.id}.svg`), hero(P)); n++;
  for (const [name, fn] of Object.entries(PLATES)) {
    fs.writeFileSync(path.join(OUT, `${name}-${P.id}.svg`), fn(P)); n++;
  }
}
console.log(`wrote ${n} files to ${OUT}`);
