// Acting: faces, talking, walking, sitting, gestures. All return pose numbers; spread them into a pose.
// Hands are measured from the feet: x to the right, y up is negative. Shoulder height is about -480, belt -335, chin -540.
import { E, P, clamp, frac, kfPose, lerp, noise, rnd } from './core';
import { PARTS } from './time';

const FACES: Record<string, P> = {
  neutral: { smile: 0.1, browUp: 0, browIn: 0, lids: 0.14, wide: 1, open: 0, round: 0 },
  warm: { smile: 0.5, browUp: 2, browIn: 0, lids: 0.18, wide: 1, blush: 0.5 },
  happy: { smile: 0.95, browUp: 5, browIn: 0, lids: 0.1, wide: 1.02, open: 0.35, blush: 0.6 },
  sly: { smile: 0.5, browUp: 2, browIn: -4, lids: 0.38, wide: 0.96 },
  proud: { smile: 0.6, browUp: 4, browIn: -1, lids: 0.3, wide: 1 },
  stern: { smile: -0.4, browUp: -2, browIn: -8, lids: 0.2, wide: 1 },
  worried: { smile: -0.45, browUp: 3, browIn: 10, lids: 0.2, wide: 1.06, lip: 0.35 },
  sad: { smile: -0.55, browUp: 0, browIn: 11, lids: 0.4, wide: 1, eyeY: 0.35, lip: 0.75, blush: 0.2 },
  doubtful: { smile: -0.22, browUp: 1, browIn: 4, browSk: 5, lids: 0.3, wide: 1, lip: 0.4, skew: 0.7 },
  thinking: { smile: 0.02, browUp: 1, browIn: -2, browSk: 3, lids: 0.28, wide: 1, lip: 0.3, skew: -0.4 },
  shocked: { smile: -0.15, browUp: 12, browIn: 4, lids: 0, wide: 1.3, pupil: 0.72, open: 0.5, round: 0.6 },
  curious: { smile: 0.22, browUp: 6, browIn: 1, lids: 0.06, wide: 1.08 },
  bored: { smile: -0.12, browUp: 1, browIn: 0, lids: 0.45, wide: 0.96 },
};
/** every face starts from the same rest values, so one face never leaks into the next. lip = lower lip pushed up (0..1),
    browSk = one brow higher than the other, skew = one corner of the mouth higher */
export const EMO = Object.fromEntries(Object.entries(FACES).map(([k, v]) => [k, { lip: 0, browSk: 0, skew: 0, ...v }])) as Record<string, P>;

const WORDS = PARTS.flatMap((p) => p.words);
/** mouth that speaks the narrator's words: use it for a character whose line is being told */
export const say = (sec: number): P => {
  const w = WORDS.find((q) => sec >= q.s - 0.02 && sec < q.e); if (!w) return { open: 0.04 };
  const syl = Math.max(1, Math.round(w.w.replace(/e$/, '').replace(/[^aeiouy]+/g, ' ').trim().split(' ').length)), u = clamp((sec - w.s) / Math.max(0.1, w.e - w.s));
  const o = Math.abs(Math.sin(u * Math.PI * syl)); return { open: 0.1 + 0.62 * o, round: /[ouw]/.test(w.w) ? 0.45 * o : 0.05 };
};
/** mouth that chats on its own (people talking under the story) */
export const chat = (f: number, seed = 1, k = 1): P => { const on = noise(f / 26, seed + 3) > -0.55 ? 1 : 0, o = Math.abs(Math.sin(f / 2.55 + seed) * Math.sin(f / 4.3 + seed * 2)); return { open: (0.06 + 0.62 * o * on) * k, round: 0.35 * rnd(Math.floor(f / 5) + seed) * on }; };

/** Walk cycle. cps = full cycles (two steps) a second, dir 1 = to the right. Move the person by dx: planted feet do not slide. */
export function walk(frame: number, { cps = 0.95, stride = 118, dir = 1, phase = 0, arms = true, yaw = 62 }: { cps?: number; stride?: number; dir?: number; phase?: number; arms?: boolean; yaw?: number } = {}) {
  const c = (frame / 30) * cps + phase, ST = 0.6;
  const foot = (o: number) => { const u = frac(c + o); if (u < ST) return { x: stride * (0.5 - u / ST), y: 0 }; const v = (u - ST) / (1 - ST); return { x: stride * (-0.5 + E.soft(v)), y: -Math.sin(Math.PI * v) * 34 }; };
  const a = foot(0), b = foot(0.5), sw = Math.cos(c * Math.PI * 2);
  const pose: P = { body: yaw * dir, yaw: yaw * 0.85 * dir, lean: 3 * dir, hipY: 8 - Math.abs(Math.sin(c * Math.PI * 2)) * 9, lfx: -6 + a.x * dir, lfy: a.y, rfx: 6 + b.x * dir, rfy: b.y, headY: Math.abs(Math.cos(c * Math.PI * 2)) * 2.4 };
  if (arms) Object.assign(pose, { lhx: -26 - sw * 66 * dir, lhy: -268 - Math.max(0, -sw) * 22, rhx: 26 + sw * 66 * dir, rhy: -268 - Math.max(0, sw) * 22 });
  return { pose, dx: (c - phase) * (stride / ST) * dir };
}
/** walking straight toward us (dir 1) or away (dir -1) */
export const walkZ = (f: number, dir = 1, cps = 0.95, phase = 0): P => { const c = (f / 30) * cps + phase, s = Math.sin(c * Math.PI * 2); return { body: dir > 0 ? 4 : 180, yaw: dir > 0 ? 3 : 180, hipY: 6 - Math.abs(s) * 9, hipX: s * 5, lfy: -Math.max(0, s) * 30, rfy: -Math.max(0, -s) * 30, lhx: -82, rhx: 82, lhy: -262 - Math.max(0, -s) * 34, rhy: -262 - Math.max(0, s) * 34, lean: s * 1.4 }; };
/** sitting on something `h` high, turned to dir */
export const sit = (dir = 1, h = 160, yaw = 52): P => ({ hipY: 318 - h, body: yaw * dir, yaw: yaw * 0.8 * dir, lfx: dir > 0 ? 66 : -112, rfx: dir > 0 ? 112 : -66, lean: 3 * dir, lhx: dir > 0 ? 34 : -66, rhx: dir > 0 ? 66 : -34, lhy: -h - 44, rhy: -h - 46 });

// Gestures: named arm positions.
export const G: Record<string, P> = {
  rest: { lhx: -86, lhy: -262, rhx: 86, rhy: -262 }, clasp: { lhx: -12, lhy: -338, rhx: 14, rhy: -332 }, hips: { lhx: -72, lhy: -344, rhx: 72, rhy: -344, lw: -38, rw: 38 },
  chin: { rhx: 26, rhy: -512 }, chest: { rhx: 10, rhy: -430 }, open: { lhx: -140, lhy: -400, rhx: 140, rhy: -400 }, shrug: { lhx: -140, lhy: -410, rhx: 140, rhy: -410, shrug: 1.4 },
  pointR: { rhx: 196, rhy: -455 }, pointL: { lhx: -196, lhy: -455 }, up: { rhx: 96, rhy: -640 }, head: { rhx: 62, rhy: -640 }, fold: { lhx: 6, lhy: -392, rhx: -8, rhy: -404 }, call: { lhx: -46, lhy: -548, rhx: 46, rhy: -548 },
};
// Poses that go wrong when made by hand. dir 1 = the person faces right, -1 = left. Each uses the NEAR arm (facing right that is
// the left hand, lhx): the far arm goes behind the body once `body` passes about 15 degrees. Spread them last, after the face.
const near = (dir: number, x: number, y: number, w?: number): P => (dir > 0 ? { lhx: x, lhy: y, ...(w === undefined ? {} : { lw: w }) } : { rhx: -x, rhy: y, ...(w === undefined ? {} : { rw: -w }) });
/** carrying a thing in front of the chest. w = its width, y = its foot. Draw it as a child of the person at x 0, foot at y; hands flat */
export const carry = (dir = 1, w = 100, y = -334): P => ({ body: 12 * dir, yaw: 24 * dir, lhx: -w * 0.5 - 14, rhx: w * 0.5 + 14, lhy: y - 32, rhy: y - 32 });
/** a cough, a gasp, a yawn: hand in front of the mouth (fist or flat) */
export const toMouth = (dir = 1): P => ({ body: 14 * dir, yaw: 20 * dir, ...near(dir, -8, -516) });
/** quiet, please: finger on the lips (hand `point`) */
export const toLips = (dir = 1): P => ({ body: 10 * dir, yaw: 14 * dir, ...near(dir, 4, -492, -58) });
/** oh no: palm on the forehead (hand `flat`), eyes nearly shut */
export const toBrow = (dir = 1): P => ({ body: 24 * dir, yaw: 30 * dir, pitch: 0.4, lids: 0.75, ...near(dir, -40, -572, 34) });
/** a body that talks: the hands beat in turn, the weight moves from foot to foot, the shoulders and the head follow.
    A hand planted on the hip (G.hips, lw / rw set) stays there. */
export const beats = (f: number, base: P, seed = 1, amp = 1): P => {
  const o: P = { ...base }, b = (q: number) => Math.pow(Math.max(0, Math.sin(f / 6.4 + seed * 2 + q)), 1.6), L = b(0), R = b(2.4), add = (k: string, v: number) => { o[k] = (o[k] ?? 0) + v * amp; };
  for (const [k, a, u] of [['lhx', -16, L], ['lhy', -54, L], ['rhx', 18, R], ['rhy', -58, R]] as [string, number, number][]) if (o[k] !== undefined && !base[k[0] + 'w']) o[k] += (u * a + noise(f / 20, seed + a) * 10) * amp;
  add('hipX', noise(f / 26, seed + 5) * 9); add('lean', (R - L) * 2.2 + noise(f / 18, seed + 6) * 1.8); add('body', noise(f / 22, seed + 7) * 9); add('yaw', noise(f / 16, seed + 8) * 9);
  add('tilt', (L - R) * 3); add('headY', -(L + R) * 2.6); add('browUp', (L + R) * 3.2); add('pitch', R * 0.1);
  return o;
};
export const nod = (f: number, a: number, n = 2, amp = 0.55): P => { const k = clamp((f - a) / (n * 11)); return { pitch: k <= 0 || k >= 1 ? 0 : Math.abs(Math.sin(k * Math.PI * n)) * amp }; };
export const shake = (f: number, a: number, n = 2, amp = 13): number => { const k = clamp((f - a) / (n * 12)); return k <= 0 || k >= 1 ? 0 : Math.sin(k * Math.PI * 2 * n) * amp * (1 - k * 0.4); };
export const blend = (a: P, b: P, t: number): P => { const o: P = { ...a }; for (const k of Object.keys(b)) o[k] = lerp(a[k] ?? b[k], b[k], t); return o; };
export { kfPose };
