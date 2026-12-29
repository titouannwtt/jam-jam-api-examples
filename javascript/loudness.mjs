// Native ITU-R BS.1770-4 Loudness & 4x True Peak measurement (POST /v1/audio/loudness).
// Requires an API key with the mastering:read scope.
// Usage: node javascript/loudness.mjs ../samples/test-tone.wav
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { request, run } from './lib.mjs';

run(async () => {
  const filePath = process.argv[2];
  if (!filePath) throw new Error('Usage: node loudness.mjs <audio-file>');
  const form = new FormData();
  form.append('file', new Blob([await readFile(filePath)]), basename(filePath));
  const res = await request('/audio/loudness', { method: 'POST', body: form });
  console.log(`loudness quota remaining: ${res.headers.get('x-loudness-quota-remaining') ?? 'n/a'}`);
  console.log(JSON.stringify(await res.json(), null, 2));
});
