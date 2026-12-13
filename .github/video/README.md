# Video guard (حارس الفيديو)

Workflow `video-auto.yml` runs every day at 00:35 KSA. No manual work.

- Keeps 7 days of Shorts queued per language: **ar** (YouTube + Facebook + Instagram + Threads + TikTok), **en** and **de** (YouTube).
- Topics: en 22 calculators (topics.py + topics3.py), de 4, ar 6 — 10 variants each.
- Topic choice: today's Google Trends searches of the country first (SA / US / DE), then the season, then rotation. Never the same topic twice in a row.
- Every video: real page on calcrely.com is typed and the results read back (`capture.py`) → script written from those numbers (`topics.py`, `topics2.py`).
- Trend style (`trend.py`): shock hook in the first second, count-up numbers, A-vs-B cards, the real calculator as proof, word-by-word captions, beat + whoosh/pop, progress bar, end card Like / Share / Follow + a comment question.
- Voice: edge-tts (ar-SA-HamedNeural, en-US-AndrewNeural, de-DE-ConradNeural). Music is generated in code (no copyright).
- Upload to release `branding`, then appended to `.github/social/queue.json` (`ai: true`); `social-publish` posts it.

More videos: add variants / topics in `topics.py` / `topics2.py`. `made.json` = already made.
Test one: `python3 gen.py --dry --langs ar --only ar:vat:3` (output in /tmp/autovid/videos).
