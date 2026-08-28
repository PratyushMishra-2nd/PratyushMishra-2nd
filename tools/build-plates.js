/* Plate generator — TRK/PM Service Manual
   Emits every plate in light (offset stock) and dark (diazo) from one geometry
   definition. Run: node tools/build-plates.js
   ------------------------------------------------------------------------ */
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, '..', 'assets');
fs.mkdirSync(OUT, { recursive: true });

/* ── palettes ─────────────────────────────────────────────────────────── */
const LIGHT = {
  id: 'light',
  stock: '#EDEEE8', stockAlt: '#E3E6E0',
  ink: '#14181B', inkSoft: '#4A5257', inkFaint: '#79817F',
  rule: '#A8AFA9', hair: '#C3C8C2',
  process: '#1F4E79', oxide: '#A33A25',
  grid: '#1F4E79', gridOp: 0.05,
  ghost: '#1F4E79', ghostOp: 0.09,
};
const DARK = {
  id: 'dark',
  stock: '#0E1F2A', stockAlt: '#123040',
  ink: '#C9DAE3', inkSoft: '#8FA8B6', inkFaint: '#63808F',
  rule: '#2E4A5A', hair: '#1F3A48',
  process: '#7FB2D9', oxide: '#E0715A',
  grid: '#7FB2D9', gridOp: 0.07,
  ghost: '#7FB2D9', ghostOp: 0.13,
};

/* ── type stacks (GitHub will not load webfonts inside SVG — design for the
      fallback, don't merely tolerate it) ───────────────────────────────── */
const COND = `'Barlow Condensed','Arial Narrow',Arial,Helvetica,sans-serif`;
const MONO = `ui-monospace,'SFMono-Regular',Menlo,Consolas,'Liberation Mono',monospace`;

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ── primitives ───────────────────────────────────────────────────────── */
const t = (x, y, s, o = {}) => {
  const a = [
    `x="${x}"`, `y="${y}"`,
    `font-family="${o.mono ? MONO : COND}"`,
    `font-size="${o.size || 11}"`,
    o.weight ? `font-weight="${o.weight}"` : '',
    o.ls !== undefined ? `letter-spacing="${o.ls}"` : '',
    o.fill ? `fill="${o.fill}"` : '',
    o.anchor ? `text-anchor="${o.anchor}"` : '',
    o.op ? `opacity="${o.op}"` : '',
    o.transform ? `transform="${o.transform}"` : '',
  ].filter(Boolean).join(' ');
  return `<text ${a}>${esc(s)}</text>`;
};
const line = (x1, y1, x2, y2, o = {}) =>
  `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${o.stroke}" stroke-width="${o.w || 1}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''} fill="none"/>`;
const rect = (x, y, w, h, o = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.fill || 'none'}"${o.stroke ? ` stroke="${o.stroke}"` : ''}${o.w ? ` stroke-width="${o.w}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op ? ` opacity="${o.op}"` : ''}/>`;

const DASHDOT = '14 4 2 4';

/* Drawing frame with zone letters and numbers on all four edges — the single
   detail that reads as "engineering drawing" before anything else does. */
function frame(P, W, H) {
  const m = 13, i = 26;
  const cols = ['1', '2', '3', '4', '5', '6'];
  const rows = ['A', 'B', 'C', 'D'];
  let s = rect(m, m, W - 2 * m, H - 2 * m, { stroke: P.rule, w: 1 })
        + rect(i, i, W - 2 * i, H - 2 * i, { stroke: P.ink, w: 1.6 });
  const cw = (W - 2 * i) / cols.length;
  cols.forEach((c, k) => {
    const x = i + cw * k;
    if (k) s += line(x, m, x, i, { stroke: P.rule }) + line(x, H - i, x, H - m, { stroke: P.rule });
    s += t(x + cw / 2, i - 9, c, { size: 9, ls: 1, fill: P.inkFaint, anchor: 'middle', mono: true });
    s += t(x + cw / 2, H - i + 15, c, { size: 9, ls: 1, fill: P.inkFaint, anchor: 'middle', mono: true });
  });
  const rh = (H - 2 * i) / rows.length;
  rows.forEach((r, k) => {
    const y = i + rh * k;
    if (k) s += line(m, y, i, y, { stroke: P.rule }) + line(W - i, y, W - m, y, { stroke: P.rule });
    s += t(i - 13, y + rh / 2 + 3, r, { size: 9, ls: 1, fill: P.inkFaint, anchor: 'middle', mono: true });
    s += t(W - i + 13, y + rh / 2 + 3, r, { size: 9, ls: 1, fill: P.inkFaint, anchor: 'middle', mono: true });
  });
  return s;
}

/* Balloon callout: numbered circle, leader line, dot terminator on the part. */
function balloon(P, bx, by, tx, ty, n, r = 13) {
  return line(bx, by, tx, ty, { stroke: P.ink, w: 1 })
    + `<circle cx="${tx}" cy="${ty}" r="2.2" fill="${P.ink}"/>`
    + `<circle cx="${bx}" cy="${by}" r="${r}" fill="${P.stock}" stroke="${P.ink}" stroke-width="1.3"/>`
    + t(bx, by + 4.5, n, { size: 12, weight: 600, fill: P.ink, anchor: 'middle', mono: true });
}

/* Revision triangle — real drawings flag amended items this way. */
const revTri = (P, x, y, letter) =>
  `<path d="M${x} ${y - 9}L${x + 9} ${y + 6}L${x - 9} ${y + 6}Z" fill="none" stroke="${P.oxide}" stroke-width="1.3"/>`
  + t(x, y + 4, letter, { size: 9, weight: 600, fill: P.oxide, anchor: 'middle', mono: true });

/* Isometric projection. */
const K = Math.cos(Math.PI / 6);
const iso = (u, v, cx, cy, lift = 0) => [cx + (u - v) * K, cy + (u + v) * 0.5 - lift];

/* One exploded plate: an isometric rhombus with an edge extrusion. */
function isoPlate(P, cx, cy, lift, U, V, o = {}) {
  const p = [iso(0, 0, cx, cy, lift), iso(U, 0, cx, cy, lift), iso(U, V, cx, cy, lift), iso(0, V, cx, cy, lift)];
  const pts = p.map(q => q.map(n => n.toFixed(1)).join(',')).join(' ');
  const d = o.depth || 7;
  const side = `${p[3][0]},${p[3][1]} ${p[2][0]},${p[2][1]} ${p[2][0]},${p[2][1] + d} ${p[3][0]},${p[3][1] + d}`;
  const front = `${p[1][0]},${p[1][1]} ${p[2][0]},${p[2][1]} ${p[2][0]},${p[2][1] + d} ${p[1][0]},${p[1][1] + d}`;
  return `<polygon points="${side}" fill="${P.stockAlt}" stroke="${o.stroke || P.ink}" stroke-width="1"/>`
       + `<polygon points="${front}" fill="${P.stockAlt}" stroke="${o.stroke || P.ink}" stroke-width="1"/>`
       + `<polygon points="${pts}" fill="${o.fill || P.stock}" stroke="${o.stroke || P.ink}" stroke-width="${o.w || 1.4}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`;
}
const isoCentre = (cx, cy, lift, U, V) => iso(U / 2, V / 2, cx, cy, lift);

/* Title block — the boxed grid of drawing metadata, bottom right. */
function titleBlock(P, x, y, w, rowsSpec) {
  let s = rect(x, y, w, rowsSpec.length * 26, { stroke: P.ink, w: 1.6, fill: P.stock });
  rowsSpec.forEach((row, i) => {
    const ry = y + i * 26;
    if (i) s += line(x, ry, x + w, ry, { stroke: P.rule });
    let cx = x;
    row.forEach((cell, j) => {
      const cw = w * cell.f;
      if (j) s += line(cx, ry, cx, ry + 26, { stroke: P.rule });
      s += t(cx + 8, ry + 11, cell.k, { size: 7.5, weight: 600, ls: 1.3, fill: P.inkFaint });
      s += t(cx + 8, ry + 21, cell.v, { size: 11, weight: 600, ls: 0.5, fill: P.ink, mono: cell.mono });
      cx += cw;
    });
  });
  return s;
}

const svg = (W, H, P, body, label) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
<defs>
<pattern id="g" width="26" height="26" patternUnits="userSpaceOnUse"><path d="M26 0H0v26" fill="none" stroke="${P.grid}" stroke-opacity="${P.gridOp}"/></pattern>
<pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v7" stroke="${P.process}" stroke-opacity=".55"/></pattern>
</defs>
<rect width="${W}" height="${H}" fill="${P.stock}"/><rect width="${W}" height="${H}" fill="url(#g)"/>
${body}
</svg>
`;

/* ══ PLATE 00 · TITLE SHEET ═════════════════════════════════════════════ */
function plate00(P) {
  const W = 880, H = 430;
  let s = '';

  // ghost of the general arrangement, drawn faintly behind the type
  let ghost = '';
  for (let i = 0; i < 6; i++) ghost += isoPlate(P, 648, 132, i * 34, 92, 62, { fill: 'none', stroke: P.ghost, w: 1 });
  s += `<g opacity="${P.ghostOp}">${ghost}</g>`;

  s += frame(P, W, H);
  s += t(46, 62, 'WORKS MAINTAINED BY P. MISHRA', { size: 13, weight: 500, ls: 3.6, fill: P.process });
  s += t(46, 80, '2024 — 2026', { size: 10, ls: 2, fill: P.inkFaint, mono: true });

  s += t(42, 176, 'SERVICE', { size: 96, weight: 600, ls: -1, fill: P.ink });
  s += t(42, 254, 'MANUAL', { size: 96, weight: 600, ls: -1, fill: P.ink });
  s += line(46, 274, 470, 274, { stroke: P.ink, w: 2 });
  s += t(46, 296, 'GENERAL ARRANGEMENT · TOLERANCES · BULLETINS · KNOWN DEFECTS', { size: 13, ls: 2.2, fill: P.inkSoft });

  // controlled-copy stamp
  s += `<g transform="rotate(-7 640 92)" opacity=".9">
${rect(516, 62, 250, 58, { stroke: P.oxide, w: 2.4 })}
${rect(511, 57, 260, 68, { stroke: P.oxide, w: 1 })}
${t(641, 90, 'CONTROLLED COPY', { size: 23, weight: 600, ls: 2.6, fill: P.oxide, anchor: 'middle' })}
${t(641, 109, 'NOT FOR PUBLIC DISTRIBUTION', { size: 8.5, ls: 1.5, fill: P.oxide, anchor: 'middle', mono: true })}</g>`;

  s += revTri(P, 484, 346, 'F');

  s += titleBlock(P, 500, 306, 334, [
    [{ k: 'DRAWN', v: 'P. MISHRA', f: 0.5 }, { k: 'CHECKED', v: '——', f: 0.5 }],
    [{ k: 'DRAWING NO', v: 'PM-SM-0001', f: 0.5, mono: true }, { k: 'REV', v: 'F', f: 0.25, mono: true }, { k: 'SHEET', v: '01/09', f: 0.25, mono: true }],
  ]);
  s += t(46, 372, 'MAINTAINER OF RECORD', { size: 10, weight: 600, ls: 2.4, fill: P.inkFaint });
  s += t(46, 392, 'SCALE 1:1 · ALL DIMENSIONS IN COMMITS · DO NOT SCALE FROM DRAWING', { size: 9.5, ls: 1, fill: P.inkFaint, mono: true });

  return svg(W, H, P, s, 'Service Manual title sheet. Works maintained by P. Mishra, 2024 to 2026. General arrangement, tolerances, bulletins, known defects. Stamped controlled copy, not for public distribution. Drawing number PM-SM-0001, revision F.');
}

/* ══ PLATE I · GENERAL ARRANGEMENT (EXPLODED) ═══════════════════════════ */
const MAIN = [
  ['01', 'Operations backend', 'Java · Spring'],
  ['02', 'Operations console', 'React · TypeScript'],
  ['03', 'Field application', 'React Native'],
  ['04', 'Scheduled workers', 'Reconciliation'],
  ['05', 'Ledger bridge', 'Accounting sync'],
  ['06', 'Telephony interface', 'SIP · dialer'],
];
const SAT = [
  ['07', 'Agent tooling'],
  ['08', 'Retrieval systems'],
  ['09', 'Search infrastructure'],
  ['10', 'Fundamentals'],
  ['11', 'Instrumentation'],
];

function plate01(P) {
  const W = 880, H = 742;
  let s = frame(P, W, H);

  s += t(46, 60, 'PLATE I', { size: 11, weight: 600, ls: 2.6, fill: P.process });
  s += t(112, 60, 'GENERAL ARRANGEMENT — EXPLODED', { size: 11, weight: 600, ls: 2.6, fill: P.ink });
  s += t(834, 60, 'SHEET 02/09', { size: 9.5, ls: 1, fill: P.inkFaint, anchor: 'end', mono: true });
  s += line(46, 70, 834, 70, { stroke: P.rule });

  const cx = 250, cy = 432, U = 132, V = 88, GAP = 62;
  const LEFT_EDGE = cx - V * K, RIGHT_EDGE = cx + U * K;

  // assembly axis, running the full height of the exploded stack
  const top = iso(U / 2, V / 2, cx, cy, (MAIN.length - 1) * GAP + 52);
  const bot = iso(U / 2, V / 2, cx, cy, -44);
  s += line(top[0], top[1], bot[0], bot[1], { stroke: P.process, w: 1, dash: DASHDOT });

  MAIN.forEach((p, i) => {
    const lift = (MAIN.length - 1 - i) * GAP;
    s += isoPlate(P, cx, cy, lift, U, V);
    const left = i % 2 === 0;
    // leader lands on the plate's outer corner, balloon sits clear of the stack
    const ty = cy + (left ? V : U) * 0.5 - lift;
    const tx = left ? LEFT_EDGE : RIGHT_EDGE;
    s += balloon(P, left ? 118 : 418, ty, tx, ty, p[0]);
  });

  // bracket marking the main assembly
  s += line(96, 128, 84, 128, { stroke: P.ink })
     + line(84, 128, 84, 560, { stroke: P.ink })
     + line(84, 560, 96, 560, { stroke: P.ink });
  s += t(74, 344, 'MAIN ASSEMBLY', { size: 10, weight: 600, ls: 2.2, fill: P.process, anchor: 'middle', transform: 'rotate(-90 74 344)' });

  // legend — names live here, so no label ever crosses the drawing
  const LX = 486;
  s += t(LX, 108, 'MAIN ASSEMBLY — OPERATIONS PLATFORM', { size: 10, weight: 600, ls: 2.2, fill: P.process });
  s += line(LX, 116, 834, 116, { stroke: P.ink, w: 1.4 });
  MAIN.forEach((p, i) => {
    const y = 142 + i * 34;
    s += t(LX, y, p[0], { size: 11, weight: 600, fill: P.process, mono: true });
    s += t(LX + 32, y, p[1], { size: 12.5, weight: 500, fill: P.ink });
    s += t(834, y, p[2], { size: 10, fill: P.inkFaint, anchor: 'end', mono: true });
    s += line(LX, y + 11, 834, y + 11, { stroke: P.hair });
  });

  s += t(LX, 384, 'SATELLITE ASSEMBLIES', { size: 10, weight: 600, ls: 2.2, fill: P.inkFaint });
  s += line(LX, 392, 834, 392, { stroke: P.ink, w: 1.4 });
  SAT.forEach((p, i) => {
    const y = 418 + i * 30;
    s += t(LX, y, p[0], { size: 11, weight: 600, fill: P.inkFaint, mono: true });
    s += t(LX + 32, y, p[1], { size: 12, weight: 500, fill: P.ink });
    s += line(LX, y + 9, 834, y + 9, { stroke: P.hair });
  });

  // satellites drawn as a detached row along the foot of the plate
  SAT.forEach((p, i) => {
    const sx = 128 + i * 146;
    s += isoPlate(P, sx, 622, 0, 54, 36, { depth: 5 });
    const c = isoCentre(sx, 622, 0, 54, 36);
    s += balloon(P, c[0], 596, c[0], 616, p[0], 11);
  });
  s += line(46, 578, 834, 578, { stroke: P.rule, dash: DASHDOT });

  s += rect(486, 588, 348, 58, { stroke: P.rule, dash: '4 3' });
  s += t(498, 608, 'NOTE', { size: 9, weight: 600, ls: 2, fill: P.oxide });
  s += t(498, 624, 'Exploded for clarity. Assemblies are not', { size: 11, fill: P.inkSoft });
  s += t(498, 638, 'separable in service — see Plate VI.', { size: 11, fill: P.inkSoft });

  s += t(46, 700, 'PROJECTION ISOMETRIC · 11 PARTS · 6 RESTRICTED', { size: 9.5, ls: 1, fill: P.inkFaint, mono: true });
  return svg(W, H, P, s, 'Plate I, general arrangement, exploded isometric view. Main assembly, an operations platform in six parts: backend, console, field application, scheduled workers, ledger bridge, telephony interface. Five satellite assemblies: agent tooling, retrieval systems, search infrastructure, fundamentals, instrumentation.');
}

/* ══ PLATE IV · TOLERANCES ═════════════════════════════════════════════ */
const TOL = [
  ['Direct pushes to a shared main', 0, 0, 6, 'held'],
  ['Migrations merged without a number', 0, 0, 6, 'held'],
  ['Data layers importing presentation', 0, 3, 6, 'known — scheduled'],
  ['Duplicate subsystems awaiting merge', 1, 2, 6, 'known — scheduled'],
  ['Vendor SDKs reaching past their module', 1, 5, 6, 'known — scheduled'],
];

function plate04(P) {
  const W = 880, H = 392;
  let s = frame(P, W, H);
  s += t(46, 60, 'PLATE IV', { size: 11, weight: 600, ls: 2.6, fill: P.process });
  s += t(122, 60, 'TOLERANCES — MEASURED AGAINST LIMIT', { size: 11, weight: 600, ls: 2.6, fill: P.ink });
  s += t(834, 60, 'SHEET 04/09', { size: 9.5, ls: 1, fill: P.inkFaint, anchor: 'end', mono: true });
  s += line(46, 70, 834, 70, { stroke: P.rule });

  const X = 372, TW = 380;
  s += t(46, 96, 'SPECIFICATION', { size: 8.5, weight: 600, ls: 1.8, fill: P.inkFaint });
  s += t(X, 96, 'LIMIT', { size: 8.5, weight: 600, ls: 1.8, fill: P.inkFaint });
  s += t(X + TW, 96, 'MEASURED', { size: 8.5, weight: 600, ls: 1.8, fill: P.inkFaint, anchor: 'end' });

  TOL.forEach((r, i) => {
    const [name, limit, meas, max, note] = r;
    const y = 124 + i * 44;
    const over = meas > limit;
    const u = TW / max;
    s += t(46, y + 4, name, { size: 12.5, weight: 500, fill: P.ink });
    s += t(46, y + 18, note, { size: 10, fill: P.inkFaint, mono: true });

    // track
    s += line(X, y, X + TW, y, { stroke: P.hair, w: 6 });
    // measured bar
    s += line(X, y, X + Math.max(meas * u, 2), y, { stroke: over ? P.oxide : P.process, w: 6 });
    // limit tick
    const lx = X + limit * u;
    s += line(lx, y - 11, lx, y + 11, { stroke: P.ink, w: 1.6 });
    s += t(lx, y - 16, String(limit), { size: 9.5, fill: P.ink, anchor: 'middle', mono: true });
    // measured marker
    const mx = X + meas * u;
    s += t(mx + (over ? 10 : 10), y + 4, String(meas), { size: 11, weight: 600, fill: over ? P.oxide : P.inkFaint, mono: true });
    if (over) s += `<path d="M${mx + 30} ${y - 8}L${mx + 38} ${y + 5}L${mx + 22} ${y + 5}Z" fill="none" stroke="${P.oxide}" stroke-width="1.2"/>`;
    if (i < TOL.length - 1) s += line(46, y + 28, 834, y + 28, { stroke: P.hair });
  });

  s += t(46, 358, 'OUT OF TOLERANCE IN 3 OF 5 SPECIFICATIONS. LISTED BY THE MAINTAINER, NOT BY AN AUDITOR.', { size: 9.5, ls: .8, fill: P.oxide, mono: true });
  return svg(W, H, P, s, 'Plate IV, tolerances measured against limit. Direct pushes to main and unnumbered migrations are within limit at zero. Data layers importing presentation: limit 0, measured 3. Duplicate subsystems: limit 1, measured 2. Vendor SDK reach: limit 1 module, measured 5. Out of tolerance in three of five specifications.');
}

/* ══ PLATE VI · SEQUENCE ═══════════════════════════════════════════════ */
const SEQ = [
  ['1', 'Branch from main'],
  ['2', 'Gates, local'],
  ['3', 'Migration number'],
  ['4', 'Push'],
  ['5', 'CI green'],
  ['6', 'Merge to main'],
  ['7', 'Promote'],
];

function plate06(P) {
  const W = 880, H = 420;
  let s = frame(P, W, H);
  s += t(46, 60, 'PLATE VI', { size: 11, weight: 600, ls: 2.6, fill: P.process });
  s += t(122, 60, 'SEQUENCE — TIGHTENING ORDER', { size: 11, weight: 600, ls: 2.6, fill: P.ink });
  s += t(834, 60, 'SHEET 06/09', { size: 9.5, ls: 1, fill: P.inkFaint, anchor: 'end', mono: true });
  s += line(46, 70, 834, 70, { stroke: P.rule });

  const cx = 262, cy = 228, R = 108;
  const pos = SEQ.map((_, i) => {
    const a = (-Math.PI / 2) + (i * 2 * Math.PI / SEQ.length);
    return [cx + R * Math.cos(a), cy + R * Math.sin(a)];
  });

  s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${P.rule}" stroke-width="1" stroke-dasharray="${DASHDOT}"/>`;
  s += line(cx - R - 22, cy, cx + R + 22, cy, { stroke: P.rule, dash: DASHDOT });
  s += line(cx, cy - R - 22, cx, cy + R + 22, { stroke: P.rule, dash: DASHDOT });

  // crossing order — the star pattern that makes a torque diagram legible
  const order = [0, 3, 1, 5, 2, 6, 4];
  for (let i = 0; i < order.length - 1; i++) {
    const a = pos[order[i]], b = pos[order[i + 1]];
    s += line(a[0], a[1], b[0], b[1], { stroke: P.process, w: 1.2 });
  }
  pos.forEach((p, i) => {
    s += `<circle cx="${p[0]}" cy="${p[1]}" r="15" fill="${P.stock}" stroke="${P.ink}" stroke-width="1.4"/>`;
    s += t(p[0], p[1] + 4.5, SEQ[i][0], { size: 12, weight: 600, fill: P.ink, anchor: 'middle', mono: true });
  });

  SEQ.forEach((q, i) => {
    const y = 118 + i * 34;
    s += t(470, y, q[0], { size: 11, weight: 600, fill: P.process, mono: true });
    s += t(494, y, q[1], { size: 13, weight: 500, fill: P.ink });
    if (i < SEQ.length - 1) s += line(470, y + 12, 834, y + 12, { stroke: P.hair });
  });

  s += t(46, 384, 'OUT OF ORDER, THE PART WARPS. MAIN IS TIGHTENED BEFORE PRODUCTION, NEVER AFTER.', { size: 9.5, ls: .8, fill: P.oxide, mono: true });
  return svg(W, H, P, s, 'Plate VI, sequence, tightening order. Seven steps in a crossing pattern: branch from main, gates local, migration number, push, CI green, merge to main, promote. Out of order the part warps: main is tightened before production, never after.');
}

/* ══ PLATE VII · SEAM ══════════════════════════════════════════════════ */
const PINNED = [
  'wire field names', 'route paths', 'permission codes',
  'enum values', 'stored user state', 'published identifiers',
];

function plate07(P) {
  const W = 880, H = 430;
  let s = frame(P, W, H);
  s += t(46, 60, 'PLATE VII', { size: 11, weight: 600, ls: 2.6, fill: P.process });
  s += t(126, 60, 'SECTION THROUGH A BOUNDARY', { size: 11, weight: 600, ls: 2.6, fill: P.ink });
  s += t(834, 60, 'SHEET 07/09', { size: 9.5, ls: 1, fill: P.inkFaint, anchor: 'end', mono: true });
  s += line(46, 70, 834, 70, { stroke: P.rule });

  // two hatched bodies meeting at a joint line
  s += rect(46, 96, 366, 150, { fill: 'url(#hatch)', stroke: P.ink, w: 1.4, op: .9 });
  s += rect(468, 96, 366, 150, { fill: 'url(#hatch)', stroke: P.ink, w: 1.4, op: .9 });
  s += rect(52, 102, 354, 138, { fill: P.stock, stroke: 'none' });
  s += rect(474, 102, 354, 138, { fill: P.stock, stroke: 'none' });

  s += t(64, 124, 'INSIDE THE SYSTEM', { size: 9.5, weight: 600, ls: 2, fill: P.inkFaint });
  ['names you chose', 'names you can change', 'a rename is a commit'].forEach((v, i) =>
    s += t(64, 152 + i * 24, v, { size: 12.5, fill: P.ink, mono: true }));

  s += t(816, 124, 'OUTSIDE THE SYSTEM', { size: 9.5, weight: 600, ls: 2, fill: P.inkFaint, anchor: 'end' });
  ['names others depend on', 'names you inherited', 'a rename is an outage'].forEach((v, i) =>
    s += t(816, 152 + i * 24, v, { size: 12.5, fill: P.ink, anchor: 'end', mono: true }));

  // the joint
  s += line(440, 84, 440, 258, { stroke: P.ink, w: 2.5 });
  s += rect(414, 158, 52, 24, { fill: P.stock });
  s += t(440, 174, 'SEAM', { size: 10, weight: 600, ls: 2, fill: P.ink, anchor: 'middle' });
  s += line(412, 171, 428, 171, { stroke: P.ink });
  s += line(452, 171, 468, 171, { stroke: P.ink });

  s += t(46, 288, 'PINNED ACROSS — EACH ONE IS A PROMISE TO SOMETHING YOU DO NOT CONTROL', { size: 10, weight: 600, ls: 1.6, fill: P.oxide });
  let px = 46, py = 306;
  PINNED.forEach(v => {
    const w = v.length * 6.9 + 16;
    if (px + w > 834) { px = 46; py += 30; }
    s += rect(px, py, w, 23, { stroke: P.oxide, w: 1 });
    s += t(px + 8, py + 16, v, { size: 11, fill: P.oxide, mono: true });
    px += w + 9;
  });

  s += t(46, 400, 'Stored user state is the one people forget. Rename the key and every saved view resets, silently.', { size: 11, fill: P.inkSoft });
  return svg(W, H, P, s, 'Plate VII, section through a boundary. Inside the system are names you chose and can change. Outside are names others depend on. Pinned across the seam: wire field names, route paths, permission codes, enum values, stored user state, published identifiers.');
}

/* ══ PLATE VIII · RESTRICTED ═══════════════════════════════════════════ */
const RESTRICTED = [
  ['Client and employer names', 168],
  ['Systems under maintenance', 214],
  ['Endpoints, schemas, permission codes', 236],
  ['Business figures of any kind', 142],
  ['Anything under an agreement', 118],
];

function plate08(P) {
  const W = 880, H = 348;
  let s = frame(P, W, H);
  s += t(46, 60, 'PLATE VIII', { size: 11, weight: 600, ls: 2.6, fill: P.process });
  s += t(134, 60, 'RESTRICTED DATA', { size: 11, weight: 600, ls: 2.6, fill: P.ink });
  s += t(834, 60, 'SHEET 08/09', { size: 9.5, ls: 1, fill: P.inkFaint, anchor: 'end', mono: true });
  s += line(46, 70, 834, 70, { stroke: P.rule });

  RESTRICTED.forEach((r, i) => {
    const y = 104 + i * 36;
    s += t(46, y, r[0], { size: 12.5, weight: 500, fill: P.ink });
    s += rect(470, y - 12, r[1], 17, { fill: P.ink });
    s += t(470 + r[1] + 12, y, 'WITHHELD', { size: 9, weight: 600, ls: 1.6, fill: P.inkFaint });
    if (i < RESTRICTED.length - 1) s += line(46, y + 12, 834, y + 12, { stroke: P.hair });
  });

  s += `<g transform="rotate(-9 640 176)" opacity=".16">
${t(640, 190, 'RESTRICTED', { size: 78, weight: 600, ls: 6, fill: P.oxide, anchor: 'middle' })}</g>`;

  s += t(46, 314, 'CATEGORIES ARE PUBLISHED. CONTENTS ARE NOT. WORK DONE UNDER AGREEMENT STAYS UNDER IT.', { size: 9.5, ls: .8, fill: P.inkFaint, mono: true });
  return svg(W, H, P, s, 'Plate VIII, restricted data. Five categories are listed with their contents redacted: client and employer names, systems under maintenance, endpoints and schemas and permission codes, business figures, anything under an agreement. Categories are published, contents are not.');
}

/* ── emit ─────────────────────────────────────────────────────────────── */
const PLATES = {
  'plate-00-title': plate00,
  'plate-01-arrangement': plate01,
  'plate-04-tolerances': plate04,
  'plate-06-sequence': plate06,
  'plate-07-seam': plate07,
  'plate-08-restricted': plate08,
};

let n = 0;
for (const [name, fn] of Object.entries(PLATES)) {
  for (const P of [LIGHT, DARK]) {
    fs.writeFileSync(path.join(OUT, `${name}-${P.id}.svg`), fn(P));
    n++;
  }
}
console.log(`wrote ${n} plates to ${OUT}`);
