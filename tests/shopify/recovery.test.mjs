import assert from 'node:assert/strict';
import test from 'node:test';
import { collectionAvailability } from '../../src/lib/shopify/featured-products.ts';

process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN = 'fixture.myshopify.com';
process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN = 'fixture';
const { getVariantOffer } = await import('../../src/lib/shopify/client.ts');

test('the collection retains photography and order but never substitutes CMS stock', async () => {
  const a = { slug: { current: 'a' }, inStock: true, price: 99, mainImage: 'photo' };
  const b = { slug: { current: 'b' }, inStock: false };
  const result = await collectionAvailability([a, b], async () => [
    { handle: 'b', availableForSale: true, price: 23 },
    { handle: 'a', availableForSale: false, price: Infinity },
  ]);
  assert.deepEqual(result, [
    { ...a, inStock: false, price: undefined },
    { ...b, inStock: true, price: 23 },
  ]);
  const [unknown] = await collectionAvailability([a], async () => { throw Error('offline'); });
  assert.deepEqual(unknown, { ...a, inStock: undefined, price: undefined });
});

test('only a matching priced variant with explicit availability can be offered', async t => {
  const variant = { id: 'v', title: '12ml', product: {id:'p'}, price: {amount:'48',currencyCode:'USD'}, availableForSale: false };
  let node = variant;
  t.mock.method(globalThis, 'fetch', async () => Response.json({ data: { node } }));
  assert.deepEqual(await getVariantOffer('v'), variant);
  assert.equal(await getVariantOffer('other'), null);
  node = { ...variant, price: null };
  assert.equal(await getVariantOffer('v'), null);
  node = { ...variant, availableForSale: undefined };
  assert.equal(await getVariantOffer('v'), null);
});
