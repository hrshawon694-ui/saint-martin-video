// npm run check  — টাইমিং ও নিয়ম যাচাই (Remotion ছাড়াই চলে)
import { CAMERA, OVERLAYS, usedCues, DURATION, FPS, AUDIO_SEC, PLACES, RIG } from '../src/config';
import { haversineKm } from '../src/math';

let bad = 0;
const warn = (m: string) => { bad++; console.log('⚠ ', m); };
const tt = (x: number) => x.toFixed(2) + 's';

// ১) ক্যামেরা কীফ্রেম ক্রমবর্ধমান, fly ≥ ১.২s
for (let i = 1; i < CAMERA.length; i++) {
  const a = CAMERA[i - 1], b = CAMERA[i];
  if (b.t <= a.t) warn(`ক্যামেরা কীফ্রেম ক্রম ভাঙা: #${i} ${tt(a.t)} -> ${tt(b.t)}`);
  else if (!b.noDip && haversineKm([a.lat, a.lng], [b.lat, b.lng]) > 120 && b.t - a.t < 1.2) warn(`দ্রুত fly (${tt(b.t - a.t)}) #${i}`);
}
console.log(`ক্যামেরা: ${CAMERA.length} কীফ্রেম; ভিডিও ${DURATION} ফ্রেম = ${(DURATION / FPS).toFixed(2)}s (অডিও ${AUDIO_SEC}s)`);

// ২) উপাদানের সময়, সর্বোচ্চ স্থিতি
const MAXLIFE: Record<string, number> = { card: 3.6, split: 3.6, icon: 3.6, counter: 3.6, calendar: 4.6, burst: 2.2 };
OVERLAYS.forEach((o, i) => {
  if (o.t1 <= o.t0) warn(`#${i} ${o.k}: t1 ≤ t0`);
  if (o.t0 < 0) warn(`#${i} ${o.k}: t0 < 0`);
  const m = MAXLIFE[o.k];
  if (m && o.t1 - o.t0 > m) warn(`#${i} ${o.k}: ${tt(o.t1 - o.t0)} (> ${m})`);
});

// ৩) একই জোনে ওভারল্যাপ
const zoneOf = (o: any): string | null => {
  switch (o.k) {
    case 'counter': case 'card': case 'split': case 'bars': case 'bigText': return o.zone;
    case 'icon': return o.at ? null : o.zone ?? 'top';
    case 'calendar': return o.zone ?? 'top';
    case 'dateTag': return 'tag';
    case 'title': return 'top';
    default: return null;
  }
};
const zs = OVERLAYS.map((o, i) => ({ o, i, z: zoneOf(o) })).filter((x) => x.z);
for (let a = 0; a < zs.length; a++)
  for (let b = a + 1; b < zs.length; b++)
    if (zs[a].z === zs[b].z) {
      const ov = Math.min(zs[a].o.t1, zs[b].o.t1) - Math.max(zs[a].o.t0, zs[b].o.t0);
      if (ov > 0.1) warn(`জোন '${zs[a].z}' ওভারল্যাপ ${tt(ov)}: #${zs[a].i} ${zs[a].o.k}[${tt(zs[a].o.t0)}–${tt(zs[a].o.t1)}] × #${zs[b].i} ${zs[b].o.k}[${tt(zs[b].o.t0)}–${tt(zs[b].o.t1)}]`);
    }

// ৪) এক সেকেন্ডের জানালায় ৩টির বেশি নতুন উপাদান নয় (লাইন/পালস/রুলারের সহায়ক অংশ বাদে)
const countable = OVERLAYS.filter((o) => !['pulse', 'spotlight', 'cta', 'chip'].includes(o.k));
for (const o of countable) {
  const n = countable.filter((p) => p.t0 >= o.t0 && p.t0 < o.t0 + 1.0).length;
  if (n > 3) warn(`১s জানালায় ${n}টি নতুন উপাদান শুরু ${tt(o.t0)}-এ`);
}
// একই মুহূর্তে একসঙ্গে দৃশ্যমান কিওয়ার্ড-গ্রুপ (icon/counter/bigText)
const kw = OVERLAYS.filter((o) => ['icon', 'counter'].includes(o.k) && !(o as any).at);
for (const o of kw) {
  const n = kw.filter((p) => p.t0 < o.t1 && p.t1 > o.t0 + 0.05).length;
  if (n > 2) warn(`${n}টি কিওয়ার্ড-গ্রুপ একসঙ্গে ${tt(o.t0)}`);
}

// ৫) স্ট্যাটিক জ্যামিতি পরীক্ষা
const km = (a: any, b: any) => haversineKm(PLACES[a], PLACES[b]).toFixed(1);
console.log(`দূরত্ব (আনুমানিক বিন্দু থেকে): দ্বীপ–টেকনাফ ${km('island', 'teknafTip')} কিমি (বলা ≈৯), দ্বীপ–মিয়ানমার ${km('island', 'mmrCoast')} কিমি (বলা ≈৮), দ্বীপ–রিগ ${haversineKm(PLACES.island, RIG).toFixed(1)} কিমি (৫০ নটিক্যাল মাইল = ${(50 * 1.852).toFixed(1)})`);
console.log(`১২ নটিক্যাল মাইল = ${(12 * 1.852).toFixed(1)} কিমি; ÷৯ = ${((12 * 1.852) / 9).toFixed(2)}`);

// ৬) ব্যবহৃত cue-র টেক্সট (চোখে মিলিয়ে নিতে)
if (process.argv.includes('--cues')) for (const c of usedCues()) console.log(String(c.i).padStart(3), tt(c.start).padStart(8), c.text.replace(/\n/g, ' '));
console.log(bad ? `\n${bad}টি সতর্কতা` : '\nসব ঠিক');
