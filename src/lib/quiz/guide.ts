import type { TerritoryId } from './scoring';

export const territories = {
  EMBER: {
    name: 'Ember', image: 'saana',
    text: 'You gravitated toward warmth and spice. Try a soft amber first, then look for the sharper edge of saffron or oud.',
    oils: [
      ['granada', 'Granada', 'Warm amber'],
      ['mukhallat', 'Mukhallat', 'Rose, saffron and oud'],
      ['malabar', 'Malabar', 'Vanilla Sands'],
      ['aden', 'Aden', 'Oud Fire'],
    ],
  },
  PETAL: {
    name: 'Petal', image: 'kazanlak',
    text: 'You leaned toward flowers and green stems. Try a single rose note first, then see how it changes alongside spice and wood.',
    oils: [
      ['damascus', 'Damascus', 'Turkish rose'],
      ['mukhallat', 'Mukhallat', 'Rose, saffron and oud'],
      ['tobago', 'Tobago', 'Arabian jasmine'],
      ['kashmiri-saffron', 'Kashmiri Saffron Rose', 'Rose and saffron'],
    ],
  },
  TIDAL: {
    name: 'Tidal', image: 'big-sur',
    text: 'You picked the cooler end of the spectrum. Look for sea salt and citrus at first, then notice the musk as the oil settles.',
    oils: [
      ['big-sur', 'Big Sur', 'Del Mar'],
      ['bahrain', 'Bahrain', 'Blue oud and musk'],
      ['tangiers', 'Tangiers', 'Regatta'],
      ['monaco', 'Monaco', 'Dubai musk'],
    ],
  },
  TERRA: {
    name: 'Terra', image: 'azrou',
    text: 'Your choices point to woods and damp earth. Compare the softness of musk and moss with the dry grain of sandalwood.',
    oils: [
      ['majmua', 'Majmua', 'Moss, woods and musk'],
      ['hudson', 'Hudson', 'Spanish sandalwood'],
      ['samarkand', 'Samarkand', 'Oud Aura'],
      ['marrakesh', 'Marrakesh', 'Leather and spice'],
    ],
  },
} as const;

export const handles = Array.from(new Set(Object.values(territories).flatMap(t => t.oils.map(([slug]) => slug))));

export function recommendations(id: TerritoryId, available: string[]) {
  return territories[id].oils.filter(([slug]) => available.includes(slug)).slice(0, 2);
}

type Question = { prompt: string; options: [string, TerritoryId][] };
export const questions: Question[] = [
  { prompt: 'Where would you spend a quiet hour?', options: [
    ['A spice market at dusk', 'EMBER'], ['A garden just after rain', 'PETAL'],
    ['The edge of a sea cliff', 'TIDAL'], ['A path through cedar trees', 'TERRA'],
  ] },
  { prompt: 'Which scent do you notice first?', options: [
    ['Freshly peeled citrus', 'TIDAL'], ['Sandalwood shavings', 'TERRA'],
    ['Cardamom in hot tea', 'EMBER'], ['Jasmine through a window', 'PETAL'],
  ] },
  { prompt: 'What would you bring home?', options: [
    ['A small bottle of rosewater', 'PETAL'], ['A tin of saffron', 'EMBER'],
    ['A carved wooden box', 'TERRA'], ['A bar of sea salt soap', 'TIDAL'],
  ] },
  { prompt: 'Which texture feels right on your skin?', options: [
    ['Worn leather', 'TERRA'], ['Cool linen', 'TIDAL'],
    ['Washed silk', 'PETAL'], ['Soft velvet', 'EMBER'],
  ] },
  { prompt: 'What should linger at the end of the day?', options: [
    ['Warm amber and vanilla', 'EMBER'], ['Rose and crushed leaves', 'PETAL'],
    ['Sea air and clean musk', 'TIDAL'], ['Moss and smoky oud', 'TERRA'],
  ] },
];
