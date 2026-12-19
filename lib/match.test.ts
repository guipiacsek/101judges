import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { bestMatch } from './match.ts';

test('bestMatch picks the judge leaning the same way', () => {
  const odds = [[90, 10, 60], [10, 90, 60]]; // 2 questions, 3 judges
  assert.deepEqual(bestMatch([0, 1], odds), { judge: 0, agree: 2 });
  assert.deepEqual(bestMatch([1, 0], odds), { judge: 1, agree: 2 });
});

test('match.json fits the judges, and most of them can be a match', () => {
  const judges = JSON.parse(fs.readFileSync('judges.json', 'utf8'));
  const quiz: { en: string[]; pt: string[]; odds: number[] }[] = JSON.parse(fs.readFileSync('match.json', 'utf8'));
  for (const q of quiz) assert.deepEqual([q.en.length, q.pt.length, q.odds.length], [3, 3, judges.length]);
  const found = new Set<number>();
  for (let m = 0; m < 2 ** quiz.length; m++) found.add(bestMatch(quiz.map((_, i) => (m >> i) & 1), quiz.map((q) => q.odds)).judge);
  assert.ok(found.size >= 85, `only ${found.size} judges can be matched`);
});
