import { clamp, easeInOutCubic, haversineKm, lerp } from './math';

export type Cam = { lat: number; lng: number; zoom: number; bearing: number; pitch: number };
export type CamKF = Cam & { t: number; noDip?: boolean };

/**
 * কীফ্রেমের মাঝে easeInOutCubic। দূরের fly-to-তে আগে zoom-out (dip), তারপর zoom-in।
 * হোল্ডেও ধীর ড্রিফট (জুম ±০.০৩, পাশে সামান্য) — ম্যাপ কখনো স্থির নয়।
 */
export function camAt(t: number, kfs: CamKF[]): Cam {
  let a = kfs[0], b = kfs[kfs.length - 1];
  if (t <= a.t) b = a;
  else if (t >= b.t) a = b;
  else for (let i = 0; i < kfs.length - 1; i++) if (t >= kfs[i].t && t <= kfs[i + 1].t) { a = kfs[i]; b = kfs[i + 1]; break; }
  const span = b.t - a.t;
  const p = span > 0 ? easeInOutCubic(clamp((t - a.t) / span)) : 1;
  const km = haversineKm([a.lat, a.lng], [b.lat, b.lng]);
  const dip = b.noDip || a === b ? 0 : clamp(km / 120, 0, 1.3);
  const zoom = lerp(a.zoom, b.zoom, p) - dip * Math.sin(Math.PI * p);
  const drift = 0.03 * Math.sin(t * 0.37);
  const panK = 0.0006 * Math.pow(2, 9 - zoom); // কম জুমে বেশি ডিগ্রি
  return {
    lat: lerp(a.lat, b.lat, p) + panK * Math.sin(t * 0.29),
    lng: lerp(a.lng, b.lng, p) + panK * Math.cos(t * 0.23),
    zoom: zoom + drift,
    bearing: lerp(a.bearing, b.bearing, p),
    pitch: lerp(a.pitch, b.pitch, p),
  };
}
