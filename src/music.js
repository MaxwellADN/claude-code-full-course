import { writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

export async function searchTrack(tag) {
  const clientId = process.env.JAMENDO_CLIENT_ID;
  if (!clientId) throw new Error('JAMENDO_CLIENT_ID is missing');

  const url = new URL('https://api.jamendo.com/v3.0/tracks/');
  url.search = new URLSearchParams({
    client_id: clientId,
    format: 'json',
    limit: '5',
    fuzzytags: tag,
    audioformat: 'mp32',
  }).toString();

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Jamendo search failed: HTTP ${res.status}`);
  const data = await res.json();
  const first = data.results?.[0];
  if (!first) return null;

  return {
    name: first.name,
    artist: first.artist_name,
    duration: first.duration,
    audioUrl: first.audio,
    license: first.license_ccurl,
  };
}

export async function downloadTrack(track, destPath) {
  const res = await fetch(track.audioUrl);
  if (!res.ok) throw new Error(`Track download failed: HTTP ${res.status}`);
  await mkdir(dirname(destPath), { recursive: true });
  await writeFile(destPath, Buffer.from(await res.arrayBuffer()));
  return destPath;
}
