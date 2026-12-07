import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLOR, OVERLAYS } from '../config';
import { clamp, easeInOutCubic, easeOutBack, fmtBn } from '../math';
import { H, W, Projector } from '../projector';
import { Icon } from '../icons';
import { EXIT, graphemes, textStroke } from '../ui';
import { HIND, INTER } from '../fonts';
import type { Ov } from '../types';

const MARGIN_X = 100;
const sp = (f: number, fps: number, t0: number, cfg = { damping: 14, stiffness: 120 }) =>
  spring({ frame: Math.max(0, f - Math.round(t0 * fps)), fps, config: cfg });

/** ম্যাপ-লকড, কিন্তু সবসময় সোজা: পিল, পিন, রুলার লেবেল, ভৌগোলিক আইকন, স্পটলাইট */
export const LockedLayer: React.FC<{ P: Projector }> = ({ P }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const out: React.ReactNode[] = [];

  OVERLAYS.forEach((o: Ov, idx) => {
    if (t < o.t0 - 0.01 || t > o.t1 + EXIT + 0.01) return;
    const key = `${o.k}-${idx}`;
    const lt = t - o.t0;
    const outP = clamp((t - o.t1) / EXIT);
    const fade = 1 - outP;

    if (o.k === 'pill') {
      const q = P.project(o.at[0], o.at[1]);
      const w = graphemes(o.text).length * 21 + 64;
      let dx = o.dx ?? 160;
      if (q.x + dx + w / 2 > W - MARGIN_X) dx = -Math.abs(dx); // অটো ফ্লিপ
      if (q.x + dx - w / 2 < MARGIN_X) dx = Math.abs(dx);
      const px = clamp(q.x + dx, MARGIN_X + w / 2, W - MARGIN_X - w / 2), py = clamp(q.y + (o.dy ?? -120), 200, H - 200);
      const p = sp(f, fps, o.t0);
      const line = clamp(lt / 0.3);
      out.push(
        <div key={key} style={{ position: 'absolute', left: 0, top: 0, opacity: fade * clamp(lt / 0.2) }}>
          <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0 }}>
            <line x1={q.x} y1={q.y} x2={q.x + (px - q.x) * line} y2={q.y + (py - q.y) * line} stroke="#fff" strokeWidth={3} strokeLinecap="round" />
            <circle cx={q.x} cy={q.y} r={9} fill={o.color} stroke={COLOR.navy} strokeWidth={3} />
          </svg>
          <div style={{ position: 'absolute', left: px, top: py, transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * p})`, background: 'rgba(7,18,31,.88)', border: `3px solid ${o.color}`, borderRadius: 999, padding: '8px 26px', color: '#fff', fontFamily: HIND, fontWeight: 700, fontSize: 34, whiteSpace: 'nowrap', boxShadow: `0 0 18px ${o.color}66` }}>
            {o.text}
          </div>
        </div>
      );
    }

    if (o.k === 'pulse' && o.pin) {
      const q = P.project(o.at[0], o.at[1]);
      const d = clamp(lt / 0.4);
      const drop = (1 - easeOutBack(d)) * -140; // ওপর থেকে পড়ে বাউন্স
      const sc = 1.3 - 0.3 * easeOutBack(d);
      out.push(
        <div key={key} style={{ position: 'absolute', left: q.x, top: q.y, opacity: fade * clamp(lt / 0.15), transform: `translate(-50%, -100%) translateY(${drop}px) scale(${sc})`, transformOrigin: '50% 100%' }}>
          <svg width={54} height={72} viewBox="0 0 54 72" style={{ filter: 'drop-shadow(0 6px 6px rgba(0,0,0,.5))' }}>
            <path d="M27 69 C27 69 5 44 5 27 A22 22 0 0 1 49 27 C49 44 27 69 27 69Z" fill={o.color} stroke={COLOR.navy} strokeWidth={4} />
            <circle cx="27" cy="27" r="8" fill={COLOR.navy} />
          </svg>
        </div>
      );
    }

    if (o.k === 'ruler') {
      const a = P.project(o.a[0], o.a[1]), b = P.project(o.b[0], o.b[1]);
      const appear = clamp((lt - 0.7) / 0.35);
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 + (o.labelDy ?? -64);
      out.push(
        <div key={key} style={{ position: 'absolute', left: mx, top: clamp(my, 200, H - 200), transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * easeOutBack(appear)})`, opacity: appear * fade, textAlign: 'center' }}>
          <div style={{ background: 'rgba(7,18,31,.9)', border: `3px solid ${o.color}`, borderRadius: 18, padding: '4px 22px', color: COLOR.gold, fontFamily: HIND, fontWeight: 700, fontSize: 44, whiteSpace: 'nowrap' }}>{o.label}</div>
          {o.src && <div style={{ fontFamily: INTER, fontWeight: 500, fontSize: 18, color: '#fff', opacity: 0.7, marginTop: 4 }}>সূত্র: {o.src}</div>}
        </div>
      );
    }

    if (o.k === 'icon' && o.at) {
      const q = P.project(o.at[0], o.at[1]);
      const size = o.size ?? 130;
      const p = easeOutBack(clamp(lt / 0.35));
      out.push(
        <div key={key} style={{ position: 'absolute', left: q.x, top: q.y, transform: `translate(-50%, -100%) translateY(-24px) scale(${0.6 + 0.4 * p})`, opacity: fade * clamp(lt / 0.2), textAlign: 'center' }}>
          <Icon name={o.icon} size={size} color={o.color ?? COLOR.gold} t={t} />
          <div style={{ ...textStroke(6), fontSize: 46, color: o.color ?? COLOR.gold, whiteSpace: 'nowrap', marginTop: 4 }}>{o.label}</div>
        </div>
      );
    }

    if (o.k === 'spotlight') {
      const q = P.project(o.at[0], o.at[1]);
      const R = P.metersToPx(o.km * 1000) * q.s;
      const a = easeInOutCubic(clamp(lt / 0.5)) * fade;
      out.push(
        <div key={key} style={{ position: 'absolute', inset: 0, opacity: a, background: `radial-gradient(circle ${Math.max(R, 140)}px at ${q.x}px ${q.y}px, rgba(7,18,31,0) 70%, rgba(7,18,31,.55) 100%)` }} />
      );
    }
  });
  return <>{out}</>;
};
// fmtBn is re-exported for tests
export { fmtBn };
