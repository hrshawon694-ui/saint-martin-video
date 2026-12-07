export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// গোল্ডেন নিয়ম: ইজিং তিনটির বেশি নয় (+ কাউন্টারের easeOutExpo, spec §9)
export const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOutBack = (t: number) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

const DEG = Math.PI / 180;
export const rad = (d: number) => d * DEG;

/** Web-Mercator: lat/lng -> world pixel at zoom z (256px tiles) */
export function worldPx(lat: number, lng: number, z: number) {
  const n = 256 * Math.pow(2, z);
  const s = Math.sin(clamp(lat, -85.05, 85.05) * DEG);
  return { x: ((lng + 180) / 360) * n, y: (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n };
}

const R_KM = 6371.0088;
export function destination(lat: number, lng: number, bearingDeg: number, km: number): [number, number] {
  const d = km / R_KM, b = rad(bearingDeg), p1 = rad(lat), l1 = rad(lng);
  const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(b));
  const l2 = l1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2));
  return [p2 / DEG, l2 / DEG];
}
export function haversineKm(a: [number, number], b: [number, number]) {
  const dp = rad(b[0] - a[0]), dl = rad(b[1] - a[1]);
  const h = Math.sin(dp / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dl / 2) ** 2;
  return 2 * R_KM * Math.asin(Math.sqrt(h));
}

const BN = '০১২৩৪৫৬৭৮৯';
export const toBn = (s: string | number) => String(s).replace(/\d/g, (d) => BN[+d]);
/** ২,৩৪৫ / ৩,৬০,০০০ (বাংলা অঙ্ক ও বিভাজন) */
export const fmtBn = (n: number, decimals = 0) =>
  toBn(n.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }));
