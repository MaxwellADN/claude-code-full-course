import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { spawn } from 'node:child_process';
import { durationSeconds } from './voice.js';

export async function render({ clipPath, gifPath, voicePath, musicPath, outPath }) {
  const voice = await durationSeconds(voicePath);
  await mkdir(dirname(outPath), { recursive: true });

  const filter = [
    `[0:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=30,trim=duration=${voice},setpts=PTS-STARTPTS[bg]`,
    '[1:v]scale=480:-1[gif]',
    '[bg][gif]overlay=W-w-40:H-h-40:shortest=1[v]',
    '[3:a]volume=0.12[bed]',
    '[2:a][bed]amix=inputs=2:duration=first:dropout_transition=0[a]',
  ].join(';');

  const args = [
    '-y',
    '-stream_loop', '-1', '-i', clipPath,
    '-stream_loop', '-1', '-i', gifPath,
    '-i', voicePath,
    '-i', musicPath,
    '-filter_complex', filter,
    '-map', '[v]', '-map', '[a]',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac',
    '-shortest',
    outPath,
  ];

  await new Promise((resolve, reject) => {
    const child = spawn('ffmpeg', args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let stderr = '';
    child.stderr.on('data', (d) => { stderr = (stderr + d).slice(-4000); });
    child.on('error', (err) => {
      if (err.code === 'ENOENT') reject(new Error('ffmpeg is not installed or not on PATH'));
      else reject(err);
    });
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited with code ${code}\n${stderr}`));
    });
  });

  return outPath;
}
