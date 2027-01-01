import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { searchBlog } from '../src/js/blog-search-query.mjs';

const lunr = createRequire(import.meta.url)('lunr');
const index = lunr(function () {
  this.ref('id');
  this.field('title');
  this.field('author');
  this.field('content');
  this.add({ id: '1', title: 'Ceph storage', author: 'A', content: 'RBD storage' });
  this.add({ id: '2', title: 'Other topic', author: 'B', content: 'Unrelated' });
});

test('preserves valid Lunr queries', () => {
  assert.deepEqual(searchBlog(index, 'title:ceph'), index.search('title:ceph'));
});

test('searches URLs and unknown field names as text', () => {
  for (const query of ['https://ceph.io', 'rbd:storage']) {
    assert.throws(() => index.search(query), { name: 'QueryParseError' });
    assert.ok(searchBlog(index, query).some(result => result.ref === '1'));
  }
});

test('matches capitalized words in queries Lunr cannot parse', () => {
  for (const query of ['https://Ceph.io', 'RBD:Storage']) {
    assert.ok(searchBlog(index, query).some(result => result.ref === '1'));
  }
});

test('propagates errors unrelated to query syntax', () => {
  const failure = new Error('index unavailable');
  assert.throws(() => searchBlog({ search() { throw failure; } }, 'ceph'), failure);
});
