import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { AUDIO_SEC, COLOR, CFG, OVERLAYS } from '../config';
import { clamp, easeInOutCubic, easeOutBack, easeOutExpo, fmtBn, toBn } from '../math';
import { H, W } from '../projector';
import { Icon } from '../icons';
import { AnimText, EXIT, glow, graphemes, textStroke, useLife } from '../ui';
import { HIND, INTER } from '../fonts';
import type { Ov, Zone } from '../types';

// জোনের কেন্দ্র-y (সেফ মার্জিন: ওপরে-নিচে ১৫০px, পাশে ১০০px)
export const ZONE_Y: Record<Zone, number> = { top: 440, mid: 860, bot: 1560 };
const sp = (f: number, fps: number, t0: number, cfg = { damping: 14, stiffness: 120 }) =>
  spring({ frame: Math.max(0, f - Math.round(t0 * fps)), fps, config: cfg });

const Centered: React.FC<{ y: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ y, children, style }) => (
  <div style={{ position: 'absolute', left: 0, width: W, top: y, transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center', ...style }}>{children}</div>
);

// ───────── কিওয়ার্ড আইকন-গ্রুপ
const IconGroup: React.FC<{ o: Extract<Ov, { k: 'icon' }> }> = ({ o }) => {
  const L = useLife(o.t0, o.t1);
  if (!L) return null;
  const p = 0.6 + 0.4 * easeOutBack(clamp(L.lt / 0.35)); // scale 0.6 -> 1.0
  const size = o.size ?? 150;
  return (
    <Centered y={ZONE_Y[o.zone ?? 'top']} style={{ opacity: L.alpha }}>
      <div style={{ transform: `scale(${p})`, textAlign: 'center' }}>
        <Icon name={o.icon} size={size} color={o.color ?? COLOR.gold} t={L.t} />
        <div style={{ ...textStroke(6), fontSize: 62, color: o.color ?? COLOR.gold, whiteSpace: 'nowrap', marginTop: 6 }}>{o.label}</div>
        {o.sub && <div style={{ ...textStroke(5), fontSize: 52, color: '#fff' }}>{o.sub}</div>}
      </div>
    </Centered>
  );
};

// ───────── কাউন্টার
const Counter: React.FC<{ o: Extract<Ov, { k: 'counter' }> }> = ({ o }) => {
  const L = useLife(o.t0, o.t1);
  if (!L) return null;
  const dur = Math.min(1.2, (o.t1 - o.t0) * 0.55);
  const v = o.value * easeOutExpo(clamp(L.lt / dur));
  const pulse = 1 + 0.06 * Math.sin(Math.PI * clamp((L.lt - dur) / 0.3)); // শেষে স্কেল পালস
  const small = (o.prefix?.length ?? 0) > 0;
  return (
    <Centered y={ZONE_Y[o.zone]} style={{ opacity: L.alpha }}>
      <div style={{ textAlign: 'center', transform: `scale(${(0.9 + 0.1 * L.inP) * pulse})` }}>
        {o.label && <div style={{ ...textStroke(5), fontSize: 44, color: '#fff' }}>{o.label}</div>}
        <div style={{ ...textStroke(8), fontSize: small ? 170 : 190, lineHeight: 1.1, color: o.color ?? COLOR.gold, textShadow: glow(o.color ?? COLOR.gold, 22), whiteSpace: 'nowrap' }}>
          {o.prefix && <span style={{ fontSize: 64, marginRight: 10 }}>{o.prefix}</span>}
          {fmtBn(v, o.decimals ?? 0)}
          {o.suffix}
        </div>
        <div style={{ ...textStroke(5), fontSize: 44, color: '#fff', whiteSpace: 'nowrap' }}>{o.unit}</div>
        {o.src && <div style={{ fontFamily: INTER, fontWeight: 500, fontSize: 20, color: '#fff', opacity: 0.7, marginTop: 8 }}>{o.src}</div>}
      </div>
    </Centered>
  );
};

// ───────── সাল: ডার্ক ডেট-ট্যাগ (টাইপরাইটার, grapheme ধরে)
const DateTag: React.FC<{ o: Extract<Ov, { k: 'dateTag' }> }> = ({ o }) => {
  const L = useLife(o.t0, o.t1);
  if (!L) return null;
  const gs = graphemes(o.text);
  const n = Math.min(gs.length, Math.floor(L.lt * 20));
  return (
    <Centered y={235} style={{ opacity: L.alpha, transform: `translateY(calc(-50% + ${(1 - L.inP) * -24}px))` }}>
      <div style={{ background: 'rgba(7,18,31,.92)', border: `3px solid ${COLOR.gold}`, borderRadius: 22, padding: '6px 34px', fontFamily: HIND, fontWeight: 700, fontSize: 76, color: COLOR.gold, boxShadow: glow(COLOR.gold, 14), minWidth: 200, textAlign: 'center', whiteSpace: 'nowrap' }}>
        {gs.slice(0, n).join('')}
        <span style={{ opacity: L.f % 12 < 6 ? 1 : 0.2 }}>▏</span>
      </div>
    </Centered>
  );
};

// ───────── কার্ড
const Card: React.FC<{ o: Extract<Ov, { k: 'card' }> }> = ({ o }) => {
  const L = useLife(o.t0, o.t1, 0.35, 0.25);
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (!L) return null;
  const p = sp(f, fps, o.t0);
  const s = (0.8 + 0.2 * p) * (1 - 0.1 * L.outP);
  return (
    <Centered y={ZONE_Y[o.zone]} style={{ opacity: L.alpha }}>
      <div style={{ transform: `scale(${s})`, width: 800, background: 'rgba(7,18,31,.9)', borderLeft: `10px solid ${o.color}`, borderRadius: 22, padding: '22px 30px', display: 'flex', alignItems: 'center', gap: 24, boxShadow: '0 12px 30px rgba(0,0,0,.5)' }}>
        {o.icon && <Icon name={o.icon} size={96} color={o.color} t={L.t} />}
        <div>
          <div style={{ fontFamily: HIND, fontWeight: 700, fontSize: 34, color: o.color }}>{o.title}</div>
          <div style={{ fontFamily: HIND, fontWeight: 700, fontSize: 46, lineHeight: 1.25, color: '#fff' }}>{o.body}</div>
        </div>
      </div>
    </Centered>
  );
};

// ───────── তুলনা: স্প্লিট-কার্ড + VS
const Split: React.FC<{ o: Extract<Ov, { k: 'split' }> }> = ({ o }) => {
  const L = useLife(o.t0, o.t1, 0.35, 0.25);
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (!L) return null;
  const p = sp(f, fps, o.t0);
  const side = (c: typeof o.left) => (
    <div style={{ width: 430, minHeight: 260, background: 'rgba(7,18,31,.9)', borderTop: `10px solid ${c.color}`, borderRadius: 20, padding: '20px 24px', textAlign: 'center' }}>
      <div style={{ fontFamily: HIND, fontWeight: 700, fontSize: 56, color: c.color }}>{c.title}</div>
      <div style={{ fontFamily: HIND, fontWeight: 700, fontSize: 38, lineHeight: 1.3, color: '#fff' }}>{c.body}</div>
    </div>
  );
  return (
    <Centered y={ZONE_Y[o.zone]} style={{ opacity: L.alpha }}>
      <div style={{ display: 'flex', gap: 20, alignItems: 'center', position: 'relative', transform: `scale(${0.8 + 0.2 * p})` }}>
        {side(o.left)}
        <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: 84, height: 84, borderRadius: 42, background: COLOR.gold, color: COLOR.navy, fontFamily: INTER, fontWeight: 800, fontSize: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `4px solid ${COLOR.navy}` }}>VS</div>
        {side(o.right)}
      </div>
    </Centered>
  );
};

// ───────── মিনি বার-চার্ট (উচ্চতা ডেটার সঠিক অনুপাতে)
const Bars: React.FC<{ o: Extract<Ov, { k: 'bars' }> }> = ({ o }) => {
  const L = useLife(o.t0, o.t1, 0.35, 0.25);
  if (!L) return null;
  const max = Math.max(o.a.value, o.b.value), H0 = 230;
  const bar = (b: typeof o.a, delay: number) => {
    const g = easeInOutCubic(clamp((L.lt - 0.3 - delay) / 0.6));
    return (
      <div style={{ width: 300, textAlign: 'center' }}>
        <div style={{ height: H0 + 70, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center' }}>
          <div style={{ fontFamily: HIND, fontWeight: 700, fontSize: 56, color: COLOR.gold, opacity: g }}>{fmtBn(b.value * g, b.value % 1 ? 1 : 0)}</div>
          <div style={{ width: 120, height: (b.value / max) * H0 * g, background: b.color, borderRadius: '12px 12px 0 0', boxShadow: `0 0 18px ${b.color}88` }} />
        </div>
        <div style={{ fontFamily: HIND, fontWeight: 700, fontSize: 32, color: '#fff', marginTop: 8, lineHeight: 1.2 }}>{b.label}</div>
      </div>
    );
  };
  return (
    <Centered y={ZONE_Y[o.zone] - 20} style={{ opacity: L.alpha }}>
      <div style={{ background: 'rgba(7,18,31,.92)', borderRadius: 24, padding: '18px 30px 14px', border: `2px solid ${COLOR.gold}55`, transform: `scale(${0.92 + 0.08 * L.inP})` }}>
        <div style={{ fontFamily: HIND, fontWeight: 700, fontSize: 34, color: '#fff', textAlign: 'center' }}>{o.title} <span style={{ color: COLOR.gold }}>({o.unit})</span></div>
        <div style={{ display: 'flex', gap: 40, justifyContent: 'center', alignItems: 'flex-end' }}>{bar(o.a, 0)}{bar(o.b, 0.12)}</div>
        {o.src && <div style={{ fontFamily: INTER, fontWeight: 500, fontSize: 18, color: '#fff', opacity: 0.7, textAlign: 'center' }}>{o.src}</div>}
      </div>
    </Centered>
  );
};

// ───────── ক্যালেন্ডার (পূর্ণ তারিখ): স্ক্রিন-লকড, ছোট ওভারলে
const wobble = (cx: number, cy: number, rx: number, ry: number) => {
  let d = '';
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28) * Math.PI * 2.15 - 0.4, k = 1 + 0.07 * Math.sin(i * 1.7) + 0.03 * Math.sin(i * 4.1) + i * 0.0035; // সামান্য অসম, ওভারশুট
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rx * k).toFixed(1)} ${(cy + Math.sin(a) * ry * k).toFixed(1)}`;
  }
  return d;
};
const Calendar: React.FC<{ o: Extract<Ov, { k: 'calendar' }> }> = ({ o }) => {
  const L = useLife(o.t0, o.t1, 0.35, 0.3);
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (!L) return null;
  const slide = sp(f, fps, o.t0);                       // 0.00–0.35 স্লাইড-ইন
  const flip = easeInOutCubic(clamp((L.lt - 0.35) / 0.5)); // 0.35–0.85 পাতা-উল্টানো
  const circ = easeInOutCubic(clamp((L.lt - 0.85) / 0.6)); // 0.85–1.45 হাতে-আঁকা গোল দাগ
  const wob = L.lt > 1.45 ? Math.sin(L.t * 25) * 0.8 : 0;
  const page = (m: string, d: number, y: number) => (
    <div style={{ position: 'absolute', inset: 0, background: '#FFF6DC', borderRadius: 18, overflow: 'hidden', backfaceVisibility: 'hidden' }}>
      <div style={{ background: '#0B1E3A', color: '#fff', fontFamily: HIND, fontWeight: 700, fontSize: 44, textAlign: 'center', padding: '8px 0' }}>{m} {toBn(y)}</div>
      <div style={{ fontFamily: HIND, fontWeight: 700, fontSize: 190, lineHeight: 1.15, textAlign: 'center', color: '#1b1b1b' }}>{toBn(d)}</div>
    </div>
  );
  const y0 = (o.zone ?? 'top') === 'bot' ? 1450 : 190;
  return (
    <div style={{ position: 'absolute', left: (W - 420) / 2, top: y0 + (1 - slide) * -260, width: 420, height: 330, opacity: L.alpha, perspective: 1200, transform: `translateY(${L.outP * 60}px)` }}>
      <div style={{ position: 'absolute', inset: 0, filter: 'drop-shadow(0 14px 24px rgba(0,0,0,.55))' }}>
        {page(o.month, o.day, o.year)}
        <div style={{ position: 'absolute', inset: 0, transformOrigin: 'top center', transform: `rotateX(${-180 * flip}deg)`, transformStyle: 'preserve-3d', pointerEvents: 'none' }}>
          {page(o.prev.month, o.prev.day, o.year)}
        </div>
      </div>
      <svg width={420} height={330} style={{ position: 'absolute', left: 0, top: 0, transform: `translate(${wob}px, ${wob}px)` }}>
        <path d={wobble(210, 210, 125, 95)} fill="none" stroke={COLOR.gold} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={`${circ} 2`} />
      </svg>
    </div>
  );
};

// ───────── প্রশ্ন/চমক বার্স্ট: ছোট ভাব-আইকন, ভাসতে ভাসতে মিলিয়ে যায়
const Burst: React.FC<{ o: Extract<Ov, { k: 'burst' }> }> = ({ o }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = f / fps;
  if (t < o.t0 || t > o.t1) return null;
  const pos = [[-300, -120], [270, -190], [-110, -330], [190, -20], [-330, 120]];
  const n = o.count ?? 4;
  return (
    <>
      {pos.slice(0, n).map(([dx, dy], i) => {
        const lt = t - o.t0 - i * 0.15;
        if (lt < 0) return null;
        const p = sp(f, fps, o.t0 + i * 0.15, { damping: 10, stiffness: 140 });
        const life = clamp(lt / (o.t1 - o.t0 - 0.3));
        return (
          <div key={i} style={{ position: 'absolute', left: W / 2 + dx, top: 760 + dy - 140 * life, transform: `translate(-50%, -50%) scale(${p}) rotate(${(i % 2 ? 1 : -1) * 10}deg)`, opacity: 1 - clamp((life - 0.7) / 0.3), ...textStroke(10), fontSize: 150, color: COLOR.gold, textShadow: glow(COLOR.gold, 18) }}>
            {o.glyph}
          </div>
        );
      })}
    </>
  );
};

// ───────── প্রমাণের তিনটি চিপ
const Chip: React.FC<{ o: Extract<Ov, { k: 'chip' }> }> = ({ o }) => {
  const L = useLife(o.t0, o.t1);
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  if (!L) return null;
  const p = sp(f, fps, o.t0);
  return (
    <Centered y={330 + o.index * 125} style={{ opacity: L.alpha }}>
      <div style={{ transform: `translateX(${(1 - p) * 300}px)`, display: 'flex', alignItems: 'center', gap: 22, background: 'rgba(7,18,31,.92)', border: `3px solid ${o.color}`, borderRadius: 999, padding: '10px 40px 10px 14px', boxShadow: `0 0 20px ${o.color}55` }}>
        <div style={{ width: 70, height: 70, borderRadius: 35, background: o.color, color: COLOR.navy, fontFamily: HIND, fontWeight: 700, fontSize: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{toBn(o.index + 1)}</div>
        <div style={{ fontFamily: HIND, fontWeight: 700, fontSize: 56, color: '#fff', whiteSpace: 'nowrap' }}>{o.text}</div>
      </div>
    </Centered>
  );
};

const Cta: React.FC<{ o: Extract<Ov, { k: 'cta' }> }> = ({ o }) => {
  const L = useLife(o.t0, o.t1);
  if (!L) return null;
  return (
    <Centered y={1690} style={{ opacity: L.alpha }}>
      <div style={{ transform: `scale(${0.8 + 0.2 * easeOutBack(clamp(L.lt / 0.35))})`, background: COLOR.gold, color: COLOR.navy, fontFamily: HIND, fontWeight: 700, fontSize: 44, padding: '8px 44px', borderRadius: 999, boxShadow: glow(COLOR.gold, 16) }}>{o.text}</div>
    </Centered>
  );
};

export const ScreenLayer: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = f / fps;
  const nodes = OVERLAYS.map((o, i) => {
    if (t < o.t0 - 0.01 || t > o.t1 + EXIT + 0.01) return null;
    const key = `${o.k}-${i}`;
    switch (o.k) {
      case 'title':
        return (
          <div key={key} style={{ position: 'absolute', left: 0, width: W, top: 330, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <AnimText text={o.l1} t0={o.t0} t1={o.t1} mode="word" size={116} color="#fff" glowColor="rgba(255,255,255,.6)" />
            <AnimText text={o.l2} t0={o.t0 + 0.25} t1={o.t1} mode="word" size={128} color={COLOR.gold} glowColor={COLOR.gold} />
          </div>
        );
      case 'bigText':
        return (
          <Centered key={key} y={ZONE_Y[o.zone]}>
            <AnimText text={o.text} t0={o.t0} t1={o.t1} mode={o.mode} size={o.size ?? 120} color={o.color} glowColor={o.color} lines={o.mode === 'word' ? 2 : 1} />
          </Centered>
        );
      case 'counter': return <Counter key={key} o={o} />;
      case 'icon': return o.at ? null : <IconGroup key={key} o={o} />;
      case 'dateTag': return <DateTag key={key} o={o} />;
      case 'calendar': return <Calendar key={key} o={o} />;
      case 'card': return <Card key={key} o={o} />;
      case 'split': return <Split key={key} o={o} />;
      case 'bars': return <Bars key={key} o={o} />;
      case 'burst': return <Burst key={key} o={o} />;
      case 'chip': return <Chip key={key} o={o} />;
      case 'cta': return <Cta key={key} o={o} />;
      default: return null;
    }
  });
  // ক্রেডিট লাইন: শেষের ৭ সেকেন্ডে, বাম-নিচে, ১৮–২০px, ৭০% অ্যালফা
  const cr = clamp((t - (AUDIO_SEC - 7)) / 0.5);
  return (
    <>
      {nodes}
      <div style={{ position: 'absolute', left: 60, bottom: 120, width: 900, fontFamily: INTER, fontWeight: 500, fontSize: 19, color: '#fff', opacity: 0.7 * cr, lineHeight: 1.35 }}>{CFG.credit}</div>
    </>
  );
};
export { H };
