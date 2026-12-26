import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { destinationPhoto, destinationPhotos } from '../../src/lib/destination-photos.ts';
import { parsePosition } from '../../src/lib/coordinates.ts';

test('each Atlas destination has its own credited, readable local photograph', () => {
  const slugs = 'aden astoria bahia bahrain beirut big-sur carmel damascus granada havana hudson kandy malabar manali marrakesh medina meishan monaco riyadh saana samarkand serengeti sicily siwa tangiers tarifa tigris tobago'.split(' ');
  const files = new Set();
  const credits = readFileSync(new URL('../../public/destinations/CREDITS.md', import.meta.url), 'utf8');
  for (const slug of slugs) {
    const photo = destinationPhotos[slug];
    assert.ok(photo && parsePosition(photo.coordinates), slug);
    assert.equal(destinationPhoto(slug, photo.coordinates), photo);
    assert.match(photo.license, /^(PD|by(-sa)?\/[234]\.0)$/);
    assert.ok(photo.author && photo.alt && credits.includes(photo.author) && credits.includes(photo.file), slug);
    assert.ok(photo.focus >= 0 && photo.focus <= 100);
    assert.ok(!files.has(photo.file));
    files.add(photo.file);
    const jpg = readFileSync(new URL(`../../public/destinations/${slug}.jpg`, import.meta.url));
    assert.equal(jpg.readUInt16BE(), 0xffd8);
    assert.equal(jpg.readUInt16BE(jpg.length - 2), 0xffd9);
  }
});

test('a renamed fragrance uses the mapped place and unmatched records keep their fallback', () => {
  const coordinates = '37.7556° N, 30.5566° E';
  assert.match(destinationPhoto('damascus', coordinates).alt, /Isparta/);
  assert.equal(destinationPhoto('damascus', '33.5138° N, 36.2765° E'), null);
  assert.equal(destinationPhoto('damascus', undefined), null);
  assert.equal(destinationPhoto('unknown', coordinates), null);
});
