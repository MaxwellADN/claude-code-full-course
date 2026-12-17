import { writeFile, appendFile } from 'node:fs/promises';
import { searchClips, downloadClip } from './stock.js';
import { searchGifs, downloadGif } from './gifs.js';
import { searchTrack, downloadTrack } from './music.js';
import { writeScript } from './script.js';
import { synthesize, durationSeconds } from './voice.js';
import { render } from './render.js';

try {
  process.loadEnvFile();
} catch {
  // no .env file; fine for now
}

const topic = process.argv[2];
if (!topic) {
  console.error('Usage: node src/index.js "<topic>"');
  process.exit(1);
}

const lines = await writeScript(topic);
for (const line of lines) console.log(line);
const voicePath = await synthesize(lines);
console.log(voicePath);
console.log(`Duration: ${await durationSeconds(voicePath)}s`);

const clips = await searchClips(topic);
const clip = clips[0];
if (!clip) {
  console.error('No clips found');
  process.exit(1);
}
const dest = await downloadClip(clip, 'out/clips/clip-1.mp4');
await writeFile('out/clips/clip-1.json', JSON.stringify(clip, null, 2));
await appendFile('out/credits.txt', `Video: ${clip.creator}, Pexels, ${clip.pageUrl}\n`);
console.log(dest);

const gifs = await searchGifs(topic);
const gif = gifs[0];
if (!gif) {
  console.error('No gifs found');
  process.exit(1);
}
const gifDest = await downloadGif(gif, 'out/gifs/gif-1.mp4');
await writeFile('out/gifs/gif-1.json', JSON.stringify(gif, null, 2));
await appendFile('out/credits.txt', `GIF: ${gif.title}, Giphy, ${gif.pageUrl}\n`);
console.log(gifDest);

const track = await searchTrack('ambient');
if (!track) {
  console.error('No tracks found');
  process.exit(1);
}
const trackDest = await downloadTrack(track, 'out/music/bed.mp3');
await writeFile('out/music/bed.json', JSON.stringify(track, null, 2));
await appendFile('out/credits.txt', `Music: ${track.artist}, ${track.name}, ${track.license}\n`);
console.log(trackDest);

const videoPath = await render({
  clipPath: dest,
  gifPath: gifDest,
  voicePath,
  musicPath: trackDest,
  outPath: 'out/video.mp4',
});
console.log(videoPath);
