// SRT -> src/data/cues.json  (শুধু টাইমিংয়ের জন্য; স্ক্রিনে দেখানো হয় না)
import fs from 'node:fs';
const raw = fs.readFileSync(new URL('./saint_martin.srt', import.meta.url), 'utf8').replace(/\r/g, '');
const ts = (s) => { const m = s.match(/(\d+):(\d+):(\d+),(\d+)/); return +m[1]*3600 + +m[2]*60 + +m[3] + +m[4]/1000; };
const cues = raw.trim().split(/\n\s*\n/).map((b) => {
  const l = b.split('\n'); const [a, z] = l[1].split(' --> ');
  return { i: +l[0], start: ts(a), end: ts(z), text: l.slice(2).join(' ') };
});
fs.writeFileSync(new URL('../src/data/cues.json', import.meta.url), JSON.stringify(cues));
console.log(cues.length, 'cues; last end', cues.at(-1).end);
