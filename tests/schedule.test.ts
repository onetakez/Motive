import assert from 'node:assert/strict';
import { test } from 'node:test';
import { computeSlots, draw, settle } from '../src/lib/schedule';
import { QUOTES } from '../src/data/quotes';

const now = new Date(2026, 0, 10, 12, 10);
const hm = (t: number) => `${new Date(t).getHours()}:${new Date(t).getMinutes()}`;

test('hourly slots stay inside the window', () => {
  const s = computeSlots({ interval: 60, start: 9 * 60, end: 21 * 60 }, now, 60);
  assert.equal(s.length, 60);
  assert.equal(hm(s[0]), '13:0');
  assert.ok(s.every((t) => new Date(t).getHours() >= 9 && new Date(t).getHours() <= 21));
});
test('window over midnight', () => {
  const s = computeSlots({ interval: 120, start: 22 * 60, end: 2 * 60 }, now, 4);
  assert.deepEqual(s.map(hm), ['22:0', '0:0', '2:0', '22:0']);
});
test('equal start and end means all day without duplicates', () => {
  const s = computeSlots({ interval: 30, start: 0, end: 0 }, now, 100);
  assert.equal(new Set(s).size, 100);
  assert.equal(s[1] - s[0], 30 * 60000);
});
test('no repeats until the library is exhausted', () => {
  const all = QUOTES.map((q) => q.id);
  assert.equal(new Set(all).size, all.length);
  assert.equal(new Set(draw([], all, all.length).ids).size, all.length);
});
test('every quote is a unique Russian phrase', () => {
  assert.ok(QUOTES.every((q) => /[а-яё]/i.test(q.text) && !/[a-z]/i.test(q.text + (q.author ?? ''))));
  assert.equal(new Set(QUOTES.map((q) => q.text)).size, QUOTES.length);
});
test('pending quotes are returned to the bag', () => {
  const r = settle([{ id: 'a', at: 1 }, { id: 'b', at: 10 }], ['c'], 5);
  assert.deepEqual(r.delivered.map((e) => e.id), ['a']);
  assert.deepEqual(r.bag, ['b', 'c']);
});
