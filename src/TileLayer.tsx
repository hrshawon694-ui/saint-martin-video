import React from 'react';
import { Img } from 'remotion';
import { CFG } from './config';
import { H, W, Projector } from './projector';
import { worldPx } from './math';

/** Esri World Imagery। প্লেনের ভেতরে বসে (প্লেনের transform-ই কাত/ঘোরা দেয়)। */
export const TileLayer: React.FC<{ P: Projector; padTiles?: number }> = ({ P, padTiles = 1 }) => {
  const { cam } = P;
  const zt = Math.max(1, Math.min(CFG.maxTileZoom, Math.round(cam.zoom)));
  const k = Math.pow(2, cam.zoom - zt); // টাইলের পর্দা-আকার = 256*k
  const size = 256 * k;
  const ctr = worldPx(cam.lat, cam.lng, zt);

  // দৃশ্যমান স্ক্রিন-আয়তের ৮ বিন্দু -> ম্যাপ-সমতল -> bbox (পিচ/বেয়ারিং সহ সঠিক)
  const m = 120;
  const pts = [
    [-m, -m], [W / 2, -m], [W + m, -m], [-m, H / 2], [W + m, H / 2], [-m, H + m], [W / 2, H + m], [W + m, H + m],
  ].map(([x, y]) => P.unproject(x, y));
  const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
  const x0 = Math.min(...xs) / k + ctr.x, x1 = Math.max(...xs) / k + ctr.x;
  const y0 = Math.min(...ys) / k + ctr.y, y1 = Math.max(...ys) / k + ctr.y;
  const n = Math.pow(2, zt);
  const tx0 = Math.floor(x0 / 256) - padTiles, tx1 = Math.floor(x1 / 256) + padTiles;
  const ty0 = Math.max(0, Math.floor(y0 / 256) - padTiles), ty1 = Math.min(n - 1, Math.floor(y1 / 256) + padTiles);

  const tiles: React.ReactNode[] = [];
  for (let ty = ty0; ty <= ty1; ty++)
    for (let tx = tx0; tx <= tx1; tx++) {
      const wx = ((tx % n) + n) % n;
      tiles.push(
        <Img
          key={`${zt}/${tx}/${ty}`}
          src={CFG.tileUrl.replace('{z}', String(zt)).replace('{y}', String(ty)).replace('{x}', String(wx))}
          style={{ position: 'absolute', left: (tx * 256 - ctr.x) * k, top: (ty * 256 - ctr.y) * k, width: size + 1, height: size + 1 }}
        />
      );
    }
  return <>{tiles}</>;
};
