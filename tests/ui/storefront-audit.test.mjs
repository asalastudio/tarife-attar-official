import test from 'node:test';
import assert from 'node:assert/strict';
import { pageMetadata } from '../../src/lib/storefront-metadata.ts';

test('storefront pages share the public URL and use one brand suffix', () => {
  for (const path of ['/', '/faq', '/journal/havana', '/field-journal/rosa-damascena-study']) {
    const description = 'Page description';
    const metadata = pageMetadata(path, 'Test', description);
    const url = 'https://www.tarifeattar.com' + path;
    assert.equal(metadata.alternates.canonical, url);
    assert.equal(metadata.openGraph.url, url);
    assert.equal(metadata.title.absolute, 'Test | Tarifé Attär');
    for (const preview of [metadata.openGraph, metadata.twitter]) {
      assert.equal(preview.title, metadata.title.absolute);
      assert.equal(preview.description, description);
    }
  }
});

test('both legacy product URL formats reach the renamed Atlas oils', async () => {
  const config = (await import('../../next.config.js')).default;
  const rules = await config.redirects();
  const names = {
    regatta: 'tangiers', 'dubai-musk': 'monaco', 'del-mar': 'big-sur',
    'del-mare': 'big-sur', 'pacific-moss': 'astoria', 'honey-oud': 'saana',
    'sicilian-oud': 'sicily', 'oud-and-tobacco': 'havana',
  };
  for (const [before, after] of Object.entries(names)) {
    for (const prefix of ['product', 'products']) {
      const path = `/${prefix}/${before}`;
      const rule = rules.find(r => r.source === path || r.source === `/${prefix}/:slug*`);
      assert.equal(rule?.destination, '/product/' + after, path);
    }
  }
});
