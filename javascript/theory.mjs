// Music Theory API examples: tunings, scales, chords, ChordPro transposition + Capo, key detection.
// Usage:
//   node javascript/theory.mjs tunings [guitar] [440]
//   node javascript/theory.mjs scales [D] [dorian]
//   node javascript/theory.mjs chord [Am7]
//   node javascript/theory.mjs transpose [2]
//   node javascript/theory.mjs detect-key
import { json, run } from './lib.mjs';

run(async () => {
  const [cmd = 'tunings', arg1, arg2] = process.argv.slice(2);
  if (cmd === 'tunings') {
    const inst = encodeURIComponent(arg1 ?? 'guitar');
    const a4 = encodeURIComponent(arg2 ?? '440');
    console.log(JSON.stringify(await json(`/theory/tunings?instrument=${inst}&a4=${a4}`), null, 2));
  } else if (cmd === 'scales') {
    const root = encodeURIComponent(arg1 ?? 'D');
    const id = encodeURIComponent(arg2 ?? 'dorian');
    console.log(JSON.stringify(await json(`/theory/scales?root=${root}&id=${id}`), null, 2));
  } else if (cmd === 'chord') {
    const symbol = encodeURIComponent(arg1 ?? 'Am7');
    console.log(JSON.stringify(await json(`/theory/chords/${symbol}`), null, 2));
  } else if (cmd === 'transpose') {
    const semitones = Number(arg1 ?? 2);
    const out = await json('/theory/transpose', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: '[Am]Amazing [F]grace how [C]sweet the [G/B]sound',
        semitones,
        suggestCapo: true,
      }),
    });
    console.log(JSON.stringify(out, null, 2));
  } else if (cmd === 'detect-key') {
    const out = await json('/theory/detect-key', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chords: ['Am', 'F', 'C', 'G', 'Am'] }),
    });
    console.log(JSON.stringify(out, null, 2));
  } else {
    throw new Error('Usage: node theory.mjs {tunings|scales|chord|transpose|detect-key} [args...]');
  }
});
