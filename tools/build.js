/* Profile art generator: a metro map and a departures board.
     node tools/build.js           build from data/repos.json
     node tools/build.js --fetch   refresh stars and push dates from GitHub first
   No dependencies. Every animation starts from the finished drawing, so the art
   is complete with motion switched off. */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'assets');
const DATA = path.join(ROOT, 'data', 'repos.json');
const OWNER = 'PratyushMishra-2nd';

const LIGHT = { id: 'light', bg: '#FCFBF8', ink: '#14171A', soft: '#5F6970', faint: '#747E85', hair: '#DAD7CE',
  agents: '#D8501F', retrieval: '#12707F', systems: '#2B4894', ground: '#B98200' };
const DARK = { id: 'dark', bg: '#0C0F13', ink: '#EDEBE4', soft: '#95A0A8', faint: '#7C8790', hair: '#222932',
  agents: '#FF6B3D', retrieval: '#3FB6C6', systems: '#6E8EE8', ground: '#E5AC2E' };

const SANS = `'Inter','Helvetica Neue',Helvetica,Arial,sans-serif`;
const MONO = `ui-monospace,'SFMono-Regular',Menlo,Consolas,'Liberation Mono',monospace`;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const text = (x, y, s, o) => `<text x="${x}" y="${y}" font-family="${o.mono ? MONO : SANS}" font-size="${o.size}" fill="${o.fill}"`
  + (o.weight ? ` font-weight="${o.weight}"` : '') + (o.ls ? ` letter-spacing="${o.ls}"` : '')
  + (o.anchor ? ` text-anchor="${o.anchor}"` : '') + `>${esc(s)}</text>`;
const svg = (w, h, label, css, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">`
  + `<style>${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}.train{display:none}}</style>${body}</svg>\n`;

/* ── the map ──────────────────────────────────────────────────────────── */
const LINES = [
  { key: 'agents',    code: 'A', name: 'Agents',     note: 'act, then prove it',     y: 190, dur: 15, d: 'M70 190H248L360 302H520L632 190H820' },
  { key: 'retrieval', code: 'R', name: 'Retrieval',  note: 'answers with a source',  y: 254, dur: 19, d: 'M70 254H295L355 314H525L585 254H820' },
  { key: 'systems',   code: 'S', name: 'Systems',    note: 'rings, queues, ledgers', y: 386, dur: 17, d: 'M70 386H295L355 326H525L585 386H820' },
  { key: 'ground',    code: 'G', name: 'Groundwork', note: 'sockets and bytes',      y: 450, dur: 21, d: 'M70 450H248L360 338H520L632 450H760' },
];
const STOPS = [
  { line: 'agents',    x: 118, label: 'SignalLens',          up: true },
  { line: 'agents',    x: 216, label: 'Déjà Vu',             up: true },
  { line: 'agents',    x: 730, label: 'Agent Orchestration', up: true },
  { line: 'retrieval', x: 128, label: 'LexGuard' },
  { line: 'retrieval', x: 232, label: 'Marginalia' },
  { line: 'retrieval', x: 660, label: 'Jaanch', to: 'agents' },
  { line: 'retrieval', x: 768, label: 'Sankalp' },
  { line: 'systems',   x: 170, label: 'Typeahead',           up: true },
  { line: 'systems',   x: 648, label: 'DiligenceReady',      up: true },
  { line: 'systems',   x: 762, label: 'CleanYourPhone',      up: true },
  { line: 'ground',    x: 118, label: 'HTTP server' },
  { line: 'ground',    x: 216, label: 'bcurl' },
  { line: 'ground',    x: 696, label: 'Congestion pricing' },
];

function map(P) {
  const W = 880, H = 576;
  const yOf = k => LINES.find(l => l.key === k).y;
  let s = `<rect width="${W}" height="${H}" fill="${P.bg}"/>`;
  s += text(40, 72, 'Pratyush Mishra', { size: 40, weight: 800, ls: -1, fill: P.ink });
  s += text(40, 102, 'Co-founder and engineer at Trackaroo. I build agents that have to show their work.', { size: 14.5, fill: P.soft });
  s += text(840, 72, 'Bangalore', { size: 14.5, fill: P.soft, anchor: 'end' });

  LINES.forEach((l, i) => {
    s += `<path class="line" style="animation-delay:${i * 0.18}s" pathLength="1" d="${l.d}" fill="none" stroke="${P[l.key]}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`;
  });
  // trains run out and back, under the stations
  LINES.forEach((l, i) => {
    s += `<g class="train" opacity="0"><rect x="-13" y="-2" width="26" height="4" rx="2" fill="${P.bg}"/>`
      + `<set attributeName="opacity" to="1" begin="${2.4 + i * 0.5}s"/>`
      + `<animateMotion dur="${l.dur}s" begin="${2.4 + i * 0.5}s" repeatCount="indefinite" rotate="auto" calcMode="spline"`
      + ` keyPoints="0;1;1;0;0" keyTimes="0;0.46;0.5;0.96;1" keySplines=".4 0 .6 1;0 0 1 1;.4 0 .6 1;0 0 1 1" path="${l.d}"/></g>`;
  });

  LINES.forEach(l => {
    s += `<circle cx="52" cy="${l.y}" r="13" fill="${P[l.key]}"/>`
      + text(52, l.y + 5, l.code, { size: 14, weight: 800, fill: P.bg, anchor: 'middle' });
  });
  STOPS.forEach(st => {
    const y = yOf(st.line);
    if (st.to) { // interchange: one capsule across two lines
      const y2 = yOf(st.to);
      s += `<rect x="${st.x - 9}" y="${y2 - 9}" width="18" height="${y - y2 + 18}" rx="9" fill="${P.bg}" stroke="${P.ink}" stroke-width="3"/>`;
    } else {
      s += `<circle cx="${st.x}" cy="${y}" r="7.5" fill="${P.bg}" stroke="${P.ink}" stroke-width="3"/>`;
    }
    s += text(st.x, st.up ? y - 19 : y + 28, st.label, { size: 13, weight: 700, fill: P.ink, anchor: 'middle' });
  });

  // every line runs through the day job
  s += `<rect x="392" y="286" width="96" height="68" rx="34" fill="${P.bg}" stroke="${P.ink}" stroke-width="4.5"/>`;
  s += `<circle class="pulse" cx="440" cy="320" r="9" fill="${P.ink}"/>`;
  s += text(440, 268, 'Trackaroo', { size: 20, weight: 800, ls: -0.3, fill: P.ink, anchor: 'middle' });
  s += text(440, 380, 'in production', { size: 12.5, fill: P.soft, anchor: 'middle' });
  s += text(440, 397, 'closed source', { size: 12.5, fill: P.soft, anchor: 'middle' });

  s += `<path d="M40 505H840" stroke="${P.hair}"/>`;
  LINES.forEach((l, i) => {
    const x = 40 + i * 206;
    s += `<rect x="${x}" y="522" width="5" height="26" rx="2.5" fill="${P[l.key]}"/>`;
    s += text(x + 15, 532, l.name, { size: 13, weight: 700, fill: P.ink });
    s += text(x + 15, 548, l.note, { size: 12, fill: P.soft });
  });
  const css = `.line{stroke-dasharray:1;animation:draw 1.9s cubic-bezier(.6,0,.2,1) backwards}@keyframes draw{from{stroke-dashoffset:1}}`
    + `.pulse{transform-origin:440px 320px;animation:pulse 3s ease-in-out infinite}@keyframes pulse{50%{transform:scale(.6)}}`;
  return svg(W, H, 'Metro map of Pratyush Mishra\'s projects. Four lines, agents, retrieval, systems and groundwork, all pass through one hub: Trackaroo, in production and closed source.', css, s);
}

/* ── the departures board ─────────────────────────────────────────────── */
/* One SVG per row, so each row can be its own link. Always dark, like the real thing. */
const ROWS = [
  { id: 'deja-vu',             repo: 'Deja-Vu',             line: 'agents',    name: 'DEJA VU',             say: 'Blocks the mistake your agent already made' },
  { id: 'agent-orchestration', repo: 'AgentOrchestration',  line: 'agents',    name: 'AGENT ORCHESTRATION', say: 'Keeps each coding agent in its own files' },
  { id: 'cleanyourphone',      repo: 'CleanYourPhone',      line: 'systems',   name: 'CLEANYOURPHONE',      say: 'Free up Android storage in plain words' },
  { id: 'jaanch',              repo: 'Jaanch',              line: 'retrieval', name: 'JAANCH',              say: 'Checks investment tips against SEBI records' },
  { id: 'signallens',          repo: 'SignalLens',          line: 'agents',    name: 'SIGNALLENS',          say: 'Watches rivals, quotes its sources' },
  { id: 'diligenceready',      repo: 'DiligenceReady',      line: 'systems',   name: 'DILIGENCEREADY',      say: 'Books, GST and bank, reconciled nightly' },
  { id: 'typeahead',           repo: 'Distributed-Search-Suggestion-System', line: 'systems', name: 'TYPEAHEAD', say: 'Search suggestions over a Redis hash ring' },
  { id: 'lexguard',            repo: 'PROMPTWARS',          line: 'retrieval', name: 'LEXGUARD',            say: 'Reads a contract, scores every clause' },
];
const B = { bg: '#101317', tile: '#1D2228', seam: '#101317', ink: '#F4EFE0', soft: '#A3ADB5', amber: '#FFC247' };
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

function flaps(x, y, str, cells, fill, row) {
  const cw = 15, ch = 24;
  let s = '';
  [...str.padEnd(cells)].slice(0, cells).forEach((c, i) => {
    const cx = x + i * cw;
    s += `<rect x="${cx}" y="${y}" width="${cw - 1.5}" height="${ch}" rx="2" fill="${B.tile}"/>`;
    if (c !== ' ') s += `<g class="f" style="transform-origin:${cx}px ${y + ch / 2}px;animation-delay:${(row * 0.12 + i * 0.045).toFixed(2)}s">`
      + text(cx + (cw - 1.5) / 2, y + 17.5, c, { mono: true, size: 15.5, weight: 700, fill, anchor: 'middle' }) + '</g>';
    s += `<rect x="${cx}" y="${y + ch / 2 - 0.5}" width="${cw - 1.5}" height="1" fill="${B.seam}" opacity=".45"/>`;
  });
  return s;
}
const FLAP = `.f{animation:flap .16s linear 4 backwards}@keyframes flap{0%{transform:scaleY(0)}100%{transform:scaleY(1)}}`;

function boardHead() {
  const s = `<path d="M0 60V10A10 10 0 0 1 10 0H870A10 10 0 0 1 880 10V60Z" fill="${B.bg}"/>`
    + text(24, 30, 'Departures', { size: 19, weight: 800, fill: B.amber })
    + [[62, 'Project'], [372, 'What it does'], [700, 'Stars'], [762, 'Last push']].map(([x, t]) => text(x, 52, t, { size: 11.5, fill: B.soft })).join('');
  return svg(880, 60, 'Departures: public projects', '', s);
}
function boardRow(r, i, d, last) {
  const [, m, day] = d.pushed.split('-');
  const H = last ? 50 : 40;
  let s = last ? `<path d="M0 0H880V40A10 10 0 0 1 870 50H10A10 10 0 0 1 0 40Z" fill="${B.bg}"/>` : `<rect width="880" height="${H}" fill="${B.bg}"/>`;
  s += `<circle cx="36" cy="20" r="11" fill="${DARK[r.line]}"/>` + text(36, 24.5, LINES.find(l => l.key === r.line).code, { size: 12.5, weight: 800, fill: B.bg, anchor: 'middle' });
  s += flaps(62, 8, r.name, 20, B.ink, i);
  s += text(372, 25, r.say, { size: 14, fill: B.ink });
  if (d.stars) s += flaps(700, 8, String(d.stars).padStart(3), 3, B.amber, i);
  s += flaps(762, 8, `${day} ${MONTHS[m - 1]}`, 6, B.amber, i);
  return svg(880, H, `${r.name}. ${r.say}. Last push ${d.pushed}.`, FLAP, s);
}

async function refresh() {
  const token = process.env.GITHUB_TOKEN;
  const out = {};
  for (const r of ROWS) {
    const res = await fetch(`https://api.github.com/repos/${OWNER}/${r.repo}`, { headers: { 'User-Agent': 'profile-build', ...(token && { Authorization: `Bearer ${token}` }) } });
    if (!res.ok) throw new Error(`${r.repo}: HTTP ${res.status}`);
    const j = await res.json();
    out[r.repo] = { stars: j.stargazers_count, pushed: j.pushed_at.slice(0, 10) };
  }
  fs.mkdirSync(path.dirname(DATA), { recursive: true });
  fs.writeFileSync(DATA, JSON.stringify(out, null, 2) + '\n');
}

(async () => {
  if (process.argv.includes('--fetch')) await refresh();
  const data = JSON.parse(fs.readFileSync(DATA, 'utf8'));
  fs.mkdirSync(OUT, { recursive: true });
  const write = (n, c) => fs.writeFileSync(path.join(OUT, n), c);
  for (const P of [LIGHT, DARK]) write(`map-${P.id}.svg`, map(P));
  write('board-head.svg', boardHead());
  ROWS.forEach((r, i) => write(`board-${r.id}.svg`, boardRow(r, i, data[r.repo], i === ROWS.length - 1)));
})().catch(e => { console.error(e); process.exit(1); });
