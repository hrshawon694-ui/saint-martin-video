import React from 'react';
import type { IconName } from './types';
import { COLOR } from './config';

// নিজের আঁকা সরল SVG আইকন: ফ্ল্যাট, পুরু আউটলাইন, ২–৩টি রং। t = সেকেন্ড (সূক্ষ্ম নড়াচড়ার জন্য)।
const N = COLOR.navy;
const sw = { stroke: N, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

export const Icon: React.FC<{ name: IconName; size: number; color: string; t: number }> = ({ name, size, color, t }) => {
  const bob = Math.sin(t * 3) * 3;
  const body: Record<IconName, React.ReactNode> = {
    ship: (
      <g transform={`translate(0 ${bob}) rotate(${Math.sin(t * 2.4) * 2.5} 50 70)`}>
        <path d="M8 62 H92 L80 82 H22 Z" fill={color} {...sw} />
        <rect x="30" y="44" width="34" height="18" fill="#fff" {...sw} />
        <rect x="42" y="30" width="14" height="14" fill={color} {...sw} />
        <path d="M66 52 H88" {...sw} strokeWidth={7} />
      </g>
    ),
    dhow: (
      <g transform={`translate(0 ${bob}) rotate(${Math.sin(t * 2.2) * 3} 50 72)`}>
        <path d="M10 66 Q50 92 90 62 Z" fill="#8a5a2b" {...sw} />
        <path d="M48 14 V66" {...sw} />
        <path d="M52 16 L84 58 H52 Z" fill="#fff" {...sw} />
        <path d="M46 24 L22 58 H46 Z" fill={color} {...sw} />
      </g>
    ),
    boat: (
      <g transform={`translate(0 ${bob}) rotate(${Math.sin(t * 2.6) * 3} 50 72)`}>
        <path d="M10 64 H90 L78 82 H22 Z" fill="#c97b3a" {...sw} />
        <path d="M30 64 V30 H48" {...sw} />
        <path d="M48 30 Q70 44 68 64" fill="none" {...sw} />
        <circle cx="30" cy="26" r="7" fill={color} {...sw} />
      </g>
    ),
    drop: (
      <g transform={`translate(0 ${bob})`}>
        <path d="M50 10 C72 38 82 52 82 66 A32 32 0 0 1 18 66 C18 52 28 38 50 10 Z" fill={COLOR.gold} {...sw} />
        <path d="M34 66 A16 16 0 0 0 50 82" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
      </g>
    ),
    rig: (
      <g transform={`translate(0 ${bob * 0.6})`}>
        <path d="M30 78 L42 18 H58 L70 78 Z" fill="none" {...sw} />
        <path d="M34 56 H66 M38 38 H62" {...sw} />
        <rect x="14" y="76" width="72" height="10" fill={color} {...sw} />
        <path d="M50 18 V6" {...sw} />
      </g>
    ),
    court: (
      <g>
        <path d="M10 34 L50 12 L90 34 Z" fill={color} {...sw} />
        {[24, 42, 58, 76].map((x) => <rect key={x} x={x - 5} y="38" width="10" height="34" fill="#fff" {...sw} strokeWidth={4} />)}
        <rect x="10" y="74" width="80" height="12" fill={color} {...sw} />
      </g>
    ),
    clock: (
      <g>
        <circle cx="50" cy="50" r="38" fill="#fff" {...sw} />
        <path d={`M50 50 L50 24`} {...sw} transform={`rotate(${t * 40} 50 50)`} />
        <path d="M50 50 L68 58" {...sw} transform={`rotate(${t * 6} 50 50)`} />
        <circle cx="50" cy="50" r="4" fill={color} />
      </g>
    ),
    warning: (
      <g transform={`scale(${1 + Math.sin(t * 6) * 0.03}) translate(${-(Math.sin(t * 6) * 1.5)} 0)`} style={{ transformOrigin: '50px 50px' }}>
        <path d="M50 10 L92 84 H8 Z" fill={color} {...sw} />
        <path d="M50 38 V60" {...sw} strokeWidth={8} />
        <circle cx="50" cy="72" r="4.5" fill={N} />
      </g>
    ),
    lock: (
      <g>
        <path d="M28 46 V32 A22 22 0 0 1 72 32 V46" fill="none" {...sw} />
        <rect x="18" y="44" width="64" height="44" rx="8" fill={color} {...sw} />
        <circle cx="50" cy="64" r="6" fill={N} />
        <path d="M50 66 V76" {...sw} />
      </g>
    ),
    palm: (
      <g transform={`rotate(${Math.sin(t * 1.8) * 2.5} 50 90)`}>
        <path d="M46 90 Q50 60 54 34" fill="none" stroke="#8a5a2b" strokeWidth={9} strokeLinecap="round" />
        <path d="M54 34 Q30 18 12 34 M54 34 Q40 6 20 8 M54 34 Q64 8 88 14 M54 34 Q82 24 92 44" fill="none" stroke={COLOR.teal} strokeWidth={8} strokeLinecap="round" />
        <circle cx="52" cy="38" r="6" fill={COLOR.gold} {...sw} strokeWidth={3} />
        <circle cx="60" cy="40" r="5" fill={COLOR.gold} {...sw} strokeWidth={3} />
      </g>
    ),
    coral: (
      <g transform={`translate(0 ${Math.sin(t * 2) * 2})`}>
        <path d="M50 90 V50 M50 66 L28 44 V26 M50 58 L72 38 V18 M28 44 L14 36 M72 38 L88 30" fill="none" stroke={N} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M50 90 V50 M50 66 L28 44 V26 M50 58 L72 38 V18 M28 44 L14 36 M72 38 L88 30" fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ),
    guard: (
      <g transform={`scale(${1 + Math.sin(t * 2.5) * 0.02})`} style={{ transformOrigin: '50px 50px' }}>
        <path d="M50 8 L86 20 V50 C86 72 70 84 50 94 C30 84 14 72 14 50 V20 Z" fill={color} {...sw} />
        <path d="M50 30 L56 44 L71 45 L60 55 L63 70 L50 62 L37 70 L40 55 L29 45 L44 44 Z" fill="#fff" {...sw} strokeWidth={3} />
      </g>
    ),
    hourglass: (
      <g transform={`rotate(${Math.sin(t) * 6} 50 50)`}>
        <path d="M24 10 H76 M24 90 H76 M28 10 C28 40 50 42 50 50 C50 58 28 60 28 90 M72 10 C72 40 50 42 50 50 C50 58 72 60 72 90" fill="none" {...sw} />
        <path d="M34 80 H66 L50 62 Z" fill={color} />
      </g>
    ),
    arrow: (
      <g transform={`translate(0 ${Math.sin(t * 4) * 5})`}>
        <path d="M50 10 V70 M24 48 L50 78 L76 48" fill="none" stroke={N} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M50 10 V70 M24 48 L50 78 L76 48" fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ),
  };
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ overflow: 'visible', filter: 'drop-shadow(0 8px 10px rgba(0,0,0,.45))' }}>
      {body[name]}
    </svg>
  );
};
