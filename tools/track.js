/* Track — the contribution year, drawn as a route profile instead of a heatmap.
   Pulls the real contribution calendar from the GitHub GraphQL API and renders
   assets/track-{light,dark}.svg. Runs daily from a scheduled Action.

   node tools/track.js            uses $GH_TOKEN (or $GITHUB_TOKEN)
   node tools/track.js --demo     synthetic data, for local design work

   Note: the default Actions token cannot see private contributions. Supply a
   personal token with read:user as the PROFILE_TOKEN secret to include them,
   and turn on "Include private contributions" in profile settings.
   -------------------------------------------------------------------- */
const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, '..', 'assets');
fs.mkdirSync(OUT, { recursive: true });

const USER = process.env.GH_USER || 'PratyushMishra-2nd';
const TOKEN = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
const DEMO = process.argv.includes('--demo');

const LIGHT = { id:'light', bg:'#FCFBF8', ink:'#14171A', soft:'#5F6970', faint:'#8E979D', hair:'#DAD7CE',
  rail:'#2B4894', low:'#C9D2E6', high:'#2B4894', peak:'#D8501F', teal:'#12707F', amber:'#B98200' };
const DARK  = { id:'dark',  bg:'#0C0F13', ink:'#EDEBE4', soft:'#95A0A8', faint:'#5F6A73', hair:'#222932',
  rail:'#6E8EE8', low:'#26314A', high:'#6E8EE8', peak:'#FF6B3D', teal:'#3FB6C6', amber:'#E5AC2E' };

const SANS = `'Inter','Helvetica Neue',Helvetica,Arial,sans-serif`;
const MONO = `ui-monospace,'SFMono-Regular',Menlo,Consolas,'Liberation Mono',monospace`;
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const T = (x,y,s,o={}) => `<text x="${x}" y="${y}" font-family="${o.mono?MONO:SANS}" font-size="${o.size||10}"`
  + (o.weight?` font-weight="${o.weight}"`:``) + (o.ls!==undefined?` letter-spacing="${o.ls}"`:``)
  + ` fill="${o.fill}"` + (o.anchor?` text-anchor="${o.anchor}"`:``) + `>${esc(s)}</text>`;

const QUERY = `query($login:String!){ user(login:$login){
  repositories(privacy:PUBLIC, ownerAffiliations:OWNER, isFork:false){ totalCount }
  contributionsCollection{
    totalCommitContributions totalPullRequestContributions
    totalIssueContributions totalPullRequestReviewContributions
    restrictedContributionsCount
    contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } } } } }`;

async function fetchAll() {
  if (DEMO || !TOKEN) {
    if (!DEMO) console.error('no token — falling back to demo data');
    const days = [], start = new Date(Date.now() - 364*864e5);
    for (let i = 0; i < 365; i++) {
      const d = new Date(start.getTime() + i*864e5);
      const dow = d.getDay(), burst = Math.sin(i/26) > 0.55 ? 9 : 0;
      const n = Math.max(0, Math.round((dow===0?1:4) * Math.random() + burst*Math.random() - 1));
      days.push({ date: d.toISOString().slice(0,10), count: n });
    }
    return { days, duty: { commits: 742, prs: 61, issues: 24, reviews: 18, private: 388, repos: 16 } };
  }
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: QUERY, variables: { login: USER } }),
  });
  const json = await res.json();
  if (json.errors) throw new Error(JSON.stringify(json.errors));
  const u = json.data.user, cc = u.contributionsCollection, cal = cc.contributionCalendar;
  return {
    days: cal.weeks.flatMap(w => w.contributionDays.map(d => ({ date: d.date, count: d.contributionCount }))),
    duty: {
      commits: cc.totalCommitContributions,
      prs: cc.totalPullRequestContributions,
      issues: cc.totalIssueContributions,
      reviews: cc.totalPullRequestReviewContributions,
      private: cc.restrictedContributionsCount,
      repos: u.repositories.totalCount,
    },
  };
}

/* ══ SERVICE SUMMARY ═══════════════════════════════════════════════════ */
/* GitHub's own activity panel cannot be styled, so this is drawn instead —
   the same numbers, in the same ink as the map. */
function renderDuty(P, d) {
  const W = 880, H = 210, X0 = 44, X1 = 836;
  const rows = [
    ['COMMITS',  d.commits, P.high],
    ['PULL REQUESTS', d.prs, P.teal],
    ['REVIEWS',  d.reviews, P.peak],
    ['ISSUES',   d.issues, P.low],
  ];
  const total = Math.max(1, rows.reduce((a, r) => a + r[1], 0));

  let s = `<rect width="${W}" height="${H}" fill="${P.bg}"/>`;
  s += T(X0,40,'SERVICE SUMMARY · LAST 12 MONTHS',{size:9.5,weight:700,ls:2.4,fill:P.faint,mono:true});
  s += T(X1,40,`${d.repos} public repositories`,{size:9.5,ls:.6,fill:P.faint,anchor:'end',mono:true});

  // one bar, split by kind of work — proportion is the point, not the count
  let x = X0;
  rows.forEach(r => {
    const w = (r[1] / total) * (X1 - X0);
    s += `<rect x="${x.toFixed(1)}" y="66" width="${Math.max(w-2,1).toFixed(1)}" height="26" fill="${r[2]}" rx="2"/>`;
    x += w;
  });

  rows.forEach((r, i) => {
    const cx = X0 + i * ((X1 - X0) / 4);
    s += `<rect x="${cx}" y="118" width="18" height="4" fill="${r[2]}" rx="2"/>`;
    s += T(cx, 148, String(r[1]).padStart(2,'0'), {size:26, weight:800, ls:-0.5, fill:P.ink, mono:true});
    s += T(cx, 166, r[0], {size:9, weight:700, ls:1.6, fill:P.faint});
  });

  const note = d.private
    ? `${d.private} of these are on private work. Counted, never described.`
    : 'Private contributions are not counted here — the toggle is off.';
  s += T(X0, 194, note, {size:10.5, fill:P.soft});
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Service summary: ${d.commits} commits, ${d.prs} pull requests, ${d.reviews} reviews, ${d.issues} issues.">${s}</svg>
`;
}

function render(P, days) {
  const W = 880, H = 232, X0 = 44, X1 = 836, BASE = 168;
  const max = Math.max(4, ...days.map(d => d.count));
  const step = (X1 - X0) / days.length;
  const total = days.reduce((a, d) => a + d.count, 0);
  const best = days.reduce((a, d) => d.count > a.count ? d : a, days[0]);

  let streak = 0;
  for (let i = days.length - 1; i >= 0 && days[i].count > 0; i--) streak++;
  const active = days.filter(d => d.count > 0).length;

  let s = `<rect width="${W}" height="${H}" fill="${P.bg}"/>`;
  s += T(44,40,'TRACK · LAST 52 WEEKS',{size:9.5,weight:700,ls:2.4,fill:P.faint,mono:true});
  s += T(836,40,`${total.toLocaleString()} contributions · ${active} active days · ${streak}-day streak`,
        {size:9.5,ls:.6,fill:P.faint,anchor:'end',mono:true});

  // ballast: one tick per day, height by volume
  days.forEach((d, i) => {
    const x = X0 + i * step;
    if (!d.count) { s += `<rect x="${x.toFixed(1)}" y="${BASE-1.5}" width="${Math.max(step-0.6,1).toFixed(2)}" height="1.5" fill="${P.hair}"/>`; return; }
    const h = 6 + (d.count / max) * 96;
    const col = d.count === max ? P.peak : (d.count > max*0.45 ? P.high : P.low);
    s += `<rect x="${x.toFixed(1)}" y="${(BASE-h).toFixed(1)}" width="${Math.max(step-0.6,1).toFixed(2)}" height="${h.toFixed(1)}" fill="${col}" rx="0.8"/>`;
  });

  // the rail itself, with sleepers
  s += `<path d="M${X0} ${BASE}H${X1}" stroke="${P.rail}" stroke-width="3" stroke-linecap="round"/>`;
  for (let x = X0; x <= X1; x += 16) s += `<rect x="${x}" y="${BASE+3}" width="7" height="2.4" fill="${P.hair}"/>`;

  // month markers as request stops
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  let last = null;
  days.forEach((d, i) => {
    const m = d.date.slice(0,7);
    if (m === last) return; last = m;
    const x = X0 + i * step;
    if (x > X1 - 20 || x < X0 + 12) return;
    s += `<circle cx="${x.toFixed(1)}" cy="${BASE}" r="3.4" fill="${P.bg}" stroke="${P.rail}" stroke-width="1.8"/>`;
    s += T(x, BASE+24, MONTHS[+d.date.slice(5,7)-1], {size:9.5, fill:P.faint, anchor:'middle', mono:true});
  });

  s += T(44,214,'Peak day ' + best.date + ' · ' + best.count + ' contributions. Quiet stretches are shipping, teaching, or nothing at all.',
        {size:10.5,fill:P.soft});
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Contribution track for the last 52 weeks: ${total} contributions, ${active} active days.">${s}</svg>\n`;
}

(async () => {
  const { days, duty } = await fetchAll();
  for (const P of [LIGHT, DARK]) {
    fs.writeFileSync(path.join(OUT, `track-${P.id}.svg`), render(P, days));
    fs.writeFileSync(path.join(OUT, `duty-${P.id}.svg`), renderDuty(P, duty));
  }
  console.log(`track: ${days.length} days, duty: ${duty.commits} commits${DEMO ? ' (demo)' : ''}`);
})().catch(e => { console.error(e); process.exit(1); });
