// Converts an audio file (MP3, WAV, FLAC, M4A, AAC, OGG, OPUS, AIFF, WebM) to a guitar tab PDF
// or to pdf-sheet, ascii-tab, melody-json, midi, musicxml.
//
//   node audio-to-guitar-tab.mjs <audio_path> [--output pdf-tab] [--instrument guitar] [--tuning standard] [--capo 0] [--detail balanced]
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { parseArgs } from 'node:util';
import { createJob, downloadResult, run, waitForJob } from './lib.mjs';

await run(async () => {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: {
      output: { type: 'string', default: 'pdf-tab' },
      instrument: { type: 'string', default: 'guitar' },
      tuning: { type: 'string', default: 'standard' },
      capo: { type: 'string' },
      detail: { type: 'string', default: 'balanced' },
      'start-sec': { type: 'string' },
      'end-sec': { type: 'string' },
    },
  });
  const [audioPath] = positionals;
  if (!audioPath) {
    throw new Error('usage: node audio-to-guitar-tab.mjs <audio_path> [--output pdf-tab|pdf-sheet|ascii-tab|melody-json|midi|musicxml]');
  }

  const options = {
    instrument: values.instrument,
    tuning: values.tuning,
    detail: values.detail,
  };
  if (values.capo !== undefined) options.capo = values.capo === 'auto' ? 'auto' : Number(values.capo);
  if (values['start-sec'] !== undefined) options.startSec = Number(values['start-sec']);
  if (values['end-sec'] !== undefined) options.endSec = Number(values['end-sec']);

  const body = new FormData();
  body.append('file', new Blob([await readFile(audioPath)]), basename(audioPath));
  body.append('inputFormat', 'audio-file');
  body.append('output', values.output);
  body.append('options', JSON.stringify(options));

  let job = await createJob(body);
  console.log('job:', job.id, `(${job.inputFormat} -> ${job.outputFormat}), expires ${job.expiresAt}`);
  job = await waitForJob(job.id);

  if (job.phase !== 'done') {
    console.error('not done:', job.phase, job.problem ? `${job.problem.code}: ${job.problem.detail ?? job.problem.title}` : '');
    process.exitCode = 1;
    return;
  }
  console.log('artifacts:', job.artifacts.map((a) => `${a.filename} (${a.mediaType}, ${a.bytes} bytes)`).join(', '));
  console.log('saved:', await downloadResult(job.id));
});
