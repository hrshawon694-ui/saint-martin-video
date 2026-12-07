export type LL = [number, number]; // [lat, lng]
export type Zone = 'top' | 'mid' | 'bot';
export type IconName =
  | 'ship' | 'dhow' | 'boat' | 'drop' | 'rig' | 'court' | 'clock' | 'warning'
  | 'lock' | 'palm' | 'coral' | 'guard' | 'hourglass' | 'arrow';

type Base = { t0: number; t1: number; note?: string };

export type Ov = Base &
  (
    | { k: 'region'; country: 'BGD' | 'MMR'; color: string; draw?: boolean; name?: string; nameAt?: LL; nameSize?: number; nameRot?: number; nameZoom?: number }
    | { k: 'pill'; at: LL; text: string; color: string; dx?: number; dy?: number }
    | { k: 'pulse'; at: LL; color: string; pin?: boolean }
    | { k: 'line'; pts: LL[]; style: 'solid' | 'dotted' | 'dashed'; color: string; dur?: number; head?: boolean; width?: number }
    | { k: 'ruler'; a: LL; b: LL; color: string; label: string; src?: string; labelDy?: number }
    | { k: 'circle'; at: LL; km: number; color: string; width?: number }
    | { k: 'groundText'; at: LL; text: string; color: string; size: number; refZoom: number; rot?: number; mode: 'char' | 'word' }
    | { k: 'spotlight'; at: LL; km: number }
    | { k: 'title'; l1: string; l2: string }
    | { k: 'bigText'; text: string; color: string; zone: Zone; size?: number; mode: 'char' | 'word' }
    | { k: 'counter'; value: number; decimals?: number; prefix?: string; suffix?: string; unit: string; label?: string; src?: string; color?: string; zone: Zone }
    | { k: 'icon'; icon: IconName; label: string; sub?: string; color?: string; at?: LL; zone?: Zone; size?: number }
    | { k: 'dateTag'; text: string }
    | { k: 'calendar'; day: number; month: string; year: number; prev: { day: number; month: string }; zone?: Zone }
    | { k: 'card'; title: string; body: string; color: string; zone: Zone; icon?: IconName }
    | { k: 'split'; left: { title: string; body: string; color: string }; right: { title: string; body: string; color: string }; zone: Zone }
    | { k: 'bars'; title: string; unit: string; a: { label: string; value: number; color: string }; b: { label: string; value: number; color: string }; src?: string; zone: Zone }
    | { k: 'burst'; glyph: '?' | '!'; at?: LL; count?: number }
    | { k: 'chip'; text: string; color: string; index: number }
    | { k: 'cta'; text: string }
  );

export type Dim = { t0: number; t1: number; alpha: number };
