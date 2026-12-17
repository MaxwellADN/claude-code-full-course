---
name: render-faceless
description: Render one faceless MP4 from a topic. Never print secrets.
---

Confirm .env exists. Do not read it into the chat.
Run: node src/index.js "TOPIC"
If ffmpeg or a key is missing, stop and say which dependency failed.
When the command exits 0, show out/credits.txt and the path out/video.mp4.
Do not git add the out folder.
