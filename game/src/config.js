// Tide Lanterns — data tables: species, spots, weather, shop stock.
// Every name here is invented for this game; rarities are also spelled out in
// words and shapes so colour is never the only signal.
export const W = 1280, H = 800;
export const SURFACE_Y = 318;          // waterline in design pixels
export const PIER_X = 210;             // angler stands here
export const DAY_CASTS = 12;           // casts per day
export const DAY_SECONDS = 210;        // ...or the tide clock, whichever ends first

// depth: 0 surface .. 1 riverbed. zone names label the three bands on screen.
export const ZONES = [
  { id: 'shallows', name: 'Shallows', to: 0.34 },
  { id: 'channel', name: 'Channel', to: 0.68 },
  { id: 'deep', name: 'Deep hole', to: 1.01 },
];

export const RARITIES = [
  { id: 'common', label: 'Common', mark: '●', colour: '#9fd8c9' },
  { id: 'fine', label: 'Fine', mark: '◆', colour: '#ffd97a' },
  { id: 'rare', label: 'Rare', mark: '★', colour: '#ff9ecb' },
  { id: 'legend', label: 'Legend', mark: '♛', colour: '#c4a6ff' },
];

// weight kg range, value coins per kg, fight 0..1 (runs + tension spikes),
// depth preference, body colour, silhouette length px, lure/bait affinity.
export const SPECIES = [
  { id: 'glassminnow', name: 'Glass Minnow', rarity: 0, depth: 0.16, kg: [0.05, 0.3], perKg: 14, fight: 0.12, len: 34, body: '#bfe8dd', fin: '#7fc4b2', likes: 'bait' },
  { id: 'mudskipper', name: 'Mudskipper', rarity: 0, depth: 0.1, kg: [0.1, 0.5], perKg: 12, fight: 0.18, len: 40, body: '#c9b18a', fin: '#9a7f55', likes: 'bait' },
  { id: 'silverperch', name: 'Silver Perch', rarity: 0, depth: 0.38, kg: [0.3, 1.4], perKg: 20, fight: 0.3, len: 58, body: '#d7e6ee', fin: '#8fb3c7', likes: 'any' },
  { id: 'mangrovejack', name: 'Mangrove Jack', rarity: 1, depth: 0.5, kg: [0.8, 3.2], perKg: 34, fight: 0.48, len: 76, body: '#e8a56b', fin: '#b96f35', likes: 'lure' },
  { id: 'lanternfish', name: 'Lanternfish', rarity: 1, depth: 0.62, kg: [0.4, 1.6], perKg: 44, fight: 0.4, len: 52, body: '#ffe9a3', fin: '#e0a93e', likes: 'lure', glow: true },
  { id: 'tidecatfish', name: 'Tide Catfish', rarity: 1, depth: 0.86, kg: [1.5, 6.5], perKg: 30, fight: 0.58, len: 96, body: '#8d9bb5', fin: '#5d6c88', likes: 'bait', whiskers: true },
  { id: 'ribbon-eel', name: 'Ribbon Eel', rarity: 2, depth: 0.74, kg: [0.6, 2.4], perKg: 72, fight: 0.66, len: 110, body: '#7ad0c2', fin: '#3e9c8c', likes: 'any', eel: true },
  { id: 'coralgrouper', name: 'Coral Grouper', rarity: 2, depth: 0.92, kg: [2.5, 9], perKg: 64, fight: 0.72, len: 104, body: '#e88ca0', fin: '#b8546e', likes: 'bait', spots: true },
  { id: 'moonsturgeon', name: 'Moon Sturgeon', rarity: 3, depth: 0.82, kg: [5, 16], perKg: 110, fight: 0.9, len: 138, body: '#cfd6ff', fin: '#8b96d9', likes: 'lure', glow: true },
  { id: 'old-lantern', name: 'Old Lantern Koi', rarity: 3, depth: 0.44, kg: [3, 8], perKg: 140, fight: 0.82, len: 118, body: '#ffb36b', fin: '#e07b2e', likes: 'any', glow: true, spots: true },
];

export const SPOTS = [
  { id: 'pier', name: 'Lantern Pier', note: 'Balanced water, gentle current.', current: 0.2, depthBias: 0, sky: ['#2b3a67', '#e88ca0', '#ffd9a0'] },
  { id: 'mangrove', name: 'Mangrove Bend', note: 'Shallow roots hide jacks and eels.', current: 0.35, depthBias: -0.12, sky: ['#1f3d3a', '#7fb069', '#ffe3a3'] },
  { id: 'channel', name: 'Old Channel', note: 'Deep hole. Big, stubborn fish.', current: 0.5, depthBias: 0.14, sky: ['#232946', '#b8c1ec', '#ffd9a0'] },
  { id: 'mouth', name: 'River Mouth', note: 'Fast tide, legends pass through.', current: 0.7, depthBias: 0.05, sky: ['#3a2b5c', '#ee9ca7', '#ffecd2'] },
];

export const WEATHERS = [
  { id: 'calm', name: 'Calm dawn', bite: 1, fight: 1, rain: 0 },
  { id: 'breeze', name: 'Sea breeze', bite: 1.15, fight: 1.05, rain: 0 },
  { id: 'drizzle', name: 'Warm drizzle', bite: 1.3, fight: 1.1, rain: 0.5 },
  { id: 'squall', name: 'Passing squall', bite: 1.45, fight: 1.25, rain: 1 },
];

// Shop: three tracks, four tiers each. Effects are plain numbers the logic reads.
export const SHOP = [
  { track: 'rod', name: 'Rod', tiers: [
    { name: 'Bamboo rod', price: 0, power: 1, control: 1 },
    { name: 'Split-cane rod', price: 90, power: 1.12, control: 1.15 },
    { name: 'Carbon pier rod', price: 240, power: 1.25, control: 1.35 },
    { name: 'Lantern-master rod', price: 520, power: 1.4, control: 1.6 },
  ] },
  { track: 'line', name: 'Line', tiers: [
    { name: 'Twine line', price: 0, strength: 1 },
    { name: 'Braided line', price: 70, strength: 1.3 },
    { name: 'Estuary braid', price: 190, strength: 1.65 },
    { name: 'Moon-silk line', price: 430, strength: 2.1 },
  ] },
  { track: 'tackle', name: 'Tackle', tiers: [
    { name: 'Plain hook + bait', price: 0, bite: 1, rare: 1 },
    { name: 'Glow lure box', price: 80, bite: 1.2, rare: 1.25 },
    { name: 'Scented bait kit', price: 210, bite: 1.45, rare: 1.55 },
    { name: 'Lantern lure set', price: 470, bite: 1.75, rare: 2 },
  ] },
];

export const BEST_KEY = 'tide-lanterns-best-v1';
