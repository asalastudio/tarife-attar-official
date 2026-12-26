import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePosition } from '../../src/lib/coordinates.ts';

test('destination links and chart positions preserve hemispheres and zeroes', () => {
  assert.deepEqual(parsePosition('0° N, 0° E'), { lat: 0, lon: 0, x: 720, y: 360 });
  assert.equal(parsePosition('23.1136° N, 82.3666° W').lon, -82.3666);
  assert.equal(parsePosition('2.3333° S, 34.8333° E').lat, -2.3333);
});
test('missing, ambiguous and out-of-range positions do not produce map links', () => {
  for (const value of [undefined, '', '30, 45', '91° S, 30° E', '12° N, 190° W']) {
    assert.equal(parsePosition(value), null);
  }
});
