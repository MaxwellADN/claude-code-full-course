import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

export async function searchGifs(query) {
  const key = process.env.GIPHY_API_KEY;
  if (!key) {
    throw new Error('GIPHY_API_KEY is not set; add it to .env or the environment');
  }

  const words = String(query).split(/\s+/).filter(Boolean);
  const longest = words.reduce((a, b) => (b.length > a.length ? b : a), '');
  const queries = [query];
  for (const q of [longest, 'space']) {
    if (q && !queries.includes(q)) queries.push(q);
  }

  for (const q of queries) {
    const gifs = await searchOnce(key, q);
    if (gifs.length > 0) return gifs;
  }
  return [];
}

async function searchOnce(key, query) {
  const url = new URL('https://api.giphy.com/v1/gifs/search');
  url.searchParams.set('api_key', key);
  url.searchParams.set('q', query);
  url.searchParams.set('limit', '5');
  url.searchParams.set('rating', 'g');

  const res = await fetch(url);
  if (!res.ok) {
    // Status only: the URL contains the API key.
    throw new Error(`Giphy search failed: HTTP ${res.status}`);
  }
  const data = await res.json();

  const gifs = [];
  for (const item of data.data ?? []) {
    const mp4Url = item.images?.original?.mp4;
    if (!mp4Url) continue;
    gifs.push({
      id: item.id,
      title: item.title,
      pageUrl: item.url,
      mp4Url,
    });
  }
  return gifs;
}

export async function downloadGif(gif, destPath) {
  const res = await fetch(gif.mp4Url);
  if (!res.ok) {
    throw new Error(`GIF download failed: HTTP ${res.status}`);
  }
  await mkdir(dirname(destPath), { recursive: true });
  await writeFile(destPath, Buffer.from(await res.arrayBuffer()));
  return destPath;
}
