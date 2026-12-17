import { mkdir, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';

export function durationSeconds(file) {
  return new Promise((resolve, reject) => {
    const args = [
      '-v', 'error',
      '-show_entries', 'format=duration',
      '-of', 'default=noprint_wrappers=1:nokey=1',
      file,
    ];
    const child = spawn('ffprobe', args);
    let out = '';
    let err = '';
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (err += d));
    child.on('error', (e) => {
      if (e.code === 'ENOENT') {
        reject(new Error('ffprobe not found: install ffmpeg, which includes ffprobe'));
      } else {
        reject(e);
      }
    });
    child.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`ffprobe failed with code ${code}: ${err.trim()}`));
        return;
      }
      const seconds = Number.parseFloat(out.trim());
      if (Number.isNaN(seconds)) {
        reject(new Error(`ffprobe returned no duration for ${file}`));
        return;
      }
      resolve(seconds);
    });
  });
}

export async function synthesize(lines) {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_VOICE_ID;
  if (!apiKey) throw new Error('ELEVENLABS_API_KEY is not set');
  if (!voiceId) throw new Error('ELEVENLABS_VOICE_ID is not set');

  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`,
    {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        Accept: 'audio/mpeg',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: lines.join('\n\n'),
        model_id: 'eleven_multilingual_v2',
      }),
    },
  );
  if (!res.ok) {
    throw new Error(`ElevenLabs request failed with status ${res.status}`);
  }

  const bytes = Buffer.from(await res.arrayBuffer());
  await mkdir('out', { recursive: true });
  const path = 'out/voice.mp3';
  await writeFile(path, bytes);
  return path;
}
