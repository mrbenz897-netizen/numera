# Video guard (حارس الفيديو)

Workflow `video-auto.yml` runs every day at 00:35 KSA. No manual work.

1. `gen.py` keeps 7 days of YouTube Shorts queued for each language (en, de).
2. For each new video it opens the live page on calcrely.com (`capture.py`), types the inputs and reads the real results.
3. The narration and the title are written from those numbers (`topics.py`), so voice, captions and screen always match.
4. Voice: edge-tts (en-US-AndrewNeural, de-DE-ConradNeural), one clip per scene → exact timing.
5. `render.py` makes the 1080×1920 video and refuses it if a highlight would not fit on screen.
6. Upload to release `branding`, then the item is appended to `.github/social/queue.json` (`ai: true`). `social-publish` posts it.

Add more videos: add variants or topics in `topics.py` (`ORDER` sets the rotation). `made.json` lists what was already made.
Test one: `python3 gen.py --dry --only en:mortgage:3` (output in /tmp/autovid/videos).
Run now: Actions → "Video - auto make" → Run workflow.
