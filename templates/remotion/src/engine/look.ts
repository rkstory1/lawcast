// What a person looks like. One Look per character keeps them the same in every shot.
export type HairStyle = 'messy' | 'side' | 'curly' | 'crop' | 'swept' | 'balding' | 'bald' | 'bun' | 'braid' | 'ponytail' | 'bob';
export type Top = 'shirt' | 'tee' | 'hoodie' | 'kurta' | 'sari' | 'sweater' | 'jacket' | 'blouse';
export type Look = {
  sex?: 'm' | 'f'; skin?: string; hair?: HairStyle; hairColor?: string; grey?: number;
  beard?: 'none' | 'stubble' | 'mustache' | 'full' | 'goatee'; cheek?: number; age?: number;   // cheek 0..1 = shading under the cheekbone
       // age 0 young .. 1 old: lines and folds
  faceW?: number; jaw?: number; nose?: number; browK?: number; lips?: string; glasses?: boolean; earring?: string; bindi?: string; cap?: string;
  top?: Top; topColor?: string; topDark?: string; plaid?: string; stripe?: string; sleeve?: 'short' | 'rolled' | 'long'; under?: string;
  apron?: string; shawl?: string; bag?: string; watch?: boolean; bangle?: string;
  bottom?: string; bottomKind?: 'trousers' | 'loose' | 'skirt'; shoe?: string; sandals?: boolean;
  build?: number; belly?: number; height?: number; seed?: number;                 // build 1 = average width
};
