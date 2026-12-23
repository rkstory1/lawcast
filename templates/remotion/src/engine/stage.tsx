// The stage: a real camera in a real space. x is right, y is DOWN (the ground is y = 0, a person is 650 tall), z is away
// from us. People and flat scenery stand upright at a depth z; streets and rooms are drawn through project(). A camera
// move is a move in space, so near things slide past far things by themselves.
import React, { createContext, useContext, useId } from 'react';
import { useCurrentFrame } from 'remotion';
import { V } from './ink';
import { noise } from './core';

export type Cam = { x: number; y: number; z: number; f?: number; sx?: number; sy?: number };   // f = zoom; sx, sy = shift of the picture
type Ctx = { W: number; H: number; cam: Required<Cam>; k: number };
const StageCtx = createContext<Ctx>({ W: 1080, H: 1080, cam: { x: 0, y: -400, z: -1000, f: 1, sx: 0, sy: 0 }, k: 1000 });
const ScaleCtx = createContext(1);            // screen pixels per local unit, so ink keeps a natural width at any size
export const useStage = () => useContext(StageCtx);
export const useScale = () => useContext(ScaleCtx);
/** width of the main ink line in local units */
/** draw a small prop big (a close-up) without its ink lines getting fat */
export const Big: React.FC<{ x?: number; y?: number; s: number; r?: number; children: React.ReactNode }> = ({ x = 0, y = 0, s, r = 0, children }) => { const z = useContext(ScaleCtx); return <ScaleCtx.Provider value={z * Math.pow(s, 2)}><g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>{children}</g></ScaleCtx.Provider>; };
export const useInk = (px = 2.7) => { const z = useContext(ScaleCtx); return px * Math.pow(z, -0.46); };
export const ScaleBy: React.FC<{ k: number; children: React.ReactNode }> = ({ k, children }) => <ScaleCtx.Provider value={useContext(ScaleCtx) * k}>{children}</ScaleCtx.Provider>;

export const project = (c: Ctx, x: number, y: number, z: number): [number, number, number] => { const d = Math.max(20, z - c.cam.z), s = c.k / d; return [c.W / 2 + c.cam.sx + (x - c.cam.x) * s, c.H / 2 + c.cam.sy + (y - c.cam.y) * s, s]; };
export const useProj = () => { const c = useStage(); return (x: number, y: number, z: number): V => { const q = project(c, x, y, z); return [q[0], q[1]]; }; };

export const Stage: React.FC<{ W: number; H: number; cam: Cam; shake?: number; children: React.ReactNode; bg?: string }> = ({ W, H, cam, shake = 0, children, bg = '#D9A860' }) => {
  const f = useCurrentFrame();
  // a hand-held breath in every shot, never a frozen frame
  const c = { f: 1, sx: 0, sy: 0, ...cam } as Required<Cam>;
  c.x += noise(f / 46, 3) * 3 + (shake ? noise(f * 0.8, 5) * shake : 0); c.y += noise(f / 52, 8) * 2.4 + (shake ? noise(f * 0.8, 9) * shake : 0);
  const v: Ctx = { W, H, cam: c, k: 1000 * c.f * (Math.max(W * 0.72, H) / 1080) };
  return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0, background: bg }}><StageCtx.Provider value={v}>{children}</StageCtx.Provider></svg>;
};
/** stand something at a point in space; its own drawing uses world units with y = 0 on that point */
export const At: React.FC<{ x?: number; y?: number; z?: number; s?: number; blur?: number; o?: number; children: React.ReactNode }> = ({ x = 0, y = 0, z = 0, s = 1, blur = 0, o = 1, children }) => {
  const c = useStage(); if (z - c.cam.z < 60) return null;
  const [px, py, k] = project(c, x, y, z);
  return <g transform={`translate(${px.toFixed(2)},${py.toFixed(2)}) scale(${(k * s).toFixed(5)})`} opacity={o} style={blur ? { filter: `blur(${blur}px)` } : undefined}><ScaleCtx.Provider value={k * s}>{children}</ScaleCtx.Provider></g>;
};
/** a sheet of coloured air between two depths: distance, dust, night */
export const Air: React.FC<{ color: string; o?: number; mode?: string }> = ({ color, o = 0.2, mode = 'normal' }) => { const { W, H } = useStage(); return <rect className="pt" width={W} height={H} fill={color} opacity={o} style={{ mixBlendMode: mode as any }} />; };
export const Glow: React.FC<{ x: number; y: number; z?: number; r: number; color?: string; o?: number; mode?: string; ry?: number }> = ({ x, y, z, r, ry, color = '#FFC768', o = 0.6, mode = 'screen' }) => {
  const id = 'g' + useId().replace(/[^a-zA-Z0-9]/g, ''), c = useStage(), q = z === undefined ? [x, y, 1] : project(c, x, y, z);
  return <g className="gl" style={{ mixBlendMode: mode as any }}><defs><radialGradient id={id}><stop offset="0" stopColor={color} /><stop offset="0.4" stopColor={color} stopOpacity="0.45" /><stop offset="1" stopColor={color} stopOpacity="0" /></radialGradient></defs><ellipse cx={q[0]} cy={q[1]} rx={r * q[2]} ry={(ry ?? r) * q[2]} fill={`url(#${id})`} opacity={o} /></g>;
};
