"""Capture calculator states for a TikTok video spec.

For every segment of the spec: apply its input values on the real German page, then
screenshot the calculator card and store the boxes of the fields/results to highlight.
Typing frames are captured for the first changed input so the video can show it being typed.
Usage: python3 capture.py specs/<slug>.json
"""
import asyncio, json, sys, os
from playwright.async_api import async_playwright

BASE = os.environ.get('CALC_BASE', 'https://calcrely.com')
DSF = 3


async def card_shot(pg, card, path, ids):
    el = pg.locator('#' + card)
    await el.scroll_into_view_if_needed()
    await pg.wait_for_timeout(120)
    await el.screenshot(path=path)
    return await pg.evaluate('''([card, ids]) => {
      const c = document.getElementById(card).getBoundingClientRect();
      const out = {};
      for (const id of ids) {
        let e = document.getElementById(id);
        if (!e) continue;
        const box = e.closest('.field, .rrow') || e;
        const r = box.getBoundingClientRect();
        out[id] = [r.left - c.left, r.top - c.top, r.width, r.height];
      }
      out.__card = [0, 0, c.width, c.height];
      return out;
    }''', [card, ids])


async def set_value(pg, fid, val, shots=None, card=None, ids=None, out=None, n=0):
    """Set a field the way a person would: type number inputs key by key (German comma)."""
    tag = await pg.evaluate('id => document.getElementById(id).tagName + ":" + document.getElementById(id).type', fid)
    if tag.startswith('SELECT'):
        await pg.select_option('#' + fid, val)
        await pg.dispatch_event('#' + fid, 'change')
        await pg.wait_for_timeout(80)
        return
    sval = str(val)
    typed = sval  # Chrome number inputs take a dot here; a comma gets dropped
    loc = pg.locator('#' + fid)
    await loc.click()
    await pg.keyboard.press('Control+A')
    await pg.keyboard.press('Backspace')
    for k, ch in enumerate(typed):
        await pg.keyboard.type(ch)
        await pg.wait_for_timeout(40)
        if shots is not None and k < len(typed) - 1:
            fp = os.path.join(out, f'seg{n:02d}_t{len(shots):02d}.png')
            await card_shot(pg, card, fp, ids)
            shots.append(fp)
    await pg.wait_for_timeout(80)
    got = await pg.evaluate('id => document.getElementById(id).value', fid)
    if tag.endswith('number') and abs(float(got or 'nan') - float(sval)) > 1e-9:
        raise SystemExit(f'{fid}: typed {typed!r} but value is {got!r}')


async def main(spec_path):
    spec = json.load(open(spec_path, encoding='utf-8'))
    slug = spec['slug']
    out = os.path.join(os.path.dirname(os.path.abspath(spec_path)), '..', 'build', slug)
    out = os.path.abspath(out)
    os.makedirs(out, exist_ok=True)
    all_ids = sorted({i for s in spec['segments'] for i in s.get('focus', [])} |
                     {i for s in spec['segments'] for i in s.get('set', {})})
    meta = {'segments': []}
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(locale=spec.get('locale', 'de-DE'), timezone_id=spec.get('tz', 'Europe/Berlin'),
                                  viewport={'width': int(os.environ.get('CAP_W', 340)), 'height': 760}, device_scale_factor=DSF)
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/g/collect**', lambda r: r.fulfill(status=204))
        await pg.goto(BASE + spec['url'])
        await pg.wait_for_timeout(1200)
        # hide sticky header / cookie bars so they never cover the card
        await pg.add_style_tag(content='header, .site-header, .topbar, #cookie, .cookie {position:static !important}')
        for k, v in spec.get('prepare', {}).items():
            await set_value(pg, k, v)
        await pg.evaluate('() => document.activeElement && document.activeElement.blur()')
        for n, seg in enumerate(spec['segments']):
            typing = []
            for i, (fid, val) in enumerate(seg.get('set', {}).items()):
                if i == 0:
                    await set_value(pg, fid, val, typing, spec['card'], all_ids, out, n)
                else:
                    await set_value(pg, fid, val)
            await pg.evaluate('() => document.activeElement && document.activeElement.blur()')
            fp = os.path.join(out, f'seg{n:02d}.png')
            boxes = await card_shot(pg, spec['card'], fp, all_ids)
            results = {}
            for rid in seg.get('read', []):
                results[rid] = (await pg.inner_text('#' + rid)).replace('\u200f', '').replace('\u200e', '').strip()
            meta['segments'].append({'shot': fp, 'typing': typing, 'boxes': boxes, 'read': results})
        meta['errors'] = errs
        await b.close()
    json.dump(meta, open(os.path.join(out, 'capture.json'), 'w'), ensure_ascii=False, indent=1)
    for n, s in enumerate(meta['segments']):
        if s['read']:
            print(n, s['read'])
    print('page errors:', errs)


if __name__ == '__main__':
    asyncio.run(main(sys.argv[1]))
