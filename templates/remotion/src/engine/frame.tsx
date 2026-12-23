// The frame around the drawing. Short (9:16): black page, serif title with one yellow word, a square panel, and the words
// UNDER the panel so they never cover a person. Long (16:9): the panel fills the frame.
import React, { createContext, useContext } from 'react';
import { AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { E, clamp, noise } from './core';
import { CAP, TITLE } from './fonts';
import { PARTS, Word } from './time';
import { Cam, Stage } from './stage';

export type Conf = { title: string; handle?: string; yellow?: string; captions?: boolean };
const PanelCtx = createContext({ W: 1080, H: 1080, wide: false });
export const usePanel = () => useContext(PanelCtx);
/** which layers of the picture are drawn (for tests and making-of pictures; a film always uses 3):
    0 flat colours only   1 + ink lines   2 + shadow and light on people   3 everything: light, glow, paint, paper, vignette */
const LayerCtx = createContext(3);
const HIDE = ['.ln{display:none}.ls{stroke:none}', '.sh{display:none}', '.gl,.pt{display:none}'];

const Title: React.FC<{ text: string; size: number; yellow: string }> = ({ text, size, yellow }) => <div style={{ fontFamily: TITLE, fontSize: size, lineHeight: 0.98, color: '#FFFFFF', textAlign: 'center', letterSpacing: -size * 0.018 }}>{text.split(/(\*[^*]+\*)/).filter(Boolean).map((q, i) => (q[0] === '*' ? <span key={i} style={{ color: yellow }}>{q.slice(1, -1)}</span> : <span key={i}>{q}</span>))}</div>;

type Line = { words: Word[]; s: number; e: number };
const lines = (maxLen: number): Line[] => {
  // one sentence at a time, cut into lines of about the same length, so no word is left alone
  const all = PARTS.flatMap((p) => p.words), out: Line[] = []; let sent: Word[] = [];
  const len = (w: Word[]) => w.map((q) => q.t).join(' ').length;
  all.forEach((w, i) => { sent.push(w); if (i < all.length - 1 && !/[.?!]$/.test(w.t)) return;
    const n = Math.ceil(len(sent) / maxLen), goal = len(sent) / n; let cur: Word[] = [], made = 0;
    sent.forEach((q, k) => { const nx = sent[k + 1]; cur.push(q); const now = len(cur), room = made < n - 1, over = nx && now + 1 + nx.t.length > maxLen + 3; if (!nx || over || (room && (now >= goal - 2 || (/[,;:]$/.test(q.t) && now > goal * 0.55)))) { out.push({ words: cur, s: cur[0].s, e: q.e }); cur = []; made++; } });
    sent = []; });
  out.forEach((l, i) => { const n = out[i + 1]; l.e = n ? Math.min(n.s, l.e + 0.8) : l.e + 0.8; }); return out;
};
const L30 = lines(27), L44 = lines(42);
export const Captions: React.FC<{ size: number; wide?: boolean }> = ({ size, wide }) => {
  const f = useCurrentFrame(), t = f / 30, l = (wide ? L44 : L30).find((q) => t >= q.s - 0.08 && t < q.e - 0.02); if (!l) return null;
  return <div style={{ fontFamily: CAP, fontWeight: 600, fontSize: size, lineHeight: 1.25, textAlign: 'center', whiteSpace: 'nowrap', textShadow: wide ? '0 2px 14px rgba(20,8,6,.9), 0 0 4px rgba(20,8,6,.9)' : 'none' }}>
    {l.words.map((w, i) => { const k = clamp((t - w.s + 0.05) / 0.1), v = Math.round(118 + 137 * k); return <span key={i} style={{ color: `rgb(${v},${v},${v})` }}>{w.t}{i < l.words.length - 1 ? ' ' : ''}</span>; })}</div>;
};

export const Frame: React.FC<{ conf: Conf; layers?: number; clean?: boolean; children: React.ReactNode }> = ({ conf, layers = 3, clean, children }) => {
  const { width: W, height: H } = useVideoConfig(), wide = W > H, y = '#FFE11A', PW = wide ? W : 1080, PH = wide ? H : 1080, top = wide ? 0 : 420, caps = conf.captions !== false;
  const long = conf.title.replace(/\*/g, '').length, size = long < 16 ? 118 : long < 24 ? 104 : long < 34 ? 88 : 76;
  return <AbsoluteFill style={{ background: '#000' }}>
    <LayerCtx.Provider value={layers}><PanelCtx.Provider value={{ W: PW, H: PH, wide }}>{layers < 3 && <style>{HIDE.slice(layers).join('')}</style>}
      <div style={{ position: 'absolute', left: 0, top, width: PW, height: PH, overflow: 'hidden', isolation: 'isolate' }}>{children}
        {conf.handle && !clean && <div style={{ position: 'absolute', left: 0, right: 0, bottom: wide ? 26 : 30, textAlign: wide ? 'right' : 'center', paddingRight: wide ? 40 : 0, fontFamily: TITLE, fontSize: wide ? 34 : 42, color: '#F6E9CC', opacity: 0.5, letterSpacing: 0.5 }}>{conf.handle}</div>}
        {wide && caps && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 74 }}><Captions size={46} wide /></div>}</div>
    </PanelCtx.Provider></LayerCtx.Provider>
    {!wide && <><div style={{ position: 'absolute', left: 40, right: 40, top: 0, height: 396, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}><Title text={conf.title} size={size} yellow={conf.yellow || y} /></div>
      {caps && <div style={{ position: 'absolute', left: 0, right: 0, top: 1548 }}><Captions size={56} /></div>}</>}
  </AbsoluteFill>;
};

/** the light of a shot: one warm source, cool blue in the shade. x, y = where the light comes from, in % of the panel */
export type Light = { x?: number; y?: number; r?: number; warm?: string; mid?: string; dark?: string; o?: number; glow?: number };
export const LIGHTS: Record<string, Light> = {
  day: { x: 22, y: 8, r: 135, warm: '#FFFFFB', mid: '#FBF4E8', dark: '#93A3BD', glow: 0.07 },
  shade: { x: 80, y: 6, r: 130, warm: '#FFFCF3', mid: '#F1EAE0', dark: '#8091AE', glow: 0.07 },
  stall: { x: 46, y: 20, r: 115, warm: '#FFFCF1', mid: '#F7EAD6', dark: '#6F80A2', glow: 0.09 },
  dusk: { x: 12, y: 30, r: 128, warm: '#FFEFD6', mid: '#E2BFAA', dark: '#5F6890', glow: 0.12 },
  dawn: { x: 74, y: 24, r: 135, warm: '#FFFDF4', mid: '#FAECDB', dark: '#93A2C0', glow: 0.1 },
  night: { x: 27, y: 48, r: 96, warm: '#FFF4D8', mid: '#BFA9A0', dark: '#34496E', glow: 0.13 },
};
/** one shot of the film: a camera, a place, a light. `wipe` slides the shot in instead of a hard cut. */
export const Shot: React.FC<{ cam: Cam; light?: string | Light; shake?: number; children: React.ReactNode; over?: React.ReactNode; wipe?: boolean }> = ({ cam, light = 'day', shake, children, over, wipe }) => {
  const { W, H } = usePanel(), full = useContext(LayerCtx) > 2, f = useCurrentFrame(), l = typeof light === 'string' ? LIGHTS[light] : light, k = 1 + noise(f / 9, 4) * 0.012, x = l.x ?? 30, y = l.y ?? 10, r = l.r ?? 120, u = wipe ? E.inOut(clamp((f + 1) / 9)) : 1;
  return <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', isolation: 'isolate', clipPath: u < 1 ? `polygon(0 0, ${u * 120}% 0, ${u * 120 - 20}% 100%, 0 100%)` : undefined }}>
    <Stage W={W} H={H} cam={cam} shake={shake}>{children}</Stage>
    {full && <>
    <div style={{ position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: l.o ?? 0.9, background: `radial-gradient(circle at ${x}% ${y}%, ${l.warm} 0%, ${l.mid} ${r * 0.42 * k}%, ${l.dark} ${r * k}%)` }} />
    <div style={{ position: 'absolute', inset: 0, mixBlendMode: 'soft-light', opacity: (l.glow ?? 0.2) * 1.55, background: `radial-gradient(circle at ${x}% ${y}%, #FFC24D 0%, rgba(255,170,60,.45) 34%, rgba(255,150,50,0) 74%)` }} />
    <Img src={staticFile('paint.png')} style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, mixBlendMode: 'soft-light', opacity: 0.42 }} />
    <Img src={staticFile('grain.png')} style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, mixBlendMode: 'soft-light', opacity: 0.17 }} />
    <div style={{ position: 'absolute', inset: 0, mixBlendMode: 'multiply', background: 'radial-gradient(ellipse at 50% 46%, rgba(255,255,255,0) 56%, rgba(46,38,70,.24) 116%)' }} />
    </>}{over}
  </div>;
};
