// What the CMS doesn't hold: page address, short line, and which world each piece lives in. Keyed by CMS slug.
// Prices, photos, stock, dates and the long description always come from the CMS.
export type Vibe = 'static' | 'thirteen' | 'club' | 'flash' | 'soda' | 'layers' | 'fire';
export type Light = { key?: string; keyI?: number; left?: string; leftI?: number; right?: string; rightI?: number; under?: string; underI?: number; env?: number };
export type Curated = { path: string; name: string; type: string; line: string; vibe: Vibe; vars?: Record<string, string>; light?: Light; measure?: Record<string, [number, number]>; tint?: string; back?: boolean };

export const order = ['HardStar22Rip', 'multilogo', 'TrplStar', 'hardstar', 'maverick', 'glitch-core', 'tricky-13', 'stargazing-in-da-safe-house', 'realstarz', 'trplstar', 'charcoal', 'jackal'];

export const curated: Record<string, Curated> = {
  'glitch-core': { path: 'glitch-core', name: 'Glitch Core', type: 'Boxy T-shirt', line: 'A meteor shower, slightly out of focus. Make a wish on it.', vibe: 'static', measure: { M: [20, 24], L: [21, 25] }, light: { left: '#cfc6ff', right: '#e6ffe9', leftI: 3.4, rightI: 3.2, env: 1.1 } },
  'tricky-13': { path: 'tricky-13', name: 'Tricky 13', type: 'Boxy T-shirt', line: 'Thirteen were made. If luck’s on your side, you own one.', vibe: 'thirteen', back: true, light: { left: '#dfe8e4', right: '#b9c9bd', leftI: 3.4, rightI: 3, env: 1 } },
  'stargazing-in-da-safe-house': { path: 'safe-house', name: 'Safe House', type: 'T-shirt', line: 'A collab with Safe House, Yangon, that we dropped by accident.', vibe: 'club', measure: { M: [20, 25], L: [21, 26] }, light: { key: '#ffffff', keyI: 1.1, left: '#ff2aa8', leftI: 7, right: '#2f55ff', rightI: 8, under: '#ff2aa8', underI: .12, env: .8 } },
  maverick: { path: 'maverick', name: 'Maverick', type: 'Denim jacket', line: 'Heavyweight denim, cut slightly short. Wash it before you wear it.', vibe: 'flash', back: true, measure: { M: [22, 25], L: [25, 28] }, vars: { '--bg': '#e4d9bd', '--ink': '#1b1418', '--hot': '#fffaf0', '--dirt': '#7a4320' }, light: { keyI: 2.8, left: '#fff3d8', right: '#ffe0b0', env: .9 } },
  jackal: { path: 'jackal', name: 'Jackal', type: 'Denim pants', line: 'Straight, oversized, three cuffs deep. Wash them before you wear them.', vibe: 'flash', vars: { '--bg': '#b79f9c', '--ink': '#190e1f', '--hot': '#f5e6dc', '--dirt': '#4a2440' }, light: { keyI: 2.8, left: '#ffe9dc', right: '#f0c9c0', env: .9 } },
  charcoal: { path: 'charcoal', name: 'Charcoal', type: 'T-shirt', line: 'A darker black. The logo is stitched on in cotton, so just throw it in the machine.', vibe: 'flash', vars: { '--bg': '#c2b6aa', '--ink': '#1a1422', '--hot': '#f6efe6', '--dirt': '#4d4038' }, light: { keyI: 2.8, left: '#fff', right: '#ffe9d2', env: .95 } },
  trplstar: { path: 'trpl-star-white', name: 'Trpl Star', type: 'T-shirt, white on black', tint: 'white', line: 'Three stars, front and back, in solid white ink.', vibe: 'soda', back: true, vars: { '--label': '#078446', '--pop': '#a35bc9' } },
  TrplStar: { path: 'trpl-star-black', name: 'Trpl Star', type: 'T-shirt, black on black', tint: 'black', line: 'The same three stars, in ink you only catch when the light moves.', vibe: 'soda', vars: { '--label': '#141414', '--pop': '#d1263a' } },
  hardstar: { path: 'hard-star', name: 'Hard Star', type: 'T-shirt', line: 'Small on the chest, big on the back.', vibe: 'soda', back: true, vars: { '--label': '#23292b', '--pop': '#078446' } },
  multilogo: { path: 'multi-logo', name: 'Multi Logo', type: 'T-shirt', line: 'Stars wherever they landed.', vibe: 'soda', vars: { '--label': '#6f6638', '--pop': '#078446' } },
  realstarz: { path: 'real-starz', name: 'Real Starz', type: 'T-shirt', line: 'Three layers of grey ink across the whole front.', vibe: 'layers', light: { left: '#ffcfa8', leftI: 3.6, right: '#dfe6f5', rightI: 3.2, env: 1 } },
  HardStar22Rip: { path: 'hard-star-22rip', name: 'Hard Star 22Rip', type: 'Crop top', line: 'Double-lined, soft stretch, close fit. Bring a lighter.', vibe: 'fire', light: { left: '#cfe0d2', leftI: 2.2, right: '#ff8a2a', rightI: 7, under: '#ff5a12', underI: .22, env: .85 } },
};
