import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { relicAtmosphere } from '../../src/lib/relic-atmosphere.ts';

test('only Majmua and Mukhallat use the two temporary editorial images', () => {
  for (const current of ['majmua', 'mukhallat']) {
    const product = { slug: { current } };
    const art = relicAtmosphere(product);
    assert.equal(art.src, '/images/' + current + '-atmosphere.jpg');
    assert.ok(art.alt);
    assert.equal(readFileSync('public' + art.src).readUInt16BE(), 0xffd8);
    for (const photo of [
      { mainImage: {} }, { gallery: [{}] }, { museumExhibit: { exhibitImage: {} } },
      { shopifyPreviewImageUrl: '/bottle.jpg' }, { shopifyImage: '/bottle.jpg' },
    ]) assert.equal(relicAtmosphere({ ...product, ...photo }), null);
  }
  assert.equal(relicAtmosphere({ slug: { current: 'sacred-hojari' } }), null);
  assert.equal(relicAtmosphere({}), null);
});
