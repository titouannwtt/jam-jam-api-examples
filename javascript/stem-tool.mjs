// Stem Separation API (/v1/stem-tool/*): capabilities, submit, poll and signed download URLs.
// Usage:
//   node javascript/stem-tool.mjs capabilities
//   node javascript/stem-tool.mjs separate <audio-file> [fast|quality] [2|4] [mp3|flac]
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { idempotencyKey, json, request, run } from './lib.mjs';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FINAL = new Set(['done', 'failed', 'cancelled', 'expired']);

run(async () => {
  const [cmd = 'capabilities', filePath, model = 'fast', stems = '4', format = 'mp3'] = process.argv.slice(2);
  if (cmd === 'capabilities') {
    console.log(JSON.stringify(await json('/stem-tool/capabilities'), null, 2));
    return;
  }
  if (cmd !== 'separate' || !filePath) {
    throw new Error('Usage: node stem-tool.mjs {capabilities | separate <audio-file> [fast|quality] [2|4] [mp3|flac]}');
  }
  const form = new FormData();
  form.append('file', new Blob([await readFile(filePath)]), basename(filePath));
  form.append('model', model);
  form.append('stems', stems);
  form.append('format', format);
  const res = await request('/stem-tool/jobs', {
    method: 'POST',
    headers: { 'Idempotency-Key': idempotencyKey() },
    body: form,
  });
  let job = await res.json();
  console.log(`submitted stem job ${job.id} (${job.state})`);
  while (!FINAL.has(job.state)) {
    await sleep(3000);
    job = await json(`/stem-tool/jobs/${job.id}`);
    console.log(`${job.state} ${Math.round(job.processedSeconds ?? 0)}/${Math.round(job.durationSeconds ?? 0)}s`);
  }
  if (job.state !== 'done') {
    console.log(JSON.stringify(job, null, 2));
    return;
  }
  const zip = await json(`/stem-tool/jobs/${job.id}/files/stems.zip`);
  console.log('Signed ZIP URL (valid ~60s):', zip.url);
});
