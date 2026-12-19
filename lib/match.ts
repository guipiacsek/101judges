// "Which judge are you?": finds the judge whose leanings point the same way as the visitor's answers.
// odds[q][j] = chance (0-100) that judge j picks the first answer to question q. answers[q] = 0 (first) or 1 (second).
export function bestMatch(answers: number[], odds: number[][]): { judge: number; agree: number } {
  // Compare each judge with the average judge, then by direction only, so strong-minded judges don't win every time.
  const z = odds.map((row) => {
    const mean = row.reduce((a, b) => a + b, 0) / row.length;
    const sd = Math.sqrt(row.reduce((a, b) => a + (b - mean) ** 2, 0) / row.length) || 1;
    return row.map((o) => (o - mean) / sd);
  });
  let judge = 0;
  let best = -Infinity;
  for (let j = 0; j < odds[0].length; j++) {
    const score = answers.reduce((s, a, q) => s + (a === 0 ? z[q][j] : -z[q][j]), 0) / (Math.hypot(...z.map((row) => row[j])) || 1);
    if (score > best) [judge, best] = [j, score];
  }
  return { judge, agree: answers.filter((a, q) => (a === 0 ? odds[q][judge] >= 50 : odds[q][judge] <= 50)).length };
}
