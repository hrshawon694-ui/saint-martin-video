// npm run data  ->  src/data/countries.json
// Natural Earth 10m admin-0 (পাবলিক ডোমেইন) থেকে বাংলাদেশ ও মিয়ানমারের সীমানা নামায়।
import fs from 'node:fs';

const URL_NE =
  'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson';
const WANT = { BGD: 'বাংলাদেশ', MMR: 'মিয়ানমার' };
const TOL = 0.0003; // ~33 m

function dp(pts, tol) {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]];
  while (st.length) {
    const [a, b] = st.pop(); let max = 0, idx = -1;
    const [ax, ay] = pts[a], [bx, by] = pts[b]; const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1e-12;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs(dy * (pts[i][0] - ax) - dx * (pts[i][1] - ay)) / L;
      if (d > max) { max = d; idx = i; }
    }
    if (max > tol) { keep[idx] = 1; st.push([a, idx], [idx, b]); }
  }
  return pts.filter((_, i) => keep[i]);
}

const res = await fetch(URL_NE);
if (!res.ok) throw new Error('ডাউনলোড ব্যর্থ: ' + res.status);
const gj = await res.json();
const out = {};
for (const f of gj.features) {
  const code = f.properties.ADM0_A3 || f.properties.ISO_A3;
  if (!WANT[code]) continue;
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  out[code] = {
    name: WANT[code],
    polys: polys.map((p) => dp(p[0], TOL).map(([x, y]) => [+x.toFixed(4), +y.toFixed(4)])).filter((r) => r.length > 3),
  };
}
fs.writeFileSync(new URL('../src/data/countries.json', import.meta.url), JSON.stringify(out));
console.log('ok', Object.keys(out), Object.values(out).map((c) => c.polys.reduce((n, r) => n + r.length, 0)));
