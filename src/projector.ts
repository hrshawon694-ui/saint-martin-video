import type { Cam } from './camera';
import { rad, worldPx } from './math';

export const W = 1080;
export const H = 1920;
export const PERSP = 3000;

export type Projector = ReturnType<typeof makeProjector>;

/**
 * একটাই প্রজেক্টর: বেস ম্যাপের CSS 3D transform-এর হুবহু গণিত।
 *  plane(lat,lng)   -> ম্যাপ-সমতলের পিক্সেল (ক্যামেরা কেন্দ্র = 0,0) — SVG/ground-plane টেক্সটের জন্য
 *  project(lat,lng) -> স্ক্রিন পিক্সেল + স্কেল — সোজা (upright) কলআউট/পিলের জন্য
 */
export function makeProjector(cam: Cam) {
  const c = worldPx(cam.lat, cam.lng, cam.zoom);
  const th = rad(-cam.bearing), ph = rad(cam.pitch);
  const cT = Math.cos(th), sT = Math.sin(th), cP = Math.cos(ph), sP = Math.sin(ph);

  const plane = (lat: number, lng: number) => {
    const p = worldPx(lat, lng, cam.zoom);
    return { x: p.x - c.x, y: p.y - c.y };
  };
  const toScreen = (x: number, y: number) => {
    const x1 = x * cT - y * sT, y1 = x * sT + y * cT;
    const z = y1 * sP;
    const s = PERSP / (PERSP - z);
    return { x: W / 2 + x1 * s, y: H / 2 + y1 * cP * s, s };
  };
  const project = (lat: number, lng: number) => {
    const p = plane(lat, lng);
    return toScreen(p.x, p.y);
  };
  /** স্ক্রিন বিন্দু -> ম্যাপ-সমতল (টাইল রেঞ্জ বের করতে) */
  const unproject = (sx: number, sy: number) => {
    const dx = sx - W / 2, dy = sy - H / 2;
    const y1 = (dy * PERSP) / (PERSP * cP + dy * sP);
    const s = PERSP / (PERSP - y1 * sP);
    const x1 = dx / s;
    return { x: x1 * cT + y1 * sT, y: -x1 * sT + y1 * cT };
  };
  const planeTransform = `translate(${W / 2}px, ${H / 2}px) perspective(${PERSP}px) rotateX(${cam.pitch}deg) rotateZ(${-cam.bearing}deg)`;
  /** প্লেনের ওপর বসা টেক্সট/আইটেমকে সোজা করতে ঘোরানোর কোণ নয়; ground-plane টেক্সটের জন্য প্লেনেই রাখি */
  const metersToPx = (m: number) => m / (156543.03392 * Math.cos(rad(cam.lat)) / Math.pow(2, cam.zoom));
  return { cam, c, plane, toScreen, project, unproject, planeTransform, metersToPx };
}
