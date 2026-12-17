import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

const MIN_WIDTH = 1280;

export async function searchClips(query) {
  const key = process.env.PEXELS_API_KEY;
  if (!key) {
    throw new Error('PEXELS_API_KEY is not set; add it to .env or the environment');
  }

  const url = new URL('https://api.pexels.com/videos/search');
  url.searchParams.set('query', query);
  url.searchParams.set('per_page', '5');
  url.searchParams.set('orientation', 'landscape');

  const res = await fetch(url, { headers: { Authorization: key } });
  if (!res.ok) {
    throw new Error(`Pexels search failed: HTTP ${res.status}`);
  }
  const data = await res.json();

  const clips = [];
  for (const video of data.videos ?? []) {
    const file = (video.video_files ?? [])
      .filter((f) => f.width >= MIN_WIDTH && f.link)
      .sort((a, b) => a.width - b.width)[0];
    if (!file) continue;
    clips.push({
      id: video.id,
      duration: video.duration,
      fileUrl: file.link,
      width: file.width,
      creator: video.user?.name,
      pageUrl: video.url,
    });
  }
  return clips;
}

export async function downloadClip(clip, destPath) {
  const res = await fetch(clip.fileUrl);
  if (!res.ok) {
    throw new Error(`Clip download failed: HTTP ${res.status}`);
  }
  await mkdir(dirname(destPath), { recursive: true });
  await writeFile(destPath, Buffer.from(await res.arrayBuffer()));
  return destPath;
}
