import React from 'react';
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { camAt } from './camera';
import { AUDIO_SEC, CAMERA, CFG, COLOR } from './config';
import { H, makeProjector, W } from './projector';
import { TileLayer } from './TileLayer';
import { PlaneLayer } from './overlays/Plane';
import { LockedLayer } from './overlays/Locked';
import { ScreenLayer } from './overlays/Screen';

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const cam = camAt(t, CAMERA);
  const P = makeProjector(cam);
  const g = CFG.grade;
  // পুরো ভিডিওর শেষে ০.৪s ফেড-আউট, শুরুতে সামান্য ফেড-ইন
  const fade = interpolate(frame, [0, 4, durationInFrames - 12, durationInFrames - 1], [1, 0, 0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ background: COLOR.navy, overflow: 'hidden' }}>
      <Audio src={staticFile(CFG.audio)} />
      {/* বেস ম্যাপ + ম্যাপ-সমতলের সব ওভারলে একই 3D প্লেনে */}
      <div style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, transformOrigin: '0 0', transform: P.planeTransform, filter: `brightness(${g.brightness}) contrast(${g.contrast}) saturate(${g.saturate})` }}>
        <TileLayer P={P} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, transformOrigin: '0 0', transform: P.planeTransform }}>
        <PlaneLayer P={P} />
      </div>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, rgba(7,18,31,0) 55%, rgba(7,18,31,${CFG.vignette}) 100%)`, pointerEvents: 'none' }} />
      <LockedLayer P={P} />
      <ScreenLayer />
      <AbsoluteFill style={{ background: '#000', opacity: fade, pointerEvents: 'none' }} />
    </AbsoluteFill>
  );
};
export { W, H, AUDIO_SEC };
