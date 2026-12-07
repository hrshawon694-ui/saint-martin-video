import { loadFont as loadHind } from '@remotion/google-fonts/HindSiliguri';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';

export const HIND = loadHind('normal', { weights: ['500', '700'], subsets: ['bengali', 'latin'] }).fontFamily;
export const INTER = loadInter('normal', { weights: ['500', '800'], subsets: ['latin'] }).fontFamily;
