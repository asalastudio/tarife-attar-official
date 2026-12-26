import test from 'node:test';
import assert from 'node:assert/strict';
import { relicSizes } from '../../src/lib/shopify/relic-sizes.ts';

test('Relic maps Shopify variants by volume even when the smaller size was added last', () => {
  const six = {id: 'gid://shopify/ProductVariant/1', title: '6ml'};
  const three = {id: 'gid://shopify/ProductVariant/2', title: '3 mL'};
  assert.deepEqual(relicSizes([six, three]), { '3ml': three.id, '6ml': six.id });
  assert.equal(relicSizes([six]), undefined);
  assert.equal(relicSizes([six, six]), undefined);
  assert.equal(relicSizes([six, {...three, title: 'Default Title'}]), undefined);
  assert.equal(relicSizes([six, {...three, id: ''}]), undefined);
  assert.equal(relicSizes(), undefined);
});
