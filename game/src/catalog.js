// Lantern Tide catalog: the three shores, every fish that swims them,
// the baits in the tin, the gear in the shop and the day's three feats.
// Pure data — the engine and the painters read it, nothing here mutates.

export const SPOTS = [
  {
    id: 'mangrove', name: 'Mangrove Dock', key: '1',
    blurb: 'Slow green water under the roots. Patient fish, honest prices.',
    sky: ['#bfe3d8', '#eaf6e3'], far: '#7fb69a', near: '#3f7d5e',
    waterTop: '#57b8a2', waterDeep: '#14586b', sand: '#d9c48f',
    accent: '#ffb454', decor: 'mangrove',
  },
  {
    id: 'coral', name: 'Coral Shelf', key: '2',
    blurb: 'Bright shallows over living coral. Quick bites, jewel colours.',
    sky: ['#aee2ff', '#e8fbff'], far: '#6fb7d9', near: '#2e7fa8',
    waterTop: '#3fc1d8', waterDeep: '#0d5e8c', sand: '#f2dfae',
    accent: '#ff7d6b', decor: 'coral',
  },
  {
    id: 'pier', name: 'Lantern Pier', key: '3',
    blurb: 'Dusk water lit by paper lanterns. Rare things rise after dark.',
    sky: ['#3b2d63', '#c96f4a'], far: '#5a4478', near: '#2c2145',
    waterTop: '#4a5fa5', waterDeep: '#141c3f', sand: '#8a7a63',
    accent: '#ffd166', decor: 'lantern',
  },
];

// rarity: 0 common, 1 uncommon, 2 rare, 3 legendary
// spots: relative weight at [mangrove, coral, pier]; depth: 0 surface .. 1 bottom
export const SPECIES = [
  { name: 'Puddle Perch',    rarity: 0, value: 6,   kg: [0.2, 0.9],  fight: 0.55, depth: 0.35, spots: [10, 6, 5],
    body: '#8fb573', belly: '#e6f0c8', fin: '#5d8a4a', pattern: 'bars' },
  { name: 'Glass Minnow',    rarity: 0, value: 4,   kg: [0.05, 0.3], fight: 0.35, depth: 0.18, spots: [8, 10, 4],
    body: '#cfe8ef', belly: '#ffffff', fin: '#9fc6d4', pattern: 'stripe' },
  { name: 'Mudwhisker',      rarity: 0, value: 9,   kg: [0.6, 2.2],  fight: 0.8,  depth: 0.9,  spots: [10, 2, 6],
    body: '#7a6a58', belly: '#cbb99b', fin: '#57493a', pattern: 'whiskers' },
  { name: 'Suncoin Carp',    rarity: 1, value: 18,  kg: [0.8, 3.4],  fight: 0.95, depth: 0.55, spots: [7, 5, 5],
    body: '#f2b544', belly: '#ffe3a1', fin: '#d98a26', pattern: 'scales' },
  { name: 'Ribbon Eel',      rarity: 1, value: 22,  kg: [0.4, 1.6],  fight: 1.05, depth: 0.8,  spots: [6, 4, 7],
    body: '#4f9d8f', belly: '#bfe8d8', fin: '#2f6f63', pattern: 'ribbon' },
  { name: 'Coral Drummer',   rarity: 1, value: 20,  kg: [0.5, 2.0],  fight: 0.9,  depth: 0.45, spots: [1, 10, 1],
    body: '#ff8a70', belly: '#ffd9c9', fin: '#e05a41', pattern: 'spots' },
  { name: 'Velvet Catfish',  rarity: 2, value: 38,  kg: [1.5, 5.5],  fight: 1.3,  depth: 0.92, spots: [6, 1, 8],
    body: '#4a4e7a', belly: '#a8add6', fin: '#2e3157', pattern: 'whiskers' },
  { name: 'Lantern Koi',     rarity: 2, value: 45,  kg: [0.9, 3.8],  fight: 1.15, depth: 0.3,  spots: [2, 3, 10],
    body: '#f6f0e6', belly: '#ffffff', fin: '#e2543e', pattern: 'patches' },
  { name: 'Storm Pike',      rarity: 2, value: 52,  kg: [2.0, 7.0],  fight: 1.55, depth: 0.5,  spots: [5, 6, 4],
    body: '#5d7d8c', belly: '#d7e6ea', fin: '#38505e', pattern: 'jagged' },
  { name: 'Pearl Sturgeon',  rarity: 3, value: 110, kg: [4.0, 12.0], fight: 1.8,  depth: 0.85, spots: [3, 2, 5],
    body: '#b9c4ce', belly: '#f4f7f9', fin: '#7e8f9c', pattern: 'pearls' },
  { name: 'Gilded Arrowfish', rarity: 3, value: 140, kg: [1.2, 4.5], fight: 1.7,  depth: 0.22, spots: [1, 5, 6],
    body: '#ffd166', belly: '#fff3c4', fin: '#e8a33d', pattern: 'arrow' },
  { name: 'Abyss Lanternfish', rarity: 3, value: 180, kg: [0.8, 3.0], fight: 1.6, depth: 0.95, spots: [0, 1, 8],
    body: '#232946', belly: '#4a5585', fin: '#161b33', pattern: 'glow' },
];

export const RARITY = [
  { label: 'Common',    color: '#b8c4ce' },
  { label: 'Uncommon',  color: '#7fd08a' },
  { label: 'Rare',      color: '#6bb8ff' },
  { label: 'Legendary', color: '#ffd166' },
];

export const BAITS = [
  { id: 'worm',  name: 'Earthworm',  price: 0,  pack: 0, bite: 1.0,  luck: 0.0,  color: '#c97b5a',
    blurb: 'Free from the garden. Honest and slow.' },
  { id: 'shrimp', name: 'Pink Shrimp', price: 12, pack: 6, bite: 1.45, luck: 0.35, color: '#ff9db0',
    blurb: 'Bites come faster, purses open wider.' },
  { id: 'moth',  name: 'Glow Moth',  price: 30, pack: 4, bite: 1.2,  luck: 0.9,  color: '#b8f26d',
    blurb: 'It shines. Rare eyes turn toward it.' },
  { id: 'corn',  name: 'Honey Corn', price: 20, pack: 5, bite: 1.65, luck: 0.55, color: '#ffd166',
    blurb: 'Sweet, sticky, irresistible to carp.' },
];

export const GEAR = [
  { id: 'rod',     name: 'Bamboo Rod',    levels: ['Willow Switch', 'Bamboo Rod', 'Split-Cane Rod', 'Lanternwood Rod'],
    prices: [0, 60, 150, 320], blurb: 'Longer casts, faster reeling.' },
  { id: 'line',    name: 'Silk Line',     levels: ['Twine', 'Silk Line', 'Braided Line', 'Moonthread Line'],
    prices: [0, 50, 130, 280], blurb: 'A wider safe tension band.' },
  { id: 'lantern', name: 'Paper Lantern', levels: ['No Lantern', 'Paper Lantern', 'Glass Lantern', 'Moon Lantern'],
    prices: [0, 45, 120, 260], blurb: 'Rare fish rise to its light.' },
  { id: 'creel',   name: 'Woven Creel',   levels: ['Cloth Sack', 'Woven Creel', 'Iced Creel', 'Merchant Creel'],
    prices: [0, 40, 110, 240], blurb: 'Fish sell for more at market.' },
];

export const FEATS = [
  { id: 'five',   name: 'Five for Supper',  goal: 5,   reward: 30,  text: 'Catch 5 fish today' },
  { id: 'rare',   name: 'A Rare Colour',    goal: 1,   reward: 60,  text: 'Catch a Rare or better fish' },
  { id: 'worth',  name: 'A Day Well Spent', goal: 200, reward: 80,  text: 'Reach 200 coins of day value' },
];

export const WEATHERS = [
  { id: 'clear',  name: 'Clear Sky',   bite: 1.0,  luck: 0.0 },
  { id: 'breeze', name: 'Soft Breeze', bite: 1.2,  luck: 0.1 },
  { id: 'rain',   name: 'Warm Rain',   bite: 1.45, luck: 0.25 },
  { id: 'golden', name: 'Golden Hour', bite: 1.3,  luck: 0.5 },
];
