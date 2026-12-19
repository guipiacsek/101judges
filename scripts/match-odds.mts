// Asks every judge the "Which judge are you?" questions once and saves the chance (0-100) they pick the first answer.
// Rerun after editing judges.json: npx tsx scripts/match-odds.mts   (about 14k tokens per question, not counted by the app's budget)
import fs from 'node:fs';
import { JUDGES, persona } from '../lib/judges.ts';
import { shuffle } from '../lib/vote.ts';

const key = fs.readFileSync('.env.local', 'utf8').match(/^OPENAI_API_KEY="?([^"\n]+)/m)![1];
const rule = JSON.parse(`"${fs.readFileSync('lib/server.ts', 'utf8').match(/const VOTE_RULE = '(.*)';/)![1]}"`);
const [input, output] = [process.argv[2] ?? 'match.json', process.argv[3] ?? 'match.json'];
const questions: { en: string[]; pt: string[]; odds: number[] }[] = JSON.parse(fs.readFileSync(input, 'utf8'));
let tokens = 0;

async function odds(judge: (typeof JUDGES)[number], [q, ...options]: string[]): Promise<number> {
  for (let attempt = 0; attempt < 5; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 1500 * 2 ** attempt));
    const order = shuffle([0, 1]);
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'gpt-5.4-mini-2026-03-17', reasoning_effort: 'none', max_completion_tokens: 64,
        messages: [{ role: 'system', content: persona(judge) + rule }, { role: 'user', content: `${q}\n\nOptions:\n${order.map((o, k) => `${'AB'[k]}. ${options[o]}`).join('\n')}` }],
      }),
      signal: AbortSignal.timeout(20_000),
    }).catch(() => null);
    if (!res?.ok) continue;
    const d = await res.json();
    tokens += d.usage.total_tokens;
    const n = (d.choices[0].message.content ?? '').match(/\d+(\.\d+)?/g)?.map(Number) ?? [];
    if (n.length === 2 && n[0] + n[1] > 0) return Math.round((100 * n[order.indexOf(0)]) / (n[0] + n[1]));
  }
  throw new Error(`${judge.name}: no answer to "${q}"`);
}

const todo = [...questions];
await Promise.all([0, 1, 2].map(async () => { // three questions at a time stays under the rate limit
  for (let q = todo.shift(); q; q = todo.shift()) q.odds = await Promise.all(JUDGES.map((j) => odds(j, q.en)));
}));
fs.writeFileSync(output, `[\n${questions.map((q) => JSON.stringify(q)).join(',\n')}\n]\n`);
console.log(`${questions.length} questions, ${tokens} tokens`);
