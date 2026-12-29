// Public Social Profiles API (read-only, requires social:read scope).
// Usage:
//   node javascript/social.mjs profile <handle>
//   node javascript/social.mjs songs <handle>
//   node javascript/social.mjs playlists <handle>
//   node javascript/social.mjs following
import { json, run } from './lib.mjs';

run(async () => {
  const [cmd = 'profile', handle] = process.argv.slice(2);
  if (cmd === 'following') {
    console.log(JSON.stringify(await json('/me/following?limit=20'), null, 2));
    return;
  }
  if (!handle) throw new Error('Usage: node social.mjs {profile|songs|playlists} <handle>');
  const h = encodeURIComponent(handle);
  if (cmd === 'profile') console.log(JSON.stringify(await json(`/users/${h}`), null, 2));
  else if (cmd === 'songs') console.log(JSON.stringify(await json(`/users/${h}/songs?limit=20`), null, 2));
  else if (cmd === 'playlists') console.log(JSON.stringify(await json(`/users/${h}/playlists?limit=20`), null, 2));
  else throw new Error('Unknown command');
});
