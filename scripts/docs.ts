import fs from 'node:fs';
import { OVERLAYS, FPS } from '../src/config';
const fr = (t: number) => Math.round(t * FPS);
const label = (o: any) => o.text ?? o.label ?? o.title ?? o.l1 ?? o.name ?? o.country ?? '';
const sfx: Record<string, string> = { region: 'ছোট ক্লিক/স্লাইড', pill: 'ছোট ক্লিক', pulse: 'ছোট ক্লিক', card: 'স্লাইড/হুশ', split: 'স্লাইড/হুশ', counter: 'কাউন্ট-গণনা টিক', title: 'হিট/স্টিং', bigText: 'হিট/স্টিং', calendar: 'পাতা-ওল্টানো/ঝাপটা', icon: 'পপ', burst: 'পপ-পপ', dateTag: 'টাইপরাইটার টিক', line: 'ড্র-অন সুইশ', ruler: 'ড্র-অন সুইশ', circle: 'ড্র-অন সুইশ', bars: 'স্লাইড/হুশ', chip: 'ক্লিক', spotlight: 'লো হুশ', cta: 'পপ' };
let a = '# সাউন্ড ইফেক্ট বসানোর তালিকা (ভিডিও নীরব; ভয়েসের ২০–৩০% ভলিউমে)\n\n| ফ্রেম | সময় | উপাদান | লেখা | সাউন্ড |\n|---|---|---|---|---|\n';
let b = '# স্টোরিবোর্ড (উপাদান-সময়সূচি, SRT cue থেকে)\n\n| সময় | ফ্রেম | ধরন | বিষয় |\n|---|---|---|---|\n';
[...OVERLAYS].sort((x, y) => x.t0 - y.t0).forEach((o: any) => {
  a += `| ${fr(o.t0)} | ${o.t0.toFixed(2)}s | ${o.k} | ${label(o)} | ${sfx[o.k] ?? ''} |\n`;
  b += `| ${o.t0.toFixed(2)}–${o.t1.toFixed(2)}s | ${fr(o.t0)}–${fr(o.t1)} | ${o.k} | ${label(o)} |\n`;
});
fs.writeFileSync('SFX_PLAN.md', a); fs.writeFileSync('STORYBOARD.md', b);
console.log(OVERLAYS.length, 'items');
