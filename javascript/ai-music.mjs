// AI Music Detection API (/v1/ai-music/*): availability, submit, poll and verdict handling.
// Verdicts returned to API keys: "signals-detected", "no-signals" or "inconclusive".
// Usage:
//   node javascript/ai-music.mjs availability
//   node javascript/ai-music.mjs analyze <audio-file>
//   node javascript/ai-music.mjs history
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { json, request, run } from './lib.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FINAL = new Set(['done', 'failed', 'cancelled']);

run(async () => {
  const [cmd = 'availability', filePath] = process.argv.slice(2);
  if (cmd === 'availability') {
    console.log(JSON.stringify(await json('/ai-music/availability'), null, 2));
    return;
  }
  if (cmd === 'history') {
    console.log(JSON.stringify(await json('/ai-music/history'), null, 2));
    return;
  }
  if (cmd !== 'analyze' || !filePath) {
    throw new Error('Usage: node ai-music.mjs {availability | analyze <audio-file> | history}');
  }
  const form = new FormData();
  form.append('file', new Blob([await readFile(filePath)]), basename(filePath));
  let job = await (await request('/ai-music/jobs', { method: 'POST', body: form })).json();
  console.log(`submitted AI detection job ${job.id} (${job.state})`);
  while (!FINAL.has(job.state)) {
    await sleep(2500);
    job = await json(`/ai-music/jobs/${job.id}`);
    console.log(`${job.state} ${job.progress ?? 0}%`);
  }
  if (job.result?.verdict === 'inconclusive') {
    console.log('Verdict is inconclusive: acoustic analyses disagreed or remained near threshold.');
  }
  console.log(JSON.stringify(job, null, 2));
});
