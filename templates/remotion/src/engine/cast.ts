// The people. Give every character one Look and keep it. crowd(seed) makes passers-by who all look different.
import { mix, rnd } from './core';
import { HairStyle, Look, Top } from './look';
export const CAST: Record<string, Look> = {
  arman: { sex: 'm', skin: '#BC7B4B', hair: 'messy', hairColor: '#2A1A15', beard: 'stubble', age: 0.18, seed: 3, top: 'shirt', topColor: '#D8A03A', bottom: '#4E4A50', shoe: '#5A3526', watch: true },
  nila: { sex: 'f', skin: '#C58858', hair: 'braid', hairColor: '#2A1712', age: 0.08, seed: 5, earring: '#E0B24A', top: 'kurta', topColor: '#4B8279', bottom: '#C9A36A', bottomKind: 'loose', sandals: true, bangle: '#D9A136', shawl: '#BC5930' },
  boss: { sex: 'm', skin: '#A96B42', hair: 'balding', hairColor: '#4A3A34', grey: 0.6, beard: 'mustache', age: 0.8, seed: 8, glasses: true, top: 'shirt', topColor: '#D3C199', belly: 0.8, build: 1.08, sandals: true, apron: '#8A4A2E', bottom: '#5B4A3C' },
  rival: { sex: 'm', skin: '#B07045', hair: 'swept', hairColor: '#241613', age: 0.45, seed: 21, beard: 'goatee', top: 'jacket', topColor: '#6A5138', under: '#E3C98F', bottom: '#3B3436', build: 1.05, watch: true },
  owner: { sex: 'm', skin: '#A4683F', hair: 'crop', hairColor: '#5A4A42', grey: 0.9, beard: 'full', age: 0.9, seed: 27, top: 'kurta', topColor: '#CDB385', bottom: '#8A7758', bottomKind: 'loose', sandals: true, cap: '#E8D9B4' },
  auntie: { sex: 'f', skin: '#A96B42', hair: 'bun', hairColor: '#4A3A34', grey: 0.7, age: 0.8, seed: 14, top: 'sari', topColor: '#7F7C38', stripe: '#D9A136', bindi: '#A93A28' },
  youth: { sex: 'm', skin: '#9C6240', hair: 'curly', hairColor: '#231512', beard: 'full', age: 0.28, seed: 11, top: 'hoodie', topColor: '#B5562F', bottom: '#3E5560' },
  uncle: { sex: 'm', skin: '#B9794C', hair: 'side', hairColor: '#2A1A15', age: 0.45, seed: 15, top: 'shirt', topColor: '#A9583A', plaid: '#5A2A20', beard: 'mustache', bottom: '#4A3A34' },
  spark: { sex: 'm', skin: '#A86A42', hair: 'crop', hairColor: '#2A1A15', age: 0.35, seed: 33, top: 'tee', topColor: '#5E7F88', cap: '#C4622F', bottom: '#5B4A3C', beard: 'stubble' },
  milk: { sex: 'm', skin: '#9A5F3B', hair: 'curly', hairColor: '#3A2A24', grey: 0.25, age: 0.55, seed: 41, top: 'shirt', topColor: '#8FA08A', beard: 'mustache', bottom: '#6A5138', sandals: true },
};
const T: Top[] = ['shirt', 'tee', 'kurta', 'shirt', 'sweater', 'hoodie'], HM: HairStyle[] = ['messy', 'side', 'curly', 'crop', 'swept', 'balding'], HF: HairStyle[] = ['bun', 'braid', 'ponytail', 'bob'];
const CO = ['#B8643A', '#C99B4A', '#6F8F86', '#8C8248', '#D6BE8E', '#9A4E36', '#5C7480', '#A9763F'];
export const crowd = (n: number): Look => {
  const r = (k: number) => rnd(n * 7.13 + k * 3.7), f = r(1) > 0.58, pick = <X,>(a: X[], k: number) => a[Math.floor(r(k) * a.length) % a.length], c = pick(CO, 2), old = r(9);
  return { sex: f ? 'f' : 'm', skin: mix('#C78A5A', '#8E5636', r(3)), hair: pick(f ? HF : HM, 4), hairColor: '#2B1B16', grey: old > 0.7 ? 0.8 : 0, age: old > 0.7 ? 0.8 : old * 0.5, seed: n + 50,
    beard: f ? 'none' : pick(['none', 'stubble', 'mustache', 'full', 'none'], 5) as any, top: f ? (r(6) > 0.5 ? 'sari' : 'kurta') : pick(T, 6), topColor: c, stripe: f ? '#D9A136' : undefined, plaid: !f && r(7) > 0.7 ? mix(c, '#3A1A20', 0.5) : undefined,
    bottom: pick(['#4A3A34', '#4E4A50', '#6A5138', '#3E5560'], 8), sandals: r(10) > 0.5, height: 0.94 + r(11) * 0.1, shawl: f && r(12) > 0.6 ? pick(CO, 13) : undefined };
};
