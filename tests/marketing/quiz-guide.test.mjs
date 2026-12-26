import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { territories, recommendations, questions, handles } from '../../src/lib/quiz/guide.ts';
import { scoreTerritory } from '../../src/lib/quiz/scoring.ts';

test('each scent family has a distinct photo and a complete five-answer route', () => {
  assert.equal(questions.length, 5);
  assert.equal(new Set(Object.values(territories).map(t => t.image)).size, 4);
  for (const [id, territory] of Object.entries(territories)) {
    assert.ok(existsSync('public/destinations/' + territory.image + '.jpg'));
    const answers = questions.map(q => q.options.map(([, target]) => target).filter(target => id === target));
    assert.ok(answers.every(a => a.length === 1));
    assert.equal(scoreTerritory(answers), id);
    assert.equal(recommendations(id, handles).length, 2);
    assert.deepEqual(recommendations(id, []), []);
  }
});

test('the available attars complement the matching families and are replaced when sold out', () => {
  for (const [id, slug] of [['EMBER','mukhallat'], ['PETAL','mukhallat'], ['TERRA','majmua']]) {
    assert.ok(recommendations(id, handles).some(([s]) => s === slug));
    const others = recommendations(id, handles.filter(s => s !== slug));
    assert.equal(others.length, 2);
    assert.ok(!others.some(([s]) => s === slug));
  }
  assert.deepEqual(recommendations('TIDAL', ['majmua', 'mukhallat']), []);
});
