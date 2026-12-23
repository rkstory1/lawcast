import { loadFont as loadTitle } from '@remotion/google-fonts/InstrumentSerif';
import { loadFont as loadCap } from '@remotion/google-fonts/Poppins';
export const TITLE = loadTitle('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily;
export const CAP = loadCap('normal', { weights: ['500', '600'], subsets: ['latin'] }).fontFamily;
import { loadFont as loadHand } from '@remotion/google-fonts/Caveat';
export const HAND = loadHand('normal', { weights: ['600'], subsets: ['latin'] }).fontFamily;
