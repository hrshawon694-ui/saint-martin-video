import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp } from './math';
import { COLOR } from './config';
import { HIND } from './fonts';

export const EXIT = 0.27; // প্রস্থান ০.২৫–০.৩s

/** উপাদানের জীবনকাল; সীমার বাইরে null। alpha = প্রবেশ × (১ − প্রস্থান) */
export function useLife(t0: number, t1: number, inD = 0.35, outD = EXIT) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  if (t < t0 || t > t1 + outD) return null;
  const inP = clamp((t - t0) / inD);
  const outP = clamp((t - t1) / outD);
  return { f, fps, t, lt: t - t0, inP, outP, alpha: inP * (1 - outP) };
}

/** frame-ভিত্তিক spring (damping 14, stiffness 120 = পপ-ইন নিয়ম) */
export function useSpring(t0: number, cfg = { damping: 14, stiffness: 120 }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: Math.max(0, f - Math.round(t0 * fps)), fps, config: cfg });
}

export const textStroke = (px: number, shadow = true): React.CSSProperties => ({
  fontFamily: HIND,
  fontWeight: 700,
  paintOrder: 'stroke fill',
  WebkitTextStroke: `${px}px ${COLOR.navy}`,
  textShadow: shadow ? '0 6px 18px rgba(0,0,0,.55)' : undefined,
});
export const glow = (c: string, r = 24) => `0 0 ${r}px ${c}, 0 0 ${r * 2}px ${c}66`;

const seg = typeof Intl !== 'undefined' && (Intl as any).Segmenter ? new (Intl as any).Segmenter('bn', { granularity: 'grapheme' }) : null;
/** বাংলা যুক্তাক্ষর না ভেঙে grapheme ধরে ভাগ */
export const graphemes = (s: string): string[] => (seg ? [...seg.segment(s)].map((x: any) => x.segment) : Array.from(s));

const DIRS: [number, number, number][] = [[0, -110, -8], [0, 110, 6], [-110, 0, -5], [110, 0, 5], [0, -70, 10]];

/**
 * বড় টেক্সটের অ্যানিমেশন — হঠাৎ উদয় নেই।
 * char: grapheme ধরে ধরে, আলাদা দিক থেকে spring + blur-to-focus (stagger ০.০৪s)
 * word: শব্দ ধরে মাস্ক-রিভিল স্লাইড (stagger ০.১s)
 * প্রস্থান ০.২৭s: ওপরে ফেড/স্লাইড
 */
export const AnimText: React.FC<{
  text: string; t0: number; t1: number; mode: 'char' | 'word';
  size: number; color: string; maxWidth?: number; stroke?: number; glowColor?: string; align?: 'center' | 'left'; lines?: number;
}> = ({ text, t0, t1, mode, size, color, maxWidth = 880, stroke = 8, glowColor, align = 'center', lines = 1 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const outP = clamp((t - t1) / EXIT);
  if (t < t0 - 0.01 || t > t1 + EXIT) return null;
  const gs = graphemes(text);
  const units = gs.reduce((n, g) => n + (g === ' ' ? 0.28 : 0.52), 0);
  const fs = Math.min(size, maxWidth / (units / lines));
  const style: React.CSSProperties = {
    ...textStroke(Math.max(4, fs * 0.06)), fontSize: fs, lineHeight: 1.15, color, whiteSpace: mode === 'word' ? 'normal' : 'pre', width: mode === 'word' ? maxWidth : undefined, textAlign: align,
    WebkitTextStroke: `${stroke ? Math.min(stroke, fs * 0.07) : 0}px ${COLOR.navy}`,
    filter: glowColor ? `drop-shadow(0 0 18px ${glowColor})` : undefined,
    opacity: 1 - outP, transform: `translateY(${-30 * outP}px)`,
  };
  if (mode === 'char') {
    return (
      <div style={style}>
        {gs.map((g, i) => {
          if (g === ' ') return <span key={i}> </span>;
          const p = spring({ frame: Math.max(0, f - Math.round((t0 + i * 0.04) * fps)), fps, config: { damping: 14, stiffness: 120 } });
          const [dx, dy, r] = DIRS[i % DIRS.length];
          return (
            <span key={i} style={{ display: 'inline-block', opacity: clamp(p * 2), transform: `translate(${(1 - p) * dx}px, ${(1 - p) * dy}px) rotate(${(1 - p) * r}deg) scale(${0.4 + 0.6 * p})`, filter: `blur(${(1 - clamp(p)) * 8}px)` }}>
              {g}
            </span>
          );
        })}
      </div>
    );
  }
  const words = text.split(' ');
  return (
    <div style={style}>
      {words.map((w, i) => {
        const p = spring({ frame: Math.max(0, f - Math.round((t0 + i * 0.1) * fps)), fps, config: { damping: 16, stiffness: 110 } });
        return (
          <span key={i} style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom', padding: '0 0.12em' }}>
            <span style={{ display: 'inline-block', transform: `translateY(${(1 - p) * 110}%)`, opacity: clamp(p * 1.5) }}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};
