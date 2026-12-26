import test from 'node:test';
import assert from 'node:assert/strict';
import { render } from '../dist-ssr/entry-server.js';
import { GUIDES } from '../src/content/guidesData.js';
test('SSR renders every portal route and guide without crashing', () => {
  for (const route of ['/', '/docs', '/playground', '/guides', '/status', '/about', ...GUIDES.map((g) => `/guides/${g.id}`)]) {
    const html = render(route, 'https://india-crime-statistics-api.vercel.app');
    assert.ok(html.length > 200);
    assert.match(html, /<h1/i);
  }
});
