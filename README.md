<p align="center">
  <img src="assets/hero.svg" alt="Jam Jam API: turn a song into a songbook with one request. The Jam Jam mushroom plays the ukulele next to a song sheet, a chord diagram and the PDF, ChordPro, MIDI, MusicXML and synced lyrics outputs." width="100%">
</p>

<p align="center">Part of <b>Jam Jam</b>, a free browser AI mastering, 6-stem splitter, audio-to-guitar-tab &amp; chord toolkit (no sign-up): <a href="https://github.com/titouannwtt/jam-jam">overview</a> · <a href="https://jam-jam.org/mastering/">AI mastering</a> · <a href="https://jam-jam.org/landr-alternative/">LANDR alternative</a> · <a href="https://jam-jam.org/stem-splitter/">6-stem splitter</a> · <a href="https://jam-jam.org/melody-detector/">audio to guitar tab</a> · <a href="https://jam-jam.org/songsterr-alternative/">Songsterr alternative</a> · <a href="https://play.google.com/store/apps/details?id=com.jamjam">Android</a> · <a href="https://apps.apple.com/app/id6789986580">iOS</a> · <a href="https://github.com/titouannwtt/jam-jam-assets">models and sounds</a></p>

<p align="center">
  <a href="#quick-start"><b>Quick start</b></a> ·
  <a href="#audio-to-guitar-tab-pdf-ascii-json-midi-musicxml"><b>Audio to Guitar Tab</b></a> ·
  <a href="#music-theory-and-loudness"><b>Theory &amp; Loudness</b></a> ·
  <a href="#stem-separation-ai-music-detection-and-social"><b>Stems, AI Detection &amp; Social</b></a> ·
  <a href="#mastering"><b>Mastering</b></a> ·
  <a href="#api-keys-and-scopes"><b>Keys and scopes</b></a> ·
  <a href="#main-endpoints"><b>Endpoints</b></a>
</p>

## What is this?

Runnable examples for the [Jam Jam](https://jam-jam.org/?utm_source=github&utm_medium=repo&utm_campaign=api-examples) REST API, in `curl`, JavaScript (Node 20+, no dependency) and Python (3.10+, `requests`). The API turns audio files (MP3, WAV, FLAC, M4A, AAC, OGG, OPUS, AIFF, WebM), music files, links and text into playable guitar tablature (`pdf-tab`, `pdf-sheet`, `ascii-tab`, `melody-json`, `midi`, `musicxml`), a songbook (chords, lyrics, structure) or portable exports, with the same engine as the Jam Jam app.

What comes out: printable guitar tablature PDF (`pdf-tab`), sheet music PDF (`pdf-sheet`), 6-string ASCII tab (`ascii-tab`), structured melody JSON (`melody-json`), MIDI, MusicXML, Jam Jam's songbook format, chord PDFs, plain text, ChordPro, PNG, HTML and synced lyrics (`.lrc`, `.srt`). The API can also read and write your private notebook (songs and playlists), read what other accounts have published, and [master an audio file](#mastering) on the server.

- **Base URL:** `https://jam-jam.org/api/v1`
- **Contract (OpenAPI 3):** <https://jam-jam.org/api/v1/openapi.json> (source of truth, read it for every field)
- **Documentation:** [jam-jam.org/developers](https://jam-jam.org/developers/?utm_source=github&utm_medium=repo&utm_campaign=api-examples) · [MCP server repo (`jam-convert-mcp`)](https://github.com/titouannwtt/jam-convert-mcp) · [npm (`@jam-jam/convert-mcp`)](https://www.npmjs.com/package/@jam-jam/convert-mcp)
- **Server compute quotas vs local browser tools:** heavy server jobs (mastering renders, stem separation, audio conversion) enforce server API quotas to keep compute reliable. For interactive single-track work with zero server load, use the 100% local browser tools ([AI Mastering](https://jam-jam.org/mastering/), [6-Stem Splitter](https://jam-jam.org/stem-splitter/), [Audio to Guitar Tab](https://jam-jam.org/melody-detector/)) with no sign-up.

The examples were written against contract version 0.7.0. If this README and the contract ever disagree, the contract wins.

## Quick start

**1. Get an API key.** Open **Settings, API keys** in Jam Jam (on the web: <https://jam-jam.org/app/prefs/api-keys>) and create a key. Tick the scopes you need: `convert:read` and `convert:write` are enough for the examples below (details in [API keys and scopes](#api-keys-and-scopes)).

**2. Load it.** The key starts with `jj_live_` and is shown once. Copy it into `.env`:

```sh
cp .env.example .env     # then edit .env
set -a; . ./.env; set +a # load it into your shell
```

**3. Convert a song.** From the repository root, with the sample [`samples/amazing-grace.cho`](samples/amazing-grace.cho), a public domain song:

```sh
curl/03-convert-text.sh txt                 # ChordPro text -> plain text, prints the job (note its "id")
curl/04-poll-job.sh <job_id>                # poll until done
curl/06-download-result.sh <job_id>         # saves the file in ./out
```

That is the whole loop. The same thing exists in [JavaScript](#javascript-node-20-no-dependency) and [Python](#python-310) below.

## Examples

All examples read `JAM_JAM_API_KEY` from the environment and run from anywhere in the repository. The default source is [`samples/amazing-grace.cho`](samples/amazing-grace.cho).

### curl

```sh
curl/01-list-formats.sh                     # no key needed
curl/03-convert-text.sh txt                 # ChordPro text -> plain text, prints the job (note its "id")
curl/04-poll-job.sh <job_id>                # poll until done
curl/06-download-result.sh <job_id>         # saves the file in ./out
curl/07-download-songbook.sh <job_id>       # the songbook JSON
curl/15-audio-to-guitar-tab.sh solo.mp3 pdf-tab   # MP3/WAV/FLAC -> printable guitar tab PDF
```

## Audio to Guitar Tab (PDF, ASCII, JSON, MIDI, MusicXML)

Transcribe any local audio file (MP3, WAV, FLAC, M4A, AAC, OGG, OPUS, AIFF, WebM) into a printable guitar tab PDF (`pdf-tab`), sheet music PDF (`pdf-sheet`), 6-string ASCII tab (`ascii-tab`), structured melody JSON (`melody-json`), `midi`, or `musicxml` through `POST /api/v1/jobs` (or via MCP with `jj_convert_file` in `@jam-jam/convert-mcp`):

```sh
# curl
curl/15-audio-to-guitar-tab.sh riff.mp3 pdf-tab guitar standard
curl/04-poll-job.sh <job_id>
curl/06-download-result.sh <job_id>

# JavaScript (Node 20+)
node javascript/audio-to-guitar-tab.mjs riff.mp3 --output pdf-tab --tuning drop-d --capo auto
node javascript/audio-to-guitar-tab.mjs riff.mp3 --output ascii-tab

# Python (3.10+)
python python/audio_to_guitar_tab.py riff.mp3 --output pdf-tab --detail balanced
python python/audio_to_guitar_tab.py riff.mp3 --output melody-json
```

Other scripts: `02-convert-file.sh` (upload), `05-follow-job-sse.sh` (Server-Sent Events), `08-usage.sh`.

The same thing by hand:

```sh
curl -X POST https://jam-jam.org/api/v1/jobs \
  -H "Authorization: Bearer $JAM_JAM_API_KEY" \
  -H "Idempotency-Key: my-first-job-$(date +%s)" \
  -F file=@samples/amazing-grace.cho \
  -F inputFormat=chordpro \
  -F output=pdf-chords
```

### JavaScript (Node 20+, no dependency)

```sh
cd javascript
node list-formats.mjs [inputFormat]
node convert.mjs text                                  # the sample song -> pdf-chords
node convert.mjs text ../samples/amazing-grace.cho --output txt
node convert.mjs file ../samples/amazing-grace.cho --output chordpro --input chordpro
node convert.mjs url https://example.com/a-page-you-may-convert --output songbook
node follow-events.mjs <job_id>
node usage.mjs
node notebook.mjs list     # needs carnet:read
node notebook.mjs add      # needs carnet:write, adds a public domain song
```

<details>
<summary><b>The core of it</b> (<code>lib.mjs</code>)</summary>

```js
const API = 'https://jam-jam.org/api/v1';
const headers = process.env.JAM_JAM_API_KEY
  ? { Authorization: `Bearer ${process.env.JAM_JAM_API_KEY}` }
  : {};

let res = await fetch(`${API}/jobs`, {
  method: 'POST',
  headers: { ...headers, 'Content-Type': 'application/json', 'Idempotency-Key': crypto.randomUUID() },
  body: JSON.stringify({ text: '{title: Demo}\n[C]Hello [G]world', inputFormat: 'chordpro', output: 'txt' }),
});
let job = await res.json();

while (!['done', 'failed', 'cancelled'].includes(job.phase)) {
  await new Promise((r) => setTimeout(r, (Number(res.headers.get('retry-after')) || 2) * 1000));
  res = await fetch(`${API}/jobs/${job.id}`, { headers });
  job = await res.json();
}
```

</details>

### Python (3.10+)

```sh
cd python
pip install -r requirements.txt
python list_formats.py [input_format]
python convert.py text                                 # the sample song -> pdf-chords
python convert.py file ../samples/amazing-grace.cho --output txt --input chordpro
python convert.py url https://example.com/a-page-you-may-convert --output songbook
python follow_events.py <job_id>
python usage.py
python notebook.py list    # needs carnet:read
python notebook.py add     # needs carnet:write
```

<details>
<summary><b>The core of it</b> (<code>jamjam.py</code>)</summary>

```python
import os, time, uuid, requests

API = "https://jam-jam.org/api/v1"
HEADERS = {"Authorization": f"Bearer {os.environ['JAM_JAM_API_KEY']}"} if os.environ.get("JAM_JAM_API_KEY") else {}

res = requests.post(f"{API}/jobs", headers={**HEADERS, "Idempotency-Key": str(uuid.uuid4())},
                    json={"text": "{title: Demo}\n[C]Hello [G]world", "inputFormat": "chordpro", "output": "txt"})
res.raise_for_status()
job = res.json()

while job["phase"] not in ("done", "failed", "cancelled"):
    time.sleep(int(res.headers.get("Retry-After") or 2))
    res = requests.get(f"{API}/jobs/{job['id']}", headers=HEADERS)
    job = res.json()
```

</details>

## Music Theory and Loudness

The REST API exposes instant pure-CPU music theory routes (no upload, sub-millisecond response) and native Rust ITU-R BS.1770-4 loudness metering:

- **Public catalog lookups (no scope required; include your API key when calling through Cloudflare WAF):**
  - `GET /v1/theory/tunings?instrument=guitar&a4=440` (21 instruments, 79 tunings, custom `a4` between 380 and 480 Hz)
  - `GET /v1/theory/scales?root=D&id=dorian` (16 scales with intervals, notes and pitch classes)
  - `GET /v1/theory/chords?root=C&family=minor` (36 chord qualities) and `GET /v1/theory/chords/{symbol}` (supports sharps and slash chords URL-encoded, e.g. `Am7`, `C%23m7`, `G%2FB`)
- **ChordPro transposition, optimal guitar Capo and key detection (`convert:read`):**
  - `POST /v1/theory/transpose`: transposes ChordPro brackets or chord lines and returns top-3 optimal guitar Capo positions (`0..11`) scored by open-chord playability
  - `POST /v1/theory/detect-key`: detects harmonic key, relative key, confidence and ranked candidates from a chord progression
- **Native ITU-R BS.1770-4 loudness meter (`mastering:read`):**
  - `POST /v1/audio/loudness`: measures Integrated/Short-Term/Momentary LUFS, Loudness Range (LRA), 4x True Peak (dBTP), sample peak (dBFS), mono-fold loudness and streaming gain targets (Spotify, Apple Music, YouTube, Tidal, SoundCloud, EBU R128)

```sh
# curl
curl/16-theory.sh tunings guitar 432
curl/16-theory.sh scales D dorian
curl/16-theory.sh chord "G/B"
curl/16-theory.sh transpose 2
curl/16-theory.sh detect-key
curl/17-audio-loudness.sh samples/test-tone.wav

# JavaScript (Node 20+)
node javascript/theory.mjs transpose 2
node javascript/theory.mjs detect-key
node javascript/loudness.mjs samples/test-tone.wav

# Python (3.10+)
python python/theory.py transpose 2
python python/theory.py detect-key
python python/loudness.py samples/test-tone.wav
```

## Stem Separation, AI Music Detection and Social

- **Stem Separation (`/v1/stem-tool/*`, scopes `convert:read` + `stems:write`):** separate into 2 (`vocals`, `instrumental`) or 4 (`vocals`, `drums`, `bass`, `other`) stems as 320 kbps MP3 or 24-bit FLAC, then collect signed 60-second download URLs (`stems.zip` or individual files).
- **AI Music Detection (`/v1/ai-music/*`, scopes `queue:read` + `audio:write`):** dual spectral and temporal audio analysis returning `signals-detected`, `no-signals`, or `inconclusive` (when spectral and temporal signals disagree or stay near threshold).
- **Public Social Profiles (`/v1/users/{handle}*`, `/v1/me/following`, scope `social:read`):** read-only access to published profiles, songs and playlists.

```sh
# curl
curl/18-stem-tool.sh capabilities
curl/18-stem-tool.sh submit track.mp3 fast 4 mp3
curl/19-ai-music-detection.sh availability
curl/19-ai-music-detection.sh submit track.mp3
curl/20-social-profile.sh profile moutonneux

# JavaScript (Node 20+)
node javascript/stem-tool.mjs separate track.mp3 fast 4 flac
node javascript/ai-music.mjs analyze track.mp3
node javascript/social.mjs songs moutonneux

# Python (3.10+)
python python/stem_tool.py separate track.mp3 fast 4 mp3
python python/ai_music.py analyze track.mp3
python python/social.py songs moutonneux
```

## How a job works

<p align="center"><img src="assets/job-lifecycle.svg" alt="Send a file, a URL or text to POST /jobs. The job goes from queued to running to done; follow it by polling GET /jobs/{id} with Retry-After, or with Server-Sent Events. Then download the result file or the songbook JSON. Files and results expire after 24 hours." width="100%"></p>

1. **Start.** `POST /jobs` takes a file (`multipart/form-data`), a URL or text (`application/json`). It answers `202` with a job; a replayed `Idempotency-Key` answers `200` with the same job.
2. **Follow.** Poll `GET /jobs/{id}` and honour `Retry-After`, or open `GET /jobs/{id}/events` for the same progress as Server-Sent Events (`state`, `done`, `error`, `ping`).
3. **Download.** `GET /jobs/{id}/result` gives the main result file (`?artifact=<id>` for another one), and `GET /jobs/{id}/result/songbook` the songbook JSON, available after any successful job.

The job fields used here: `id`, `phase` (`queued`, `running`, `done`, `failed`, `cancelled`), `percent`, `inputFormat`, `outputFormat`, `expiresAt`, `steps`, `artifacts` (`id`, `kind`, `format`, `mediaType`, `bytes`, `sha256`, `filename`), `problem` (set when `phase` is `failed`) and `links`.

## Mastering

Jam Jam masters your track on the server: it analyses the file, balances the tone, tames sibilance, adjusts the stereo width and brings the level to a loudness target (streaming, podcast, club...), with the same settings as the free web tool at <https://jam-jam.org/app/mastering> (the server render is reproducible, but not bit for bit the browser export). Upload an audio file, pick a preset, download a 48 kHz WAV. On the server, the same file, settings and `engineVersion` give the same output.

- **Input:** WAV, MP3, FLAC, Ogg, AAC, M4A and similar, 200 MB and 10 minutes at most. Mono or stereo (beyond two channels, the first two are used).
- **Output:** a WAV at 48 kHz, 16-bit (`format=wav-pcm16`, the default), 24-bit (`wav-pcm24`) or 32-bit float (`wav-f32`), named `<name>-master.wav`. Kept for 24 hours; downloading again is free.
- **Presets:** five are built in and read-only, used as `preset=builtin:<id>`: `builtin:balanced`, `builtin:warm`, `builtin:bright`, `builtin:punchy`, `builtin:crushed`. You can save up to 50 of your own (name of 60 characters at most) and use their uuid. Or send the settings inline as `settings`. A render takes exactly one of `preset` and `settings`.
- **Settings** (`MasteringSettingsV1`, current `engineVersion: 12`): `autoEq`, `deEss`, `width`, `loudness`, `destruct` (`0..200`, step `1`), `lows`, `mids`, `highs` (`-18..+18 dB`, step `0.1`), a `target` (`streaming`, `apple`, `deezer`, `podcast`, `club`) and `normalize`. Live ranges and steps are always returned by `GET /mastering/capabilities`; a value outside its range or off its step answers `422 invalid-settings` with one entry per problem. Example: [`samples/mastering-settings.json`](samples/mastering-settings.json).
- **Availability and rate control:** `GET /mastering/capabilities` with your key returns live capabilities (`renderAllowed`, `quota`) and a render answers `X-Mastering-Quota-*` headers. A render is counted when submitted and refunded if it fails or is cancelled; exceeding the server rate returns `429 quota-exhausted` with a `Retry-After` header.
- **Idempotency:** `Idempotency-Key` is required on every Mastering write: 16 to 80 characters among `A-Za-z0-9_-` (the examples use a fresh UUID). Replaying it with the same body returns the same result without a second charge.

The flow is the one of a conversion: `POST /mastering/jobs` (`202`), poll `GET /mastering/jobs/{id}` honouring `Retry-After` until `status` is `done` (it goes through `queued`, `decoding`, `analyzing`, `rendering`; the other final states are `failed`, `cancelled` and `expired`), then `GET /mastering/jobs/{id}/result`. The finished job carries a `report` with the loudness before and after. An account has one active render and three waiting at most.

Create a key with `mastering:read` and `mastering:write` (see [API keys and scopes](#api-keys-and-scopes)). `samples/make-test-tone.py` writes a 5-second synthetic WAV, so you can try without your own track.

```sh
python3 samples/make-test-tone.py                                  # writes samples/test-tone.wav
curl/09-mastering-capabilities.sh                                  # limits, ranges, built-in presets
curl/10-mastering-create-preset.sh "My warm preset"                # saves samples/mastering-settings.json, prints the preset id
curl/11-mastering-render.sh samples/test-tone.wav                  # built-in preset builtin:balanced, prints the job
curl/11-mastering-render.sh samples/test-tone.wav builtin:warm wav-f32
curl/11-mastering-render.sh samples/test-tone.wav samples/mastering-settings.json   # custom settings, sent inline
curl/12-mastering-poll.sh <job_id>                                 # until done, prints the report
curl/13-mastering-download.sh <job_id>                             # saves ./out/<name>-master.wav
curl/14-mastering-delete.sh job <job_id>                           # or: preset <preset_id>
```

```sh
# Node 20+
cd javascript
node mastering.mjs capabilities
node mastering.mjs master ../samples/test-tone.wav --preset builtin:warm
node mastering.mjs master song.mp3 --settings ../samples/mastering-settings.json --format wav-f32
node mastering-batch.mjs ~/Music/mixes --preset builtin:balanced   # a whole folder, one file after the other

# Python 3.10+
cd python
python mastering.py capabilities
python mastering.py create-preset "My warm preset"
python mastering.py master ../samples/test-tone.wav --preset builtin:warm
python mastering_batch.py ~/Music/mixes --preset builtin:balanced
```

The batch scripts skip a file whose `<name>-master.wav` already exists (so you can rerun them after an interruption) and stop at the first `403`, or at a `429` that asks for a long wait.

**Errors.** As everywhere in the API, an error is `application/problem+json` with a stable `code`. The examples print a plain message for:

| Status | `code` | Meaning |
|---|---|---|
| 401 | | missing or invalid key |
| 403 | `insufficient-scope` | the key lacks `mastering:read` or `mastering:write` |
| 409 | `not-ready` | the result is requested before the render is finished |
| 410 | `expired` | the 24 hours are over |
| 413, 415, 422 | | file too large, unsupported file, audio over 10 minutes, invalid settings (read `errors[]`), `idempotency-conflict` |
| 429 | `quota-exhausted` or a rate limit | wait `Retry-After` seconds, do not retry in a loop |

Only master audio you hold the rights over. Documentation: [jam-jam.org/developers](https://jam-jam.org/developers/?utm_source=github&utm_medium=repo&utm_campaign=api-examples). The free tool, in the browser: <https://jam-jam.org/app/mastering>.

## API keys and scopes

<p align="center"><img src="assets/api-key-scopes.svg" alt="An example key for a conversion script has convert:read and convert:write ticked. It can start, follow and download jobs; the notebook and social endpoints answer 403 insufficient-scope." width="100%"></p>

- Create keys in the app (web or mobile): **Settings, API keys** (on the web: <https://jam-jam.org/app/prefs/api-keys>).
- **Tick the scopes you need.** A key cannot be widened afterwards: create another one and revoke the old one.
- The key starts with `jj_live_` and is shown once. You can have up to 5 keys per account, each revocable at any time.
- Never commit a real key (`.env` is in `.gitignore`).

| Scope | What it allows |
|---|---|
| `convert:read` | `GET /jobs/{id}`, `/jobs/{id}/events`, `/jobs/{id}/result*`, `/me/usage` |
| `convert:write` | `POST /jobs`, `DELETE /jobs/{id}` |
| `carnet:read` | `GET /me/songs*`, `GET /me/playlists*`, `/me/usage` |
| `carnet:write` | `POST/PUT/PATCH/DELETE` on `/me/songs*` and `/me/playlists*`, `/me/usage` |
| `social:read` | `GET /users/{handle}*`, `/me/followers`, `/me/following`, `/me/usage` |
| `mastering:read` | `GET /mastering/presets`, `GET /mastering/jobs/{id}`, `GET /mastering/jobs/{id}/result` |
| `mastering:write` | `POST /mastering/presets`, `DELETE /mastering/presets/{id}`, `POST /mastering/jobs`, `DELETE /mastering/jobs/{id}` |
| `stems:write`, `audio:write`, `queue:read` | stem separation and the audio processing queue, see the contract |

A missing scope answers `403` with `code: insufficient-scope`. Give an integration only what it needs: converting needs `convert:write` and `convert:read`; importing songs into your notebook adds `carnet:write`.

### Anonymous calls

`GET /formats`, `GET /health` and `GET /openapi.json` need no key. The contract also describes anonymous conversions (no `Authorization` header, a very small quota).

> [!NOTE]
> In practice the anti-bot protection in front of the API can answer `403` (an HTML challenge, not an API error) to scripts that send no key, so plan on using a key. The examples only send the `Authorization` header when `JAM_JAM_API_KEY` is set.

## Usage and rate control

The API exposes live usage balances, windows and reset times for your key through `GET /me/usage`, `GET /mastering/capabilities`, `GET /stem-tool/capabilities` and the response headers (`X-Quota-*`, `X-Read-Quota-*`, `X-Write-Quota-*`, `X-Mastering-Quota-*`). Going over a server compute counter answers `429` with a `Retry-After` header: wait that long instead of retrying in a loop.

## Main endpoints

| Method | Path | Scope | What it does |
|---|---|---|---|
| GET | `/formats` | none | Input and output formats this server serves, with limits and tiers |
| POST | `/jobs` | `convert:write` | Start a conversion: a file (`multipart/form-data`), a URL or text (`application/json`) |
| GET | `/jobs/{id}` | `convert:read` | Job state (poll, honour `Retry-After`) |
| GET | `/jobs/{id}/events` | `convert:read` | The same progress as Server-Sent Events (`state`, `done`, `error`, `ping`) |
| GET | `/jobs/{id}/result` | `convert:read` | Download the main result file (`?artifact=<id>` for another one) |
| GET | `/jobs/{id}/result/songbook` | `convert:read` | The songbook JSON, available after any successful job |
| DELETE | `/jobs/{id}` | `convert:write` | Cancel a job and erase its files |
| GET | `/me/usage` | any of `convert:read`, `carnet:read`, `carnet:write`, `social:read` | Quota balances and the scopes of your key |
| GET, POST | `/me/songs` | `carnet:read`, `carnet:write` | List (cursor pagination) or add a song to your private notebook |
| GET, PUT, PATCH, DELETE | `/me/songs/{songId}` | `carnet:read`, `carnet:write` | One song |
| GET, POST | `/me/playlists` | `carnet:read`, `carnet:write` | List or create playlists |
| GET, PUT, PATCH, DELETE | `/me/playlists/{playlistId}` | `carnet:read`, `carnet:write` | One playlist |
| GET | `/mastering/capabilities` | none | Limits, setting ranges, loudness targets, built-in presets, and (with a key) whether you may render and your balance |
| GET, POST | `/mastering/presets` | `mastering:read`, `mastering:write` | List or save your Mastering presets |
| DELETE | `/mastering/presets/{id}` | `mastering:write` | Delete a preset |
| POST | `/mastering/jobs` | `mastering:write` | Upload an audio file and start its mastering |
| GET, DELETE | `/mastering/jobs/{id}` | `mastering:read`, `mastering:write` | Job state with the loudness before and after, or cancel and erase |
| GET | `/mastering/jobs/{id}/result` | `mastering:read` | Download the mastered WAV |
| GET | `/users/{handle}`, `/users/{handle}/songs`, `/users/{handle}/playlists`, `/me/followers`, `/me/following` | `social:read` | Read-only view of published profiles |
| GET | `/theory/tunings`, `/theory/scales`, `/theory/chords`, `/theory/chords/{symbol}` | none | Music theory catalogs (21 instruments, 79 tunings, 16 scales, 36 chord qualities) |
| POST | `/theory/transpose`, `/theory/detect-key` | `convert:read` | ChordPro/chord-line transposer with optimal guitar Capo suggestions, and harmonic key detection |
| POST | `/audio/loudness` | `mastering:read` | Native ITU-R BS.1770-4 LUFS, LRA, 4x True Peak and streaming platform targets |
| GET, POST, DELETE | `/stem-tool/capabilities`, `/stem-tool/jobs*` | `convert:read`, `stems:write` | Stem separation (2 or 4 stems, MP3 320k or FLAC 24-bit) |
| GET, POST, DELETE | `/ai-music/availability`, `/ai-music/jobs*`, `/ai-music/history` | `queue:read`, `audio:write` | AI music acoustic signal analysis (`signals-detected`, `no-signals`, `inconclusive`) |

The contract also covers the audio processing queue (`/audio`, `/queue`) and stem separation (`/stem-tool/*`). There is no social write: following, publishing and liking stay gestures made in the app (the only exception is the `publish` field on a song you own, with an explicit rights declaration).

## Formats

Ask the server, do not guess: `GET /formats` lists every format with `served: true|false`. Pass the id in `inputFormat` and `output`.

```sh
curl https://jam-jam.org/api/v1/formats                    # everything
curl "https://jam-jam.org/api/v1/formats?input=chordpro"   # what can be produced from ChordPro, and why not
```

A few things worth knowing, all visible in that response:

- `output` ids are things like `songbook`, `pdf-chords`, `pdf-lyrics`, `txt`, `chordpro`, `html`, `png`, `lrc`, `srt`, `midi`, `musicxml`. Note that `pdf-songbook` is an **input** id (a PDF made by Jam Jam), not an output.
- The songbook JSON is available from `GET /jobs/{id}/result/songbook` after any successful job.
- An output only makes sense when the source carries what it needs: `midi` and `musicxml` need a melody, `lrc` and `srt` need timing. `?input=` tells you with `allowed` and `reason`.
- Each input specifies its own file-size and duration parameters (`maxBytes`, `maxPages`, `maxDurationS`).

## Give the API to an AI assistant

The contract is written to be read by an agent. Give your assistant two things, or use the official MCP server below.

1. The address of the contract: `https://jam-jam.org/api/v1/openapi.json`
2. An API key limited to the scopes the task needs (for example `convert:read` and `convert:write` to convert, plus `carnet:write` to file the result in your notebook). Pass it as `Authorization: Bearer <key>`; do not paste it in a shared conversation you do not control.

A prompt that works well:

> Read https://jam-jam.org/api/v1/openapi.json. Call GET /formats first and only use ids with served=true. Send an Idempotency-Key on every write. On a 429, wait for Retry-After. Use GET /me/usage to check my quota and scopes before starting.

Revoke the key in the app when the task is done.

### Official MCP server

For assistants that speak the [Model Context Protocol](https://modelcontextprotocol.io) (Claude Desktop, Claude Code, Cursor and other MCP clients), the official server [`@jam-jam/convert-mcp`](https://www.npmjs.com/package/@jam-jam/convert-mcp) exposes the same API as typed tools: conversion, your notebook (read and write), public profiles and Mastering. It only offers the tools that the scopes of your key allow.

```json
{
  "mcpServers": {
    "jam-jam": {
      "command": "npx",
      "args": ["-y", "@jam-jam/convert-mcp"],
      "env": { "JAM_JAM_API_KEY": "jj_live_..." }
    }
  }
}
```

The same server masters audio: `jj_mastering_capabilities`, `jj_list_mastering_presets`, `jj_create_mastering_preset`, `jj_master_audio` (a file, with a preset or inline settings) and `jj_mastering_get_job`, with the `mastering:read` and `mastering:write` scopes. You can ask an assistant: "Master `~/Music/mix.wav` with the warm preset and tell me the loudness before and after."

The key goes in the environment, never on a command line. Full list of tools and options: the [package page](https://www.npmjs.com/package/@jam-jam/convert-mcp) and [jam-jam.org/developers](https://jam-jam.org/developers/?utm_source=github&utm_medium=repo&utm_campaign=api-examples).

## Errors, retries, retention

- Every error is an `application/problem+json` object ([RFC 9457](https://www.rfc-editor.org/rfc/rfc9457)) with `type`, `title`, `status` and a stable `code` to test (`insufficient-scope`, `quota-exhausted`, `unsupported-pair`, `invalid-token`, and so on, listed in the contract). Quota errors also carry `retryAfter` and the `quota` state.
- Put an `Idempotency-Key` header (up to 200 characters) on every write. Replaying the same key and body returns the same result without a second charge (for notebook writes, the same key with a different body is `422 idempotency-conflict`).
- Uploaded files and generated results are deleted 24 hours after the job was created (`expiresAt`). After that, `GET /jobs/{id}/result*` answers `410`. There is no longer retention, including after a failure.
- Your notebook is private: an id that does not exist and an id that belongs to someone else give the same `404`.

## Rights

Only convert content you have the right to use, and only submit audio you hold the rights over. The sample in [`samples/`](samples/amazing-grace.cho) is "Amazing Grace": the words are by John Newton (1779) and the melody is traditional, both in the public domain; the chord marks are a simple harmonization written for this repository. Please keep your own demos to public domain or your own material too.

## Security

See [SECURITY.md](SECURITY.md).

## License

The examples in this repository are released under the [MIT License](LICENSE). The Jam Jam API and service are governed by the [Jam Jam terms](https://jam-jam.org/terms/) and [privacy policy](https://jam-jam.org/privacy-policy/); the license of this repository does not cover them.
