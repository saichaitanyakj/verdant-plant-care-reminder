import test from 'node:test';
import assert from 'node:assert/strict';
import { nextOccurrence } from '../utils/recurrence.js';

test('advances daily and custom reminder intervals', () => {
  const start = new Date(2026, 4, 8, 9, 30);
  assert.equal(nextOccurrence(start, 'daily').getTime(), new Date(2026, 4, 9, 9, 30).getTime());
  assert.equal(nextOccurrence(start, 'custom', 5).getTime(), new Date(2026, 4, 13, 9, 30).getTime());
});

test('keeps monthly reminders on the last valid day of shorter months', () => {
  const start = new Date(2026, 0, 31, 8, 15);
  assert.equal(nextOccurrence(start, 'monthly').getTime(), new Date(2026, 1, 28, 8, 15).getTime());
});
