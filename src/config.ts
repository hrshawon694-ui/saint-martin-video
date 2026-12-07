// =====================================================================
// সব সময়, ক্যামেরা, টেক্সট, রং এখানে। কোডের ভেতরে সংখ্যা হার্ডকোড নেই।
// সময় আসে SRT-এর cue নম্বর থেকে (src/data/cues.json); প্রতিটি উপাদান শব্দের ০.২s আগে।
// ভৌগোলিক বিন্দুগুলো (PLACES) আনুমানিক — প্রিভিউতে স্যাটেলাইটের সঙ্গে মিলিয়ে নিন।
// =====================================================================
import cuesJson from './data/cues.json';
import { destination } from './math';
import type { CamKF } from './camera';
import type { LL, Ov, Dim } from './types';

export const FPS = 30;
export const AUDIO_SEC = 263.471;
export const DURATION = Math.ceil((AUDIO_SEC + 0.8) * FPS); // শেষে ০.৪s ফেড-আউটসহ
export const LEAD = 0.2; // ছবি ভয়েসের ০.২s আগে

export const CFG = {
  tileUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  maxTileZoom: 13,
  grade: { brightness: 0.85, contrast: 1.08, saturate: 0.9 },
  vignette: 0.35,
  audio: 'audio/voice.mp3',
  credit: 'Imagery © Esri · Borders: Natural Earth · Distances & positions approximate · Figures: Banglapedia, ITLOS, Daily Star, Irrawaddy',
};

export const COLOR = {
  teal: '#19E3B1', amber: '#FFB020', red: '#E5252A', blue: '#2F6BFF', gold: '#FFD43B',
  white: '#FFFFFF', navy: '#07121F', violet: '#9B6BFF', pink: '#FF5DA2', sky: '#33C4FF', lime: '#A6E22E',
};

// ---- SRT cue থেকে সময় -----------------------------------------------------
type Cue = { i: number; start: number; end: number; text: string };
const cues = cuesJson as Cue[];
const byI = new Map(cues.map((c) => [c.i, c]));
const used = new Set<number>();
export const cueStart = (n: number) => { used.add(n); return byI.get(n)!.start; };
export const cueEnd = (n: number) => { used.add(n); return byI.get(n)!.end; };
export const usedCues = () => [...used].sort((a, b) => a - b).map((n) => byI.get(n)!);
/** শব্দের ০.২s আগে + অফসেট */
const A = (n: number, off = 0) => +(cueStart(n) - LEAD + off).toFixed(3);
/** শব্দ শেষের কিছু পরে */
const Z = (n: number, off = 0.4) => +(cueEnd(n) + off).toFixed(3);

// ---- স্থান (lat, lng) — আনুমানিক ------------------------------------------
const ISL: LL = [20.627, 92.322];
export const PLACES: Record<string, LL> = {
  island: ISL,       // সেন্ট মার্টিন
  chera: [20.59, 92.333],         // ছেঁড়া দ্বীপ
  teknafTip: destination(ISL[0], ISL[1], 355, 9),   // টেকনাফের মাথা: বলা দূরত্ব ≈৯ কিমি থেকে নির্মিত (প্রিভিউতে উপকূলে সরিয়ে নিন)
  teknafTown: [20.862, 92.298],
  coxs: [21.427, 91.997],
  nafMouth: [20.76, 92.34],
  nafLabel: [20.95, 92.31],
  mmrCoast: destination(ISL[0], ISL[1], 85, 8),     // মিয়ানমারের উপকূল: বলা দূরত্ব ≈৮ কিমি থেকে নির্মিত
  islandN: [20.642, 92.335],
  islandS: [20.58, 92.345],       // ≈৭ কিমি লম্বা রুলার
  bangladeshLabel: [23.6, 90.1],
  myanmarLabel: [21.6, 95.4],
  myanmarLabelNear: [20.95, 92.62],
  rakhine: [19.9, 94.0],
};
export const RIG: LL = destination(...PLACES.island, 225, 50 * 1.852); // ৫০ নটিক্যাল মাইল দক্ষিণ-পশ্চিম
export const NM_KM = 1.852;
const P = PLACES;

// ---- ক্যামেরা কীফ্রেম ------------------------------------------------------
// জুম নির্দেশিকা: দেশ z4–6, অঞ্চল z6–8, শহর z9–12, ছোট এলাকা z15+।
// হাইলাইটের ০.৪–০.৫s আগে ক্যামেরা চলতে শুরু। প্রতিটি দৃশ্য = {পৌঁছানোর সময়, ক্যামেরা, fly-সময়}।
// fly শুরুর আগে আগের দৃশ্যে ধীর push-in (+০.১২ জুম) হয়, তাই হোল্ডেও ম্যাপ নড়ে।
type Scene = { t: number; lat: number; lng: number; zoom: number; bearing?: number; pitch?: number; fly?: number };
const S = (t: number, lat: number, lng: number, zoom: number, bearing = 0, pitch = 0, fly = 1.6): Scene => ({ t, lat, lng, zoom, bearing, pitch, fly });
const SCENES: Scene[] = [
  S(0, 16.5, 89.0, 2.9),                                   // বড় ছবি: মহাদেশ
  S(A(5, 0.9), 20.6, 92.2, 9.4, 0, 10, 3.8),               // দ্বীপে জুম-ইন (হুকের সময়)
  S(A(13, -0.4), 21.8, 91.6, 6.9, -8, 8, 2.0),             // দক্ষিণ-পূর্ব বাংলাদেশ (L1)
  S(A(18, -0.4), 21.1, 92.15, 9.0, -8, 10, 1.4),           // কক্সবাজার–টেকনাফ
  S(A(22, -0.4), 20.88, 92.3, 9.9, -10, 12),               // নাফ ও ওপারে মিয়ানমার
  S(A(25, -0.2), 20.76, 92.34, 10.6, -12, 15),             // নাফের মোহনা
  S(A(31, -0.4), 20.645, 92.322, 11.6, 10, 30, 2.0),       // দ্বীপ
  S(A(40, -0.4), 20.69, 92.345, 10.7, 0, 20),              // দূরত্ব মাপা
  S(A(53, -0.2), 20.74, 92.345, 10.7, -10, 12),            // মোহনা, স্থলসীমান্ত শেষ
  S(A(63, -0.4), 20.7, 92.34, 10.0, 0, 10),                // প্রশ্ন
  S(A(71, -0.4), 20.66, 92.33, 11.1, 8, 12),               // হাজার হাজার বছর আগে + ছেঁড়া দ্বীপ + আরব ব্যবসায়ী
  S(A(98, -0.4), 20.63, 92.325, 10.6, 0, 12),              // ১৯০০ জরিপ
  S(A(115, -0.2), 20.7, 93.0, 6.0, -5, 0, 2.2),            // বার্মা প্রদেশ (অঞ্চল)
  S(A(134, -0.5), 22.4, 90.6, 6.2, 5, 0),                  // ভারত ভাগ, পূর্ব পাকিস্তান
  S(A(145, 0), 20.66, 92.33, 11.0, 0, 20, 2.0),            // ১৯৭৪
  S(A(161, -0.5), 20.2, 92.3, 8.0, 0, 10),                 // আসল টানাটানি সাগর নিয়ে
  S(A(168, -0.5), 20.33, 92.0, 8.7, -8, 15),               // ২০০৮ গ্যাস খোঁজা
  S(A(188, -0.4), 20.55, 92.3, 8.5, 0, 10),                // হামবুর্গ মামলা
  S(A(205, -0.5), 20.63, 92.32, 9.2, 0, 15),               // যুক্তি + রায়ের দিন
  S(A(214, -1.0), 20.63, 92.322, 10.4, 12, 20),            // ১২ নটিক্যাল মাইল
  S(A(222, -0.5), 20.4, 92.0, 8.0, 0, 10),                 // গভীর সাগর
  S(A(234, -0.5), 19.9, 91.6, 6.9, 10, 0),                 // ২০০ নটিক্যাল মাইল
  S(A(242, -0.5), 20.2, 92.0, 7.6, 0, 0, 2.0),             // বড় সাগরের লড়াই
  S(A(251, -0.5), 20.9, 93.2, 7.2, -10, 5),                // ২০১৮ মিয়ানমারের মানচিত্র
  S(A(268, -0.5), 20.63, 92.32, 10.5, 12, 20),             // ২০১৯ সীমান্তরক্ষী
  S(A(279, -0.5), 20.63, 92.322, 11.8, 0, 30),             // প্রবাল দ্বীপ
  S(A(293, -0.5), 20.595, 92.333, 12.4, 10, 30),           // ছেঁড়া দ্বীপ
  S(A(299, 0), 20.55, 92.335, 11.9, 10, 30, 3.0),          // দক্ষিণে আর মাটি নেই
  S(AUDIO_SEC + 0.4, 16.5, 89.0, 2.9, 0, 0, 14.8),         // লুপ: প্রথম শটে ফেরা (প্রশ্নে ফেরার সময় থেকে ধীরে)
];
export const CAMERA: CamKF[] = (() => {
  const out: CamKF[] = [];
  SCENES.forEach((s, i) => {
    if (i > 0) {
      const p = SCENES[i - 1];
      const leave = Math.max(p.t + 0.3, s.t - (s.fly ?? 1.6));
      out.push({ t: leave, lat: p.lat, lng: p.lng, zoom: p.zoom + (i === SCENES.length - 1 ? 0 : 0.12), bearing: p.bearing ?? 0, pitch: p.pitch ?? 0, noDip: true });
    }
    out.push({ t: s.t, lat: s.lat, lng: s.lng, zoom: s.zoom, bearing: s.bearing ?? 0, pitch: s.pitch ?? 0 });
  });
  return out;
})();

// ---- ডিম (L1-এর আশপাশ ডিম হয়) -------------------------------------------
export const DIMS: Dim[] = [];

// ---- উপাদান তালিকা ----------------------------------------------------------
export const OVERLAYS: Ov[] = [
  // ───── হুক (০–৫s)
  { k: 'title', t0: 0.0, t1: A(5, 0.15), l1: 'মিয়ানমারের এত কাছে', l2: 'তবু বাংলাদেশের?' },
  { k: 'pulse', t0: A(4, 0.4), t1: A(11), at: P.island, color: COLOR.teal, pin: true },
  { k: 'ruler', t0: A(5, 0.2), t1: Z(5, 3.4), a: P.island, b: P.mmrCoast, color: COLOR.amber, label: 'প্রায় ৮ কিমি', src: 'Banglapedia' },
  { k: 'burst', t0: A(12, 0.1), t1: A(12, 1.9), glyph: '?', count: 4 },

  // ───── ম্যাপে খোঁজা (৯–২৪s): বাংলাদেশ L1, মিয়ানমার দ্বিতীয় দেশ (অ্যাম্বার)
  { k: 'region', t0: 9.6, t1: A(58), country: 'BGD', color: COLOR.teal, draw: true, name: 'বাংলাদেশ', nameAt: P.bangladeshLabel, nameSize: 150, nameRot: -8, nameZoom: 6.9 },
  { k: 'pill', t0: A(18), t1: Z(18, 1.8), at: P.coxs, text: 'কক্সবাজার', color: COLOR.teal, dx: 150, dy: -120 },
  { k: 'pill', t0: A(20), t1: Z(20, 1.9), at: P.teknafTown, text: 'টেকনাফ', color: COLOR.teal, dx: 200, dy: 60 },
  { k: 'pill', t0: A(22), t1: Z(22, 1.4), at: P.nafLabel, text: 'নাফ নদী', color: COLOR.sky, dx: -220, dy: -80 },
  { k: 'region', t0: A(24, -0.3), t1: A(58), country: 'MMR', color: COLOR.amber, draw: true, name: 'মিয়ানমার', nameAt: P.myanmarLabelNear, nameSize: 95, nameRot: 8, nameZoom: 9.9 },

  // ───── নাফের মোহনা → দ্বীপ (১৮–৩০s)
  { k: 'pill', t0: A(25), t1: Z(26, 0.6), at: P.nafMouth, text: 'নাফের মোহনা', color: COLOR.sky, dx: -240, dy: -150 },
  { k: 'pulse', t0: A(31), t1: A(70), at: P.island, color: COLOR.teal, pin: true },
  { k: 'pill', t0: A(31, 0.1), t1: A(53), at: P.island, text: 'সেন্ট মার্টিন', color: COLOR.teal, dx: -250, dy: 140 },
  { k: 'ruler', t0: A(33), t1: Z(34, 2.4), a: P.islandN, b: P.islandS, color: COLOR.gold, label: 'প্রায় ৭ কিমি', src: 'Banglapedia' },
  { k: 'counter', t0: A(37), t1: Z(38, 0.7), value: 3.5, decimals: 1, prefix: 'প্রায় ', unit: 'মিটার (সমুদ্রতল থেকে)', label: 'উচ্চতা', src: 'সূত্র: Banglapedia', zone: 'top' },

  // ───── দূরত্ব মাপা (৩০–৪০s)
  { k: 'ruler', t0: A(42), t1: Z(44, 1.0), a: P.teknafTip, b: P.island, color: COLOR.teal, label: 'প্রায় ৯ কিমি', src: 'Wikipedia' },
  { k: 'ruler', t0: A(45), t1: Z(48, 2.6), a: P.island, b: P.mmrCoast, color: COLOR.amber, label: 'প্রায় ৮ কিমি', labelDy: 70, src: 'Banglapedia' },
  { k: 'icon', t0: A(51), t1: Z(52, 1.6), icon: 'arrow', label: 'প্রায় সমান', color: COLOR.gold, zone: 'top' },

  // ───── মোহনা ও প্রশ্ন (৪০–৫৫s)
  { k: 'pulse', t0: A(53), t1: Z(56, 0.4), at: P.nafMouth, color: COLOR.sky },
  { k: 'pill', t0: A(55, 0.1), t1: Z(56, 0.6), at: P.nafMouth, text: 'স্থলসীমান্ত শেষ', color: COLOR.white, dx: -230, dy: -150 },
  { k: 'icon', t0: A(57), t1: Z(58, 0.6), icon: 'court', label: 'আন্তর্জাতিক আদালত', color: COLOR.gold, zone: 'top' },
  { k: 'burst', t0: A(63), t1: A(63, 1.9), glyph: '?', count: 4 },
  { k: 'bigText', t0: A(67, -0.1), t1: A(68, 0.1), text: 'না!', color: COLOR.gold, zone: 'mid', size: 220, mode: 'char' },
  { k: 'icon', t0: A(69), t1: Z(69, 0.5), icon: 'clock', label: 'ইতিহাস', color: COLOR.gold, zone: 'top' },
  { k: 'icon', t0: A(70), t1: Z(70, 1.6), icon: 'court', label: 'আইন', color: COLOR.gold, zone: 'mid' },

  // ───── হাজার হাজার বছর আগে (৫৫–৬৭s)
  { k: 'dateTag', t0: A(71), t1: Z(72, 0.8), text: 'হাজার হাজার বছর আগে' },
  { k: 'line', t0: A(73, 0.2), t1: A(80, 1.0), pts: [[P.teknafTip[0], P.teknafTip[1]], [20.68, 92.32], [20.645, 92.323]], style: 'dashed', color: COLOR.teal, dur: 2.2, width: 7 },
  { k: 'pill', t0: A(82), t1: Z(84, 0.4), at: P.island, text: 'টেকনাফেরই ছেঁড়া টুকরো', color: COLOR.teal, dx: -260, dy: 150 },
  { k: 'pulse', t0: A(85), t1: A(100), at: P.chera, color: COLOR.sky, pin: true },
  { k: 'pill', t0: A(85, 0.1), t1: Z(86, 0.8), at: P.chera, text: 'ছেঁড়া দ্বীপ', color: COLOR.sky, dx: 210, dy: 80 },

  // ───── আঠারো শতক (৬৭–৭৬s)
  { k: 'dateTag', t0: A(86, 0.0), t1: Z(87, 0.4), text: '১৮ শতক' },
  { k: 'icon', t0: A(88), t1: Z(89, 0.9), icon: 'dhow', label: 'আরব ব্যবসায়ী', color: COLOR.white, zone: 'top' },
  { k: 'bigText', t0: A(92, 0.0), t1: Z(92, 0.6), text: 'জাজিরা', color: COLOR.gold, zone: 'mid', size: 120, mode: 'char' },
  { k: 'icon', t0: A(94), t1: A(94, 3.3), icon: 'palm', label: 'নারিকেল জিঞ্জিরা', color: COLOR.gold, zone: 'top' },

  // ───── ১৯০০ (৭৬–৯০s)
  { k: 'dateTag', t0: A(98), t1: Z(100, 1.4), text: '১৯০০' },
  { k: 'icon', t0: A(103), t1: A(103, 3.4), icon: 'boat', label: 'বাঙালি ও রাখাইন জেলে', color: COLOR.white, zone: 'top' },
  { k: 'card', t0: A(110), t1: A(110, 3.4), title: 'নামের উৎস (রিপোর্ট অনুযায়ী)', body: 'চট্টগ্রামের তখনকার ডেপুটি কমিশনার মার্টিন', color: COLOR.gold, zone: 'bot' },

  // ───── ১৯৩৭ (৯০–১০৫s): বার্মা, রাখাইন, ভাগ
  { k: 'pill', t0: A(117), t1: Z(118, 1.0), at: P.myanmarLabel, text: 'বার্মা (আজকের মিয়ানমার)', color: COLOR.amber, dx: -120, dy: 140 },
  { k: 'pill', t0: A(122), t1: Z(123, 1.2), at: P.rakhine, text: 'রাখাইন', color: COLOR.amber, dx: -190, dy: 40 },
  { k: 'calendar', t0: A(125, -0.1), t1: Z(126, 2.4), day: 1, month: 'এপ্রিল', year: 1937, prev: { day: 31, month: 'মার্চ' } },
  { k: 'card', t0: A(130), t1: A(130, 3.0), title: 'বাংলাদেশ সরকারের ভাষ্য', body: 'ভাগের পরও সেন্ট মার্টিন ভারতের দিকেই থাকে', color: COLOR.teal, zone: 'bot' },

  // ───── ১৯৪৭, ১৯৭১ (১০৫–১১৩s)
  { k: 'dateTag', t0: A(134), t1: Z(135, 0.9), text: '১৯৪৭' },
  { k: 'pill', t0: A(137), t1: Z(138, 0.6), at: [23.4, 90.4], text: 'পূর্ব পাকিস্তান', color: COLOR.violet, dx: 0, dy: -150 },
  { k: 'dateTag', t0: A(139), t1: Z(140, 0.5), text: '১৯৭১' },
  { k: 'region', t0: A(141, 0), t1: A(144, 0.3), country: 'BGD', color: COLOR.teal, draw: false },

  // ───── ১৯৭৪ (১১৩–১২৭s)
  { k: 'dateTag', t0: A(144), t1: Z(146, 0.4), text: '১৯৭৪' },
  { k: 'ruler', t0: A(148), t1: A(160, 0.8), a: P.island, b: P.mmrCoast, color: COLOR.white, label: 'ঠিক মাঝখান', labelDy: -80 },
  { k: 'pulse', t0: A(151), t1: A(160, 0.8), at: [(P.island[0] + P.mmrCoast[0]) / 2, (P.island[1] + P.mmrCoast[1]) / 2], color: COLOR.white },
  { k: 'card', t0: A(152), t1: A(152, 3.0), title: 'বাংলাদেশের ভাষ্য', body: 'মিয়ানমার দ্বীপকে বাংলাদেশের বলেই মেনেছে', color: COLOR.teal, zone: 'bot' },
  { k: 'card', t0: A(157), t1: A(157, 3.0), title: 'আদালতের মত', body: 'ওটা আইনত বাধ্যতামূলক চুক্তি ছিল না', color: COLOR.sky, zone: 'bot', icon: 'court' },

  // ───── আসল টানাটানি: সাগর ও তেল-গ্যাস (১২৭–১৩৩s)
  { k: 'spotlight', t0: A(161), t1: A(161, 3.8), at: P.island, km: 40 },
  { k: 'bigText', t0: A(163, -0.2), t1: A(165, 0.1), text: 'সাগর', color: COLOR.gold, zone: 'mid', size: 150, mode: 'char' },
  { k: 'icon', t0: A(166, 0.2), t1: Z(167, 1.2), icon: 'drop', label: 'তেল-গ্যাস', color: COLOR.gold, zone: 'top' },

  // ───── ২০০৮ (১৩৩–১৪৮s)
  { k: 'dateTag', t0: A(168, 0.2), t1: Z(169, 0.6), text: 'নভেম্বর ২০০৮' },
  { k: 'line', t0: A(170), t1: Z(172, 6.0), pts: [P.island, RIG], style: 'dotted', color: COLOR.white, dur: 2.0, head: true },
  { k: 'pulse', t0: A(171, 0.8), t1: Z(176, 0.5), at: RIG, color: COLOR.gold, pin: true },
  { k: 'counter', t0: A(171, 0.2), t1: A(171, 3.1), value: 50, prefix: 'প্রায় ', unit: 'নটিক্যাল মাইল (দক্ষিণ-পশ্চিমে)', src: 'সূত্র: Daily Star, World Oil', color: COLOR.gold, zone: 'top' },
  { k: 'icon', t0: A(174), t1: A(174, 2.9), icon: 'rig', label: 'দক্ষিণ কোরীয় কোম্পানি', color: COLOR.gold, at: RIG, size: 130 },
  { k: 'icon', t0: A(177), t1: A(177, 2.6), icon: 'ship', label: 'মিয়ানমারের ২টি যুদ্ধজাহাজ', color: COLOR.amber, zone: 'top', size: 140 },
  { k: 'icon', t0: A(180, 0.7), t1: A(180, 3.4), icon: 'ship', label: 'বাংলাদেশের নৌবাহিনী', color: COLOR.teal, zone: 'top', size: 140 },
  { k: 'icon', t0: A(184), t1: A(184, 2.0), icon: 'arrow', label: 'যন্ত্রপাতি সরিয়ে নেয়', color: COLOR.gold, zone: 'top' },

  // ───── মামলা (১৪৮–১৬৩s)
  { k: 'card', t0: A(188), t1: A(188, 3.0), title: 'হামবুর্গ, জার্মানি', body: 'আন্তর্জাতিক সমুদ্র আইন ট্রাইব্যুনাল', color: COLOR.sky, zone: 'bot', icon: 'court' },
  { k: 'counter', t0: A(191, 0.3), t1: A(191, 3.0), value: 2, suffix: '+', unit: 'বছর ধরে মামলা', src: 'সূত্র: ITLOS', color: COLOR.gold, zone: 'top' },
  { k: 'burst', t0: A(193), t1: A(193, 1.9), glyph: '?' },
  { k: 'bars', t0: A(202, -0.5), t1: A(204, 0.6), title: 'দ্বীপের চারপাশে সাগর', unit: 'নটিক্যাল মাইল', a: { label: 'বাংলাদেশের দাবি', value: 12, color: COLOR.teal }, b: { label: 'মিয়ানমারের যুক্তি: অর্ধেক', value: 6, color: COLOR.amber }, src: 'সূত্র: bdnews24, Financial Express', zone: 'bot' },

  // ───── রায় (১৬২–১৮০s)
  { k: 'calendar', t0: A(205, -0.1), t1: Z(207, 0.2), day: 14, month: 'মার্চ', year: 2012, prev: { day: 13, month: 'মার্চ' } },
  { k: 'circle', t0: A(215), t1: A(222, 0.2), at: P.island, km: 12 * NM_KM, color: COLOR.white, width: 6 },
  { k: 'counter', t0: A(215, 0.1), t1: A(215, 3.0), value: 12, unit: 'নটিক্যাল মাইল', src: 'সূত্র: ITLOS প্রেস রিলিজ', color: COLOR.gold, zone: 'top' },
  { k: 'bars', t0: A(217, 0.5), t1: Z(221, 1.0), title: 'দ্বীপ থেকে দূরত্ব', unit: 'কিমি', a: { label: 'টেকনাফ → দ্বীপ', value: 9, color: COLOR.sky }, b: { label: 'রায়ে দ্বীপের চারপাশে ≈', value: 22.2, color: COLOR.teal }, src: 'সূত্র: ১২ নটিক্যাল মাইল = ২২.২ কিমি (গণনা)', zone: 'bot' },

  // ───── গভীর সাগর (১৭৭–১৯৫s)
  { k: 'icon', t0: A(225), t1: A(225, 2.8), icon: 'lock', label: 'বাড়তি সুবিধা নয়', color: COLOR.gold, zone: 'top' },
  { k: 'icon', t0: A(229), t1: A(229, 2.8), icon: 'lock', label: 'সাগরের পথ আটকে যেত', color: COLOR.amber, zone: 'top' },
  { k: 'counter', t0: A(234), t1: A(234, 3.0), value: 200, unit: 'নটিক্যাল মাইল (ঢাকার ভাষ্য)', label: 'অর্থনৈতিক অঞ্চল', src: 'সূত্র: Dawn, Financial Express', color: COLOR.gold, zone: 'top' },
  { k: 'split', t0: A(238, 0.2), t1: A(238, 3.0), left: { title: 'বাংলাদেশ', body: 'অর্থনৈতিক অঞ্চল পেয়েছে (ঢাকার ভাষ্য)', color: COLOR.teal }, right: { title: 'মিয়ানমার', body: 'কিছু গুরুত্বপূর্ণ প্রশ্নে জিতেছে', color: COLOR.amber }, zone: 'bot' },
  { k: 'bigText', t0: A(242, 0.2), t1: Z(245, 1.2), text: 'বড় সাগরের লড়াই', color: COLOR.gold, zone: 'mid', size: 118, mode: 'word' },

  // ───── ২০১৮ (১৯৯–২১৭s)
  { k: 'burst', t0: A(246), t1: A(246, 1.9), glyph: '!' },
  { k: 'dateTag', t0: A(249), t1: Z(250, 0.6), text: 'অক্টোবর ২০১৮' },
  { k: 'card', t0: A(253), t1: Z(256, 0.2), title: 'মিয়ানমারের সরকারি ওয়েবসাইট', body: 'মানচিত্রে বাংলাদেশ কালো রঙে', color: COLOR.white, zone: 'bot' },
  { k: 'card', t0: A(257), t1: A(257, 3.0), title: 'একই মানচিত্রে', body: 'সেন্ট মার্টিন রাখাইনের রঙে', color: COLOR.amber, zone: 'bot' },
  { k: 'icon', t0: A(260), t1: A(260, 2.8), icon: 'warning', label: 'রাষ্ট্রদূত তলব', color: COLOR.gold, zone: 'top' },
  { k: 'card', t0: A(264), t1: A(264, 3.0), title: 'বাংলাদেশি কর্মকর্তাদের ভাষ্য', body: 'রাষ্ট্রদূত এটাকে ভুল বলে মেনে নেন', color: COLOR.teal, zone: 'bot' },

  // ───── ২০১৯ (২১৭–২২৭s)
  { k: 'dateTag', t0: A(267), t1: Z(268, 0.8), text: '২০১৯' },
  { k: 'dateTag', t0: A(270, 0.3), t1: Z(270, 0.9), text: 'এপ্রিল ২০১৯' },
  { k: 'icon', t0: A(272), t1: A(272, 2.8), icon: 'guard', label: 'সীমান্তরক্ষী বাহিনী', color: COLOR.teal, at: P.island, size: 130 },
  { k: 'counter', t0: A(275), t1: A(275, 3.0), value: 22, unit: 'বছর পর এই প্রথম', src: 'সূত্র: Irrawaddy', color: COLOR.gold, zone: 'top' },

  // ───── দ্বীপের পরিচয় (২২৭–২৪০s)
  { k: 'icon', t0: A(279), t1: A(279, 3.0), icon: 'coral', label: 'একমাত্র প্রবাল দ্বীপ', color: COLOR.teal, zone: 'top' },
  { k: 'counter', t0: A(285), t1: A(285, 3.0), value: 7000, prefix: 'প্রায় ', unit: 'জন স্থায়ী বাসিন্দা', label: 'বাংলাদেশের দাবি, ২০১২', src: 'সূত্র: ITLOS/CNA', color: COLOR.gold, zone: 'top' },
  { k: 'counter', t0: A(290, 0.2), t1: A(290, 3.0), value: 360000, suffix: '+', unit: 'পর্যটক প্রতি বছর', label: 'বাংলাদেশের হিসাব, ২০১২', src: 'সূত্র: ITLOS/CNA', color: COLOR.gold, zone: 'top' },
  { k: 'pulse', t0: A(293), t1: A(305), at: P.chera, color: COLOR.sky, pin: true },
  { k: 'pill', t0: A(293, 0.1), t1: A(299, 0.2), at: P.chera, text: 'ছেঁড়া দ্বীপ', color: COLOR.sky, dx: 200, dy: -120 },
  { k: 'icon', t0: A(297), t1: A(299, 1.0), icon: 'arrow', label: 'সবচেয়ে দক্ষিণের বিন্দু', color: COLOR.gold, zone: 'top' },

  // ───── শেষ (২৪৯–২৬৪s)
  { k: 'burst', t0: A(304), t1: A(304, 1.9), glyph: '?' },
  { k: 'chip', t0: A(312), t1: AUDIO_SEC - 0.4, text: '১৯৩৭-এর ভাগ', color: COLOR.teal, index: 0 },
  { k: 'chip', t0: A(313), t1: AUDIO_SEC - 0.4, text: '১৯৭৪-এর আলোচনা', color: COLOR.sky, index: 1 },
  { k: 'chip', t0: A(315), t1: AUDIO_SEC - 0.4, text: 'আন্তর্জাতিক রায়', color: COLOR.violet, index: 2 },
  { k: 'bigText', t0: A(317), t1: AUDIO_SEC + 0.2, text: 'কাছে থাকলেই ঠিকানা বদলায় না', color: COLOR.gold, zone: 'mid', size: 112, mode: 'word' },
  { k: 'cta', t0: AUDIO_SEC - 0.2, t1: AUDIO_SEC + 0.45, text: 'সাবস্ক্রাইব করুন' },
];
