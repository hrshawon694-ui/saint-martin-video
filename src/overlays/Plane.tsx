import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import countriesJson from '../data/countries.json';
import { COLOR, OVERLAYS } from '../config';
import { clamp, destination, easeInOutCubic, easeOutExpo } from '../math';
import type { Projector } from '../projector';
import type { LL, Ov } from '../types';
import { AnimText, EXIT } from '../ui';

type Countries = Record<string, { polys: [number, number][][] }>;
const countries = countriesJson as unknown as Countries;

const ptsToPlane = (P: Projector, pts: LL[]) => pts.map(([la, ln]) => P.plane(la, ln));
const pathOf = (pp: { x: number; y: number }[], close = false) =>
  pp.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('') + (close ? 'Z' : '');

/** পলিলাইনের প্রথম p অংশ (draw-on) */
function partial(pp: { x: number; y: number }[], p: number) {
  if (p >= 1) return pp;
  const seg = pp.slice(1).map((q, i) => Math.hypot(q.x - pp[i].x, q.y - pp[i].y));
  const total = seg.reduce((a, b) => a + b, 0) * p;
  const out = [pp[0]];
  let acc = 0;
  for (let i = 0; i < seg.length; i++) {
    if (acc + seg[i] >= total) {
      const r = seg[i] ? (total - acc) / seg[i] : 0;
      out.push({ x: pp[i].x + (pp[i + 1].x - pp[i].x) * r, y: pp[i].y + (pp[i + 1].y - pp[i].y) * r });
      return out;
    }
    acc += seg[i]; out.push(pp[i + 1]);
  }
  return out;
}

const dash = (style: 'solid' | 'dotted' | 'dashed') => (style === 'dotted' ? '1 16' : style === 'dashed' ? '26 16' : undefined);

/** ম্যাপ-সমতলে আঁকা সব উপাদান (SVG + ground-plane টেক্সট) — প্লেনের transform-এর ভেতরে বসে */
export const PlaneLayer: React.FC<{ P: Projector }> = ({ P }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const live = OVERLAYS.filter((o) => t >= o.t0 - 0.01 && t <= o.t1 + EXIT + 0.01);
  const svg: React.ReactNode[] = [];
  const html: React.ReactNode[] = [];

  live.forEach((o: Ov, idx) => {
    const key = `${o.k}-${idx}-${o.t0}`;
    const lt = t - o.t0;
    const outP = clamp((t - o.t1) / EXIT);
    const fade = 1 - outP;

    if (o.k === 'region') {
      const c = countries[o.country];
      if (!c) return; // npm run data চালালে সীমানা আসবে
      const draw = o.draw !== false;
      const dimP = draw ? easeInOutCubic(clamp(lt / 0.3)) * fade : 0;
      const op = easeInOutCubic(clamp((lt - 0.3) / 1.0)); // outline draw-on
      const pDraw = draw ? op : 1;
      const fillP = draw ? easeOutExpo(clamp((lt - 0.7) / 0.5)) : easeOutExpo(clamp(lt / 0.5)); // ০.৩s আগেই ফিল শুরু
      const ps = c.polys.map((ring) => ptsToPlane(P, ring.map(([x, y]) => [y, x] as LL)));
      svg.push(
        <g key={key} opacity={fade}>
          {dimP > 0 && <rect x={-9000} y={-9000} width={18000} height={18000} fill={COLOR.navy} opacity={0.3 * dimP} />}
          <path d={ps.map((p) => pathOf(p, true)).join('')} fill={o.color} opacity={0.26 * fillP} />
          <g style={{ filter: `drop-shadow(0 0 14px ${o.color})` }} fill="none" stroke={o.color} strokeWidth={5} strokeLinejoin="round" opacity={0.95}>
            {ps.map((p, i) => (
              <React.Fragment key={i}>
                <path d={pathOf(p, true)} pathLength={1} strokeDasharray={`${pDraw / 2} 2`} />
                <path d={pathOf([...p].reverse(), true)} pathLength={1} strokeDasharray={`${pDraw / 2} 2`} />
              </React.Fragment>
            ))}
          </g>
        </g>
      );
      if (o.name && o.nameAt) {
        const q = P.plane(o.nameAt[0], o.nameAt[1]);
        html.push(
          <GroundText key={key + 'n'} P={P} x={q.x} y={q.y} text={o.name} color={o.color} size={o.nameSize ?? 140} refZoom={o.nameZoom ?? 7} rot={o.nameRot ?? 0}
            t0={o.t0 + 1.15} t1={o.t1} mode="char" />
        );
      }
    }

    if (o.k === 'line') {
      const pp = ptsToPlane(P, o.pts);
      const p = easeInOutCubic(clamp(lt / (o.dur ?? 1.5)));
      const part = partial(pp, p);
      const w = o.width ?? 8;
      svg.push(
        <g key={key} opacity={fade} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={pathOf(part)} stroke={COLOR.navy} strokeOpacity={0.5} strokeWidth={w + 7} strokeDasharray={dash(o.style)} />
          <path d={pathOf(part)} stroke={o.color} strokeWidth={w} strokeDasharray={dash(o.style)} />
          {o.head && p >= 1 && <circle cx={pp[pp.length - 1].x} cy={pp[pp.length - 1].y} r={14} fill={o.color} stroke={COLOR.navy} strokeWidth={4} />}
        </g>
      );
    }

    if (o.k === 'ruler') {
      const pp = ptsToPlane(P, [o.a, o.b]);
      const p = easeInOutCubic(clamp(lt / 0.8));
      const part = partial(pp, p);
      const dx = pp[1].x - pp[0].x, dy = pp[1].y - pp[0].y, L = Math.hypot(dx, dy) || 1;
      const nx = (-dy / L) * 16, ny = (dx / L) * 16;
      svg.push(
        <g key={key} opacity={fade} strokeLinecap="round" fill="none">
          <path d={pathOf(part)} stroke={COLOR.navy} strokeOpacity={0.55} strokeWidth={13} />
          <path d={pathOf(part)} stroke={o.color} strokeWidth={6} />
          {[pp[0], pp[1]].map((q, i) => (
            <path key={i} d={`M${q.x - nx} ${q.y - ny}L${q.x + nx} ${q.y + ny}`} stroke={o.color} strokeWidth={6} opacity={i === 0 ? 1 : p >= 1 ? 1 : 0} />
          ))}
        </g>
      );
    }

    if (o.k === 'circle') {
      const poly: LL[] = [];
      for (let i = 0; i <= 120; i++) poly.push(destination(o.at[0], o.at[1], (i / 120) * 360, o.km));
      const pp = ptsToPlane(P, poly);
      const p = easeInOutCubic(clamp(lt / 1.6));
      const part = partial(pp, p);
      svg.push(
        <g key={key} opacity={fade} fill="none" strokeLinecap="round">
          <path d={pathOf(pp, true)} fill={COLOR.teal} opacity={0.09 * (p >= 1 ? 1 : 0)} />
          <path d={pathOf(part)} stroke={COLOR.navy} strokeOpacity={0.5} strokeWidth={(o.width ?? 6) + 6} strokeDasharray="1 16" />
          <path d={pathOf(part)} stroke={o.color} strokeWidth={o.width ?? 6} strokeDasharray="1 16" />
        </g>
      );
    }

    if (o.k === 'pulse') {
      const q = P.plane(o.at[0], o.at[1]);
      const rings = [0, 0.6].map((off) => ((lt + off) % 1.2) / 1.2); // L5: ১.২s লুপ
      svg.push(
        <g key={key} opacity={clamp(lt / 0.3) * fade}>
          {rings.map((r, i) => (
            <circle key={i} cx={q.x} cy={q.y} r={14 + 80 * r} fill="none" stroke={o.color} strokeWidth={5} opacity={1 - r} />
          ))}
          <circle cx={q.x} cy={q.y} r={10} fill={o.color} stroke={COLOR.navy} strokeWidth={4} />
        </g>
      );
    }

    if (o.k === 'groundText') {
      const q = P.plane(o.at[0], o.at[1]);
      html.push(<GroundText key={key} P={P} x={q.x} y={q.y} text={o.text} color={o.color} size={o.size} refZoom={o.refZoom} rot={o.rot ?? 0} t0={o.t0} t1={o.t1} mode={o.mode} />);
    }
  });

  return (
    <>
      <svg width={1} height={1} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{svg}</svg>
      {html}
    </>
  );
};

/** মাটির ওপর লেখা টেক্সট: প্লেনের সঙ্গে কাত/ঘোরে, জুমের সঙ্গে স্কেল হয় */
const GroundText: React.FC<{
  P: Projector; x: number; y: number; text: string; color: string; size: number; refZoom: number; rot: number;
  t0: number; t1: number; mode: 'char' | 'word';
}> = ({ P, x, y, text, color, size, refZoom, rot, t0, t1, mode }) => {
  const k = Math.pow(2, P.cam.zoom - refZoom);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(${rot}deg) scale(${k})`, transformOrigin: '50% 50%', width: 1100, display: 'flex', justifyContent: 'center', pointerEvents: 'none' }}>
      <AnimText text={text} t0={t0} t1={t1} mode={mode} size={size} color={color} maxWidth={1000} glowColor={color} />
    </div>
  );
};
